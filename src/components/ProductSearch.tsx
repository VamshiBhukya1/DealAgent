import React, { useState, useEffect } from 'react';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product } from '../types';
import ProductCard from './ProductCard';
import { Search, SlidersHorizontal, PackageSearch, Sparkles, Filter, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSearchParams } from 'react-router-dom';
import { useThemeSettings } from '../context/ThemeSettingsContext';
import { analyzeShoppingQuery, generateDynamicProducts } from '../services/geminiService';
import { MOCK_PRODUCTS, ExtendedProduct, CATEGORIES } from '../lib/productsData';

const ProductSearch: React.FC = () => {
  const { theme, colors } = useThemeSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'All';
  
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);

  // Advanced Filters
  const [showFilters, setShowFilters] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedPriceRange, setSelectedPriceRange] = useState('All');
  const [selectedRating, setSelectedRating] = useState('All');

  const categories = ['All', 'Mobiles', 'Laptops', 'Fashion', 'Electronics', 'Watches', 'Gaming', 'Home Appliances'];
  const brands = ['All', 'Apple', 'Samsung', 'OnePlus', 'Dell', 'HP', 'Lenovo', 'Sony', 'Boat'];
  const priceRanges = [
    { id: 'All', label: 'All Price Brackets' },
    { id: 'under-20', label: 'Under ₹20,000' },
    { id: '20-50', label: '₹20,000 - ₹50,000' },
    { id: '50-100', label: '₹50,000 - ₹1,00,000' },
    { id: 'over-100', label: 'Over ₹1,00,000' }
  ];

  const handleSearch = async (term: string) => {
    setLoading(true);
    setAiGenerating(false);
    try {
      // 1. Gather master catalog from local persistent + fallbacks
      const savedProds = localStorage.getItem('global_products_dealagent');
      let baseCatalog: ExtendedProduct[] = savedProds ? JSON.parse(savedProds) : MOCK_PRODUCTS;

      // 2. Try fetching from Firestore if online and merge
      try {
        const prodCol = collection(db, 'products');
        const q = query(prodCol, limit(50));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const fireProducts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
          // Append unique fireProducts which are not already in baseCatalog
          const baseIds = new Set(baseCatalog.map(p => p.id));
          fireProducts.forEach(fp => {
            if (!baseIds.has(fp.id)) {
              baseCatalog.push(fp as any);
            }
          });
        }
      } catch (fErr) {
        // Firebase offline, continue utilizing base mock catalogs
      }
      
      // 3. Filtering pipeline
      let filtered = baseCatalog.filter(p => {
        // Search matches
        const matchesTerm = !term || (
          p.name.toLowerCase().includes(term.toLowerCase()) ||
          p.brand.toLowerCase().includes(term.toLowerCase()) ||
          p.description.toLowerCase().includes(term.toLowerCase())
        );

        // Category matches
        const matchesCategory = category === 'All' || p.category.toLowerCase() === category.toLowerCase();

        // Brand filter
        const matchesBrand = selectedBrand === 'All' || p.brand.toLowerCase() === selectedBrand.toLowerCase();

        // Rating matches (e.g. 4.5 Stars and Up)
        const ratingNum = Number(selectedRating);
        const matchesRating = selectedRating === 'All' || p.ratings >= ratingNum;

        // Price partition match
        let matchesPrice = true;
        if (selectedPriceRange === 'under-20') {
          matchesPrice = p.price < 20000;
        } else if (selectedPriceRange === '20-50') {
          matchesPrice = p.price >= 20000 && p.price <= 50000;
        } else if (selectedPriceRange === '50-100') {
          matchesPrice = p.price >= 50000 && p.price <= 100000;
        } else if (selectedPriceRange === 'over-100') {
          matchesPrice = p.price > 100000;
        }

        return matchesTerm && matchesCategory && matchesBrand && matchesRating && matchesPrice;
      });

      // 4. Gemini Augmentation Fallback
      const needAi = (term.length > 0 && filtered.length === 0);
      if (needAi) {
        setAiGenerating(true);
        const analysis = await analyzeShoppingQuery(term || "electronic tech gadgets");
        const dynamicItems = await generateDynamicProducts(term || "premium tech deals", analysis);
        
        if (dynamicItems && dynamicItems.length > 0) {
          const existingIds = new Set(filtered.map(p => p.id));
          const uniqueDynamic = dynamicItems.filter((p: Product) => !existingIds.has(p.id));
          filtered = [...filtered, ...uniqueDynamic];
        }
      }

      setResults(filtered);
    } catch (error) {
      console.error("Advanced search engine error:", error);
    } finally {
      setLoading(false);
      setAiGenerating(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      handleSearch(searchTerm);
      // Sync URL query configurations
      const params: Record<string, string> = {};
      if (searchTerm) params.q = searchTerm;
      if (category !== 'All') params.category = category;
      setSearchParams(params, { replace: true });
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, category, selectedBrand, selectedPriceRange, selectedRating]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 text-left">
      
      {/* Search HUD bar and parameters */}
      <div className="mb-8 space-y-6">
        <div className="relative max-w-2xl mx-auto group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="text-slate-500 group-focus-within:text-purple-400 transition-colors" size={20} />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products by brand, category, name or details..."
            className={`block w-full ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-white border-slate-200 text-slate-800 shadow-xs'} border rounded-2xl py-4.5 pl-12 pr-12 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 transition-all font-bold`}
          />
          {loading && (
            <div className="absolute inset-y-0 right-4 flex items-center">
              <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>

        {/* Quick Category sliders */}
        <div className="flex gap-2 justify-center overflow-x-auto no-scrollbar pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border cursor-pointer shrink-0 ${
                category === cat 
                  ? 'bg-purple-600 text-white border-purple-500' 
                  : theme.isDark 
                    ? 'bg-slate-900 text-slate-400 border-white/5 hover:border-white/10' 
                    : 'bg-white text-slate-600 border-slate-200 shadow-xs'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* FILTER CONTROL PANEL */}
      <div className={`p-6 mb-8 rounded-3xl border transition-all ${
        theme.isDark ? 'bg-[#07070a] border-white/5' : 'bg-slate-50 border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-3">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-white"
          >
            <Filter size={14} className="text-purple-400" />
            <span>Search Filters</span>
          </button>
          
          {(selectedBrand !== 'All' || selectedPriceRange !== 'All' || selectedRating !== 'All') && (
            <button
              onClick={() => {
                setSelectedBrand('All');
                setSelectedPriceRange('All');
                setSelectedRating('All');
              }}
              className="text-[10px] font-black text-rose-500 uppercase tracking-wider hover:underline"
            >
              Reset Filters [X]
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
          {/* MANUFACTURER BRAND SELECT */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block font-display">Brand / Manufacturer</span>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold border ${
                theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-white border-slate-200 text-slate-900'
              } focus:outline-none`}
            >
              {brands.map(b => (
                <option key={b} value={b}>{b === 'All' ? '🌐 All Brands' : b}</option>
              ))}
            </select>
          </div>

          {/* PRICE RANGE SELECT */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block font-display">Price Range</span>
            <select
              value={selectedPriceRange}
              onChange={(e) => setSelectedPriceRange(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold border ${
                theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-white border-slate-200 text-slate-900'
              } focus:outline-none`}
            >
              {priceRanges.map(pr => (
                <option key={pr.id} value={pr.id}>{pr.label}</option>
              ))}
            </select>
          </div>

          {/* RATINGS RANGES SELECT */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block font-display">Customer Rating</span>
            <select
              value={selectedRating}
              onChange={(e) => setSelectedRating(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold border ${
                theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-white border-slate-200 text-slate-900'
              } focus:outline-none`}
            >
              <option value="All">All Ratings</option>
              <option value="4.5">4.5 Stars & Up</option>
              <option value="4.0">4.0 Stars & Up</option>
              <option value="3.5">3.5 Stars & Up</option>
            </select>
          </div>
        </div>
      </div>

      {/* RESULTS STATE BAR */}
      <div className="mb-6 flex items-center justify-between">
        <h3 className={`text-sm font-black uppercase tracking-widest ${theme.isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Products {searchTerm ? `for "${searchTerm}"` : ''} 
          <span className="text-xs text-purple-400 ml-2">[{results.length} found]</span>
        </h3>

        {aiGenerating && (
          <div className="flex items-center gap-2 text-[10px] font-black text-purple-400 uppercase tracking-wider animate-pulse">
            <Sparkles size={12} /> Finding best matching deals...
          </div>
        )}
      </div>

      {/* MAPPED PRODUCTS CARD COMPILATION */}
      <AnimatePresence mode="wait">
        {results.length > 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {results.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </motion.div>
        ) : !loading ? (
          <motion.div 
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col items-center justify-center py-20 text-center border rounded-[32px] ${
              theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200'
            }`}
          >
            <div className="w-16 h-16 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-2xl flex items-center justify-center mb-4">
              <PackageSearch size={28} />
            </div>
            <h3 className={`text-base font-black uppercase mb-1 ${theme.isDark ? 'text-white' : 'text-slate-800'}`}>Target indexes clear</h3>
            <p className="text-xs text-slate-500 uppercase max-w-sm">No matched capabilities recorded. Try broadening parameters list.</p>
          </motion.div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => (
              <div key={i} className={`h-[355px] rounded-[24px] animate-pulse border ${
                theme.isDark ? 'bg-slate-900/10 border-white/5' : 'bg-slate-50 border-slate-150'
              }`} />
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductSearch;
