import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Zap, Heart, Search, Scale, ChevronRight, Star, 
  TrendingDown, Eye, Mail, Bell, ThumbsUp, ArrowRight, Check, X, BellRing, ShieldCheck, CornerDownRight
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useThemeSettings } from '../context/ThemeSettingsContext';
import { formatCurrency } from '../lib/utils';
import { 
  MOCK_PRODUCTS, 
  ExtendedProduct, 
  CATEGORIES, 
  POPULAR_BRANDS, 
  getProductsByCategory 
} from '../lib/productsData';

export const Home: React.FC = () => {
  const { addToCart } = useCart();
  const { colors, theme } = useThemeSettings();
  const navigate = useNavigate();

  // Root products dataset with persistent admin additions
  const [products, setProducts] = useState<ExtendedProduct[]>(() => {
    const saved = localStorage.getItem('global_products_dealagent');
    return saved ? JSON.parse(saved) : MOCK_PRODUCTS;
  });

  // State Management
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [filteredProducts, setFilteredProducts] = useState<ExtendedProduct[]>(products);
  const [searchFocused, setSearchFocused] = useState(false);

  // Compare & Wishlist Stack
  const [compareList, setCompareList] = useState<ExtendedProduct[]>([]);
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('global_wishlist_dealagent');
    return saved ? JSON.parse(saved) : [];
  });

  // Price Drop Alerts State
  const [alertEmail, setAlertEmail] = useState('');
  const [alertProduct, setAlertProduct] = useState('');
  const [alertSuccess, setAlertSuccess] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);

  // AI Personalized Recommendation state
  const [aiRecInsight, setAiRecInsight] = useState('Select products or input queries to calibrate your neural deal recommendation profile.');

  const trendingSearches = ["iPhone 15 Pro", "PlayStation 5", "M3 MacBook", "WH-1000XM5"];

  // Sync Wishlist to local storage
  useEffect(() => {
    localStorage.setItem('global_wishlist_dealagent', JSON.stringify(wishlist));
  }, [wishlist]);

  // Sync Products list on change (e.g. if updated in admin panel and user goes home)
  useEffect(() => {
    const saved = localStorage.getItem('global_products_dealagent');
    if (saved) {
      setProducts(JSON.parse(saved));
    }
  }, []);

  // Filtering Pipeline
  useEffect(() => {
    let result = [...products];

    // Search filter
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
      );

      // AI Recommendation insights calibration
      if (term.includes('phone') || term.includes('iphone') || term.includes('s24')) {
        setAiRecInsight("Core Network Intelligence: Upgraded flagship smartphones are yielding an average -12% price index drop this month. Recommendation: Buy Galaxy S24 Ultra now, or wait 10 days for further iPhone 15 Pro Max liquidation.");
      } else if (term.includes('mac') || term.includes('laptop') || term.includes('macbook')) {
        setAiRecInsight("Laptop Analysis Protocol: Solid-state inventory is extremely stable. High demand on MacBook M3 represents lower discount margins. ASUS Zephyrus G14 offers 13% superior processing-per-dollar ratio.");
      } else if (term.includes('headphones') || term.includes('audio') || term.includes('sony')) {
        setAiRecInsight("Sonic Field Index: Sony WH-1000XM5 ANC headphone is currently holding its lowest-recorded value in 90 days. Backed by ₹1,490 coupon. Recommend absolute purchase.");
      } else {
        setAiRecInsight(`Calibrating matches for "${searchTerm}". Real-time comparison indexing detects 3 potential discount matrices on certified platforms.`);
      }
    } else {
      setAiRecInsight("Commerce Intelligence: Welcome back. Today's top coupon triggers flat ₹2,000 extra off using code AI-CORE-15 at checkout. Laptops and Mobiles are highly recommended.");
    }

    // Category button filter
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    // Brand filter
    if (selectedBrand !== 'All') {
      result = result.filter(p => p.brand.toLowerCase() === selectedBrand.toLowerCase());
    }

    setFilteredProducts(result);
  }, [searchTerm, selectedCategory, selectedBrand, products]);

  // Compare activation helper
  const handleToggleCompare = (product: ExtendedProduct) => {
    if (compareList.some(p => p.id === product.id)) {
      setCompareList(prev => prev.filter(p => p.id !== product.id));
    } else {
      if (compareList.length >= 2) {
        // Enforce maximum of 2, swap oldest out
        setCompareList([compareList[1], product]);
      } else {
        setCompareList(prev => [...prev, product]);
      }
    }
  };

  // Toggle Wishlist
  const handleToggleWishlist = (id: string) => {
    setWishlist(prev => 
      prev.includes(id) ? prev.filter(wId => wId !== id) : [...prev, id]
    );
  };

  // Trigger click on trending search term
  const handleTrendingClick = (term: string) => {
    setSearchTerm(term);
    setSearchFocused(true);
  };

  const handlePriceAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertEmail.trim()) return;
    setAlertSuccess(true);
    setTimeout(() => {
      setAlertSuccess(false);
      setShowAlertModal(false);
      setAlertEmail('');
    }, 2200);
  };

  // Today's Hero High Discount Deal Banner product
  const heroDealProduct = products.find(p => p.id === 'audio-sony-xm5') || products[0];

  return (
    <div className={`min-h-screen ${theme.bgPage} text-slate-100 px-0 relative animated-grid-bg pb-32`}>
      <Navbar />

      {/* Hero Header & Search Matrix */}
      <header className="relative pt-16 pb-12 overflow-hidden px-6 text-center">
        <div className="max-w-7xl mx-auto relative z-10">
          
          {/* Subtle Glowing Radial Highlights */}
          <div 
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[250px] blur-[120px] rounded-full animate-pulse -z-10" 
            style={{ backgroundColor: 'rgba(168, 85, 247, 0.12)' }}
          />

          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-purple-950/35 border rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border-purple-500/25 text-purple-400"
            style={{ boxShadow: '0 0 15px rgba(168, 85, 247, 0.15)' }}
          >
            <Sparkles size={11} className="animate-pulse" /> Neural Shopping Engine Active
          </motion.div>

          {/* Unified Platform Logo & Banner Title */}
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight font-display mb-3 text-white uppercase select-none">
            DEAL<span className="bg-gradient-to-r from-purple-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">AGENT</span>
          </h1>
          
          <p className="text-xs md:text-sm text-slate-400 font-bold uppercase tracking-widest max-w-xl mx-auto mb-10 leading-relaxed">
            Unifying Amazon, Google Shopping & Flipkart Comparison indices via AI
          </p>

          {/* Search bar block */}
          <section className="max-w-2xl mx-auto mb-6 relative">
            <div className={`relative group`}>
              <div 
                className="absolute -inset-1 rounded-[22px] blur-md opacity-35 group-focus-within:opacity-75 transition duration-500 bg-gradient-to-r from-purple-500 to-pink-500" 
              />
              
              <div className={`relative flex items-center ${theme.bgInput} border ${theme.borderInput} rounded-2xl`}>
                <div className="absolute left-4 text-purple-400">
                  <Search size={20} />
                </div>
                
                <input 
                  type="text"
                  placeholder="Analyze products, brands, model deals, coupons..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  className={`w-full bg-transparent text-sm py-4 pl-12 pr-16 ${theme.isDark ? 'text-white' : 'text-slate-800'} placeholder-slate-500 focus:outline-none font-bold`}
                />
                
                <div className="absolute right-4 flex items-center gap-2">
                  <span className="text-[9px] font-black tracking-widest font-mono select-none text-purple-400">
                    DEAL AGENT
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Trending searches row */}
          <div className="flex flex-wrap items-center justify-center gap-2 max-w-xl mx-auto mb-8">
            <span className="text-[10px] text-slate-500 uppercase font-black tracking-wider">Trending Indexes:</span>
            {trendingSearches.map(term => (
              <button
                key={term}
                onClick={() => handleTrendingClick(term)}
                className={`text-[10px] font-black px-3 py-1 border rounded-lg transition-all cursor-pointer ${
                  theme.isDark 
                    ? 'border-white/5 bg-white/[0.02] text-slate-300 hover:text-white hover:border-purple-500/40' 
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 shadow-xs'
                }`}
              >
                {term}
              </button>
            ))}
          </div>

        </div>
      </header>

      {/* TODAY'S TOP DEALS HERO BANNER */}
      <section className="max-w-5xl mx-auto px-6 mb-12">
        <div className={`p-8 rounded-[32px] border relative overflow-hidden text-left flex flex-col md:flex-row items-center justify-between gap-8 ${
          theme.isDark ? 'bg-gradient-to-br from-purple-950/20 via-[#07070a] to-[#010103] border-purple-500/15' : 'bg-gradient-to-br from-purple-50 via-white to-purple-50/20 border-slate-200 shadow-md'
        }`}>
          {/* Neon side badge */}
          <div className="absolute top-0 right-0 py-1.5 px-4 bg-purple-600 text-white text-[9px] font-black rounded-bl-2xl uppercase tracking-widest shadow-md">
            RECOMMENDED POWER PRICE
          </div>

          <div className="space-y-4 max-w-md relative z-10">
            <div className="flex items-center gap-2 text-purple-400">
              <Zap size={16} className="fill-purple-400" />
              <span className="text-[10px] font-black uppercase tracking-widest">TODAY'S HIGHEST LIQUIDATION DEAL</span>
            </div>

            <h2 className={`text-2xl md:text-3xl font-black tracking-tight ${theme.isDark ? 'text-white' : 'text-slate-900'} uppercase font-sans`}>
               {heroDealProduct?.name} Index Drop
            </h2>
            <p className={`text-xs ${theme.isDark ? 'text-slate-450' : 'text-slate-600'} leading-relaxed font-semibold`}>
              Verified by our real-time comparison matrices. We indexed Amazon, Flipkart and Myntra, locating lowest stock clearing values. Save <strong>{heroDealProduct?.discount}% direct</strong> right now.
            </p>

            <div className="flex items-baseline gap-3 pt-2">
              <span className={`text-3xl font-black ${theme.isDark ? 'text-white' : 'text-slate-950'}`}>{formatCurrency(heroDealProduct?.price)}</span>
              <span className="text-sm text-slate-500 line-through">{formatCurrency(heroDealProduct?.originalPrice)}</span>
              <span className="text-xs font-black text-rose-500 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded">
                SAVE OVER {formatCurrency((heroDealProduct?.originalPrice || 0) - (heroDealProduct?.price || 0))}
              </span>
            </div>

            <div className="pt-2 flex flex-wrap gap-2">
              <button 
                onClick={() => navigate(`/product/${heroDealProduct.id}`, { state: { product: heroDealProduct } })}
                className="bg-purple-600 cursor-pointer text-white font-black text-xs py-3 px-6 rounded-xl uppercase tracking-wider hover:bg-purple-500 transition-all active:scale-95 flex items-center gap-1.5"
              >
                SECURE DEAL <ArrowRight size={14} />
              </button>
              <button 
                onClick={() => handleToggleCompare(heroDealProduct)}
                className={`border text-xs cursor-pointer font-black py-3 px-6 rounded-xl uppercase tracking-wider transition-all ${
                  compareList.some(p => p.id === heroDealProduct.id)
                    ? 'bg-purple-500/15 border-purple-500 text-purple-400'
                    : theme.isDark 
                      ? 'border-white/10 text-slate-300 hover:text-white bg-white/5' 
                      : 'border-slate-200 text-slate-600 hover:text-slate-900 bg-slate-50 shadow-xs'
                }`}
              >
                {compareList.some(p => p.id === heroDealProduct.id) ? 'COMPARE SELECTED' : 'COMPARE VALUE'}
              </button>
            </div>
          </div>

          <div className="w-full max-w-[200px] aspect-square rounded-[24px] bg-slate-950/80 p-6 flex items-center justify-center overflow-hidden border border-white/5 relative shrink-0 shadow-2xl">
             <img src={heroDealProduct?.images[0]} alt={heroDealProduct?.name} className="max-h-full object-contain" />
          </div>
        </div>
      </section>

      {/* CATEGORIES SELECTION GRID */}
      <section className="max-w-7xl mx-auto px-6 mb-16">
        <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-3">
          <div className="text-left">
            <h2 className={`text-xs font-black uppercase tracking-widest text-slate-500`}>INDEX CHANNELS</h2>
            <h3 className={`text-xl font-black tracking-tight ${theme.isDark ? 'text-white' : 'text-slate-900'}`}>Explore Curated Categories</h3>
          </div>
          {selectedCategory !== 'All' && (
            <button 
              onClick={() => setSelectedCategory('All')}
              className="text-xs font-black tracking-wider text-purple-400 hover:text-white transition-all uppercase"
            >
              CLEAR CATEGORY FILTER [X]
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory.toLowerCase() === cat.id.toLowerCase();
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(isActive ? 'All' : cat.id)}
                className={`py-6 px-4 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-center gap-3 text-center cursor-pointer ${
                  isActive 
                    ? 'bg-purple-600 border-purple-500 text-white shadow-lg' 
                    : theme.isDark 
                      ? 'bg-[#07070a]/90 border-white/5 hover:border-purple-500/40 text-slate-300 hover:bg-white/[0.02]' 
                      : 'bg-white border-slate-200 hover:border-purple-400 text-slate-600 hover:bg-slate-50 shadow-sm'
                }`}
              >
                <div className={`text-xs font-black tracking-tight leading-tight uppercase`}>{cat.name}</div>
                <div className="text-[9px] font-bold text-slate-500 opacity-80 uppercase leading-none">{cat.count} listings</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* POPULAR BRANDS NODES */}
      <section className="max-w-7xl mx-auto px-6 mb-16">
        <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-3">
          <div className="text-left">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">PLATFORM MANUFACTURERS</h2>
            <h3 className={`text-xl font-black tracking-tight ${theme.isDark ? 'text-white' : 'text-slate-900'}`}>Index Popular Brands</h3>
          </div>
          {selectedBrand !== 'All' && (
            <button 
              onClick={() => setSelectedBrand('All')}
              className="text-xs font-black tracking-wider text-purple-400 hover:text-white transition-all uppercase"
            >
              CLEAR BRAND FILTER [X]
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          {['All', ...POPULAR_BRANDS.map(b => b.name)].map((brandName) => {
            const isActive = selectedBrand === brandName;
            return (
              <button
                key={brandName}
                onClick={() => setSelectedBrand(brandName)}
                className={`px-5 py-3 rounded-xl border text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-purple-600 text-white border-purple-500 shadow-md' 
                    : theme.isDark 
                      ? 'bg-[#07070a]/90 border-white/5 hover:border-purple-500/40 text-slate-400 hover:text-white' 
                      : 'bg-white border-slate-200 hover:border-purple-400 text-slate-700 shadow-xs'
                }`}
              >
                {brandName === 'All' ? '🌐 ALL MANUFACTURERS' : brandName}
              </button>
            );
          })}
        </div>
      </section>

      {/* AI RECOMMENDATION / PERSONALIZATION REPORT */}
      <section className="max-w-7xl mx-auto px-6 mb-16">
        <div className={`p-6 rounded-[30px] border relative overflow-hidden ${
          theme.isDark ? 'bg-[#060609]/60 border-purple-500/10' : 'bg-purple-500/5 border-purple-100 shadow-sm'
        } text-left`}>
          <div className="absolute top-0 right-0 p-6 opacity-5 select-none">
            <Sparkles size={54} className="text-purple-400" />
          </div>
          
          <div className="flex items-center gap-2 mb-3 text-purple-400">
            <Sparkles size={16} className="animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest">PERSONALIZED AI SHOPPING REPORT</span>
          </div>

          <p className={`text-xs font-medium leading-relaxed ${theme.isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            {aiRecInsight}
          </p>
        </div>
      </section>

      {/* MAIN DEAL DISCOVERY ENGINE (PRODUCT GRID) */}
      <section className="max-w-7xl mx-auto px-6 mb-24">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="text-left">
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">REALTIME MATRIX FEED</h2>
            <h3 className={`text-2xl font-black tracking-tight ${theme.isDark ? 'text-white' : 'text-slate-900'}`}>
              Featured Hot Deals & Comparisons
            </h3>
          </div>
          
          {/* Active stats */}
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5 self-start">
            <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-ping" />
            MAPPED {filteredProducts.length} ACTIVE DEALS
          </div>
        </div>

        {/* Dynamic products list */}
        {filteredProducts.length === 0 ? (
          <div className={`p-16 border rounded-[32px] text-center ${theme.isDark ? 'bg-[#070709] border-white/5' : 'bg-white border-slate-200'}`}>
            <span className="text-3xl block mb-4">🔍</span>
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">No Direct Index Matches</h4>
            <p className="text-xs text-slate-500 mt-1 uppercase max-w-md mx-auto">Try clarifying standard search terms or resetting the brand / category constraints.</p>
            <button 
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setSelectedBrand('All');
              }}
              className="mt-6 px-5 py-2.5 bg-purple-600 text-white text-[10px] font-black uppercase rounded-lg tracking-wider"
            >
              RESET ALL FILTERS
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <AnimatePresence>
              {filteredProducts.map((p) => {
                const saved = wishlist.includes(p.id);
                const isComparing = compareList.some(item => item.id === p.id);
                
                return (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                    className={`group rounded-[24px] border ${
                      theme.isDark ? 'bg-[#07070a]/90 border-white/[0.04] text-left' : 'bg-white border-slate-200 hover:shadow-lg text-left'
                    } flex flex-col h-full relative overflow-hidden transition-all duration-300 hover:border-purple-500/40`}
                  >
                    {/* Badge drop overlay */}
                    {p.discount > 15 && (
                      <div className="absolute top-4 left-4 z-20 bg-rose-600 text-white text-[9px] font-black px-2 py-1 rounded">
                        {p.discount}% PRICE DROP
                      </div>
                    )}

                    {/* Left Wishlist Trigger & Right Compare Trigger */}
                    <div className="absolute top-4 right-4 z-20 flex flex-col gap-1.5">
                      <button 
                        onClick={() => handleToggleWishlist(p.id)}
                        className={`p-2.5 rounded-xl border backdrop-blur-md transition-all cursor-pointer ${
                          saved 
                            ? 'bg-rose-500/10 border-rose-500/30 text-rose-500 hover:bg-rose-500/20' 
                            : theme.isDark
                              ? 'bg-[#010101]/60 border-white/5 text-slate-400 hover:text-white'
                              : 'bg-white/90 border-slate-200 text-slate-500 hover:text-slate-900 shadow-sm'
                        }`}
                      >
                        <Heart size={13} fill={saved ? "currentColor" : "none"} />
                      </button>

                      <button 
                        onClick={() => handleToggleCompare(p)}
                        className={`p-2.5 rounded-xl border backdrop-blur-md transition-all cursor-pointer ${
                          isComparing 
                            ? 'bg-purple-600 border-purple-500 text-white' 
                            : theme.isDark
                              ? 'bg-[#010101]/60 border-white/5 text-slate-400 hover:text-white'
                              : 'bg-white/90 border-slate-200 text-slate-500 hover:text-slate-900 shadow-sm'
                        }`}
                        title="Add to side-by-side comparison"
                      >
                        <Scale size={13} />
                      </button>
                    </div>

                    {/* Image Block */}
                    <div className={`aspect-square p-6 ${theme.isDark ? 'bg-slate-900/10 border-b border-white/[0.02]' : 'bg-slate-50/50 border-b border-slate-100'} flex items-center justify-center relative overflow-hidden shrink-0`}>
                      <img 
                        src={p.images[0]} 
                        alt={p.name} 
                        className="max-h-[140px] max-w-full object-contain group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Details content block */}
                    <div className="p-5 flex flex-col justify-between flex-1 text-left">
                      <div>
                        {/* Rating row and Brand */}
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] text-purple-400 font-extrabold uppercase tracking-wide">{p.brand}</span>
                          <div className="flex items-center gap-1 text-[10px] font-black text-yellow-400">
                            <Star size={10} className="fill-yellow-400" /> {p.ratings}
                          </div>
                        </div>

                        {/* Title click */}
                        <h4 
                          onClick={() => navigate(`/product/${p.id}`, { state: { product: p } })}
                          className={`text-sm font-black tracking-tight cursor-pointer line-clamp-2 leading-tight transition-all uppercase mb-2 ${
                            theme.isDark ? 'text-white hover:text-purple-400' : 'text-slate-900 hover:text-purple-600'
                          }`}
                        >
                          {p.name}
                        </h4>

                        <p className={`text-[11px] leading-relaxed mb-4 line-clamp-2 ${theme.isDark ? 'text-slate-450' : 'text-slate-500'} font-semibold`}>
                          {p.description}
                        </p>
                      </div>

                      {/* Pricing block */}
                      <div className="pt-3 border-t border-white/5 flex flex-col">
                        <div className="flex items-baseline gap-2 mb-3">
                          <span className={`text-base font-black ${theme.isDark ? 'text-white' : 'text-slate-950'}`}>{formatCurrency(p.price)}</span>
                          <span className="text-xs text-slate-500 line-through font-bold">{formatCurrency(p.originalPrice)}</span>
                          {p.discount > 0 && (
                            <span className="text-[9px] font-black text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/15">
                              {p.discount}% OFF
                            </span>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="flex gap-2">
                          <button 
                            onClick={() => navigate(`/product/${p.id}`, { state: { product: p } })}
                            className={`flex-1 text-center py-2.5 rounded-xl text-[10px] uppercase font-black tracking-wider transition-all cursor-pointer ${
                              theme.isDark 
                                ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-sm' 
                                : 'bg-purple-600 hover:bg-purple-500 text-white'
                            }`}
                          >
                            VIEW DEAL
                          </button>
                          
                          <button 
                            onClick={() => addToCart(p)}
                            className={`px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                              theme.isDark 
                                ? 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-300' 
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 shadow-sm'
                            }`}
                          >
                            ADD
                          </button>
                        </div>
                      </div>

                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* ALERTS & TRACKING HUD COUPLER */}
      <section className="max-w-4xl mx-auto px-6 mb-16 text-center">
        <div className={`p-8 rounded-[36px] border ${
          theme.isDark ? 'bg-slate-950/40 border-purple-500/15' : 'bg-white border-slate-200 shadow-lg'
        } relative overflow-hidden text-left`}>
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-purple-400">
                <Bell size={18} className="animate-bounce" />
                <span className="text-[10px] font-black uppercase tracking-widest">REALTIME LIQUIDITY HUD</span>
              </div>
              <h3 className={`text-2xl font-black tracking-tight ${theme.isDark ? 'text-white' : 'text-slate-900'} uppercase font-sans`}>
                Deploy Price Drop Alerts
              </h3>
              <p className={`text-xs ${theme.isDark ? 'text-slate-400' : 'text-slate-600'} leading-relaxed font-semibold`}>
                Register your email node and product specification targets list. Our background scanners index merchant API nodes every 60 seconds, alert triggers deploy on drops.
              </p>
              
              <div className="flex items-center gap-3 text-[10px] font-black text-slate-500 uppercase tracking-wide">
                <span className="flex items-center gap-1">
                  <ShieldCheck size={12} className="text-purple-400" /> SECURE SSL
                </span>
                <span>•</span>
                <span>SPAM FILTER PROOF</span>
              </div>
            </div>

            <form onSubmit={handlePriceAlertSubmit} className="space-y-3.5 pt-4 md:pt-0">
              <div className="space-y-1.5 text-left">
                <label className="text-[9px] uppercase font-black text-slate-500">SPECIFY TARGET CAPABILITY</label>
                <select 
                  value={alertProduct}
                  onChange={(e) => setAlertProduct(e.target.value)}
                  className={`w-full text-xs font-black px-4 py-3 border rounded-xl focus:outline-none ${
                    theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value="">Select product to track</option>
                  {products.map(p => (
                    <option key={p.id} value={p.name}>{p.brand} - {p.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 text-left">
                <label className="text-[9px] uppercase font-black text-slate-500">EMAIL SIGNAL DESTINATION</label>
                <div className="relative">
                  <input 
                    type="email" 
                    placeholder="e.g. vamshibukhya42@gmail.com"
                    required
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    className={`w-full text-xs font-semibold px-4 py-3 pl-11 border rounded-xl focus:outline-none ${
                      theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                  <Mail className="absolute left-4 top-3 text-slate-500" size={16} />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-500 cursor-pointer text-white text-[10px] font-black uppercase py-3 rounded-xl tracking-wider transition-all flex items-center justify-center gap-1.5"
              >
                {alertSuccess ? 'MONITOR CONFIGURED' : 'INITIALIZE SCANNERS'}
              </button>

              <AnimatePresence>
                {alertSuccess && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-[10px] font-extrabold text-green-500 text-center uppercase"
                  >
                    ✓ Signal established. Scanning active index threads.
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>
        </div>
      </section>

      {/* FOOTER CODA */}
      <footer className="border-t border-white/5 py-8 px-6 text-center">
        <div className="max-w-7xl mx-auto">
        </div>
      </footer>

      {/* FLOOR COMPARISON BAR (Google Shopping / Perplexity UI) */}
      <AnimatePresence>
        {compareList.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className={`fixed bottom-4 left-1/2 -translate-x-1/2 ${
              theme.isDark ? 'bg-[#09090c]/95 shadow-[0_20px_50px_rgba(0,0,0,0.9)] border-purple-500/20' : 'bg-white shadow-[0_10px_35px_rgba(0,0,0,0.15)] border-slate-200'
            } border rounded-3xl p-4 max-w-2xl w-[90vw] z-40 text-left`}
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                  <Scale size={18} />
                </div>
                <div>
                  <h4 className={`text-xs font-black ${theme.isDark ? 'text-white' : 'text-slate-900'} uppercase tracking-tight`}>
                    Comparison Slot Stack ({compareList.length}/2)
                  </h4>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                    {compareList.length === 1 ? 'Add 1 more product identifier to unlock analysis' : 'Ready to analyze comparison indexes'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="flex gap-1.5 overflow-x-auto select-none py-1">
                  {compareList.map(item => (
                    <div 
                      key={item.id} 
                      className={`text-[9px] font-black uppercase py-1 px-2.5 rounded-lg border flex items-center gap-1.5 ${
                        theme.isDark ? 'bg-[#040406]/60 border-white/5 text-purple-400' : 'bg-slate-50 border-slate-100 text-purple-700'
                      }`}
                    >
                      <span className="truncate max-w-[80px]">{item.brand}</span>
                      <button 
                        onClick={() => handleToggleCompare(item)}
                        className="p-0.5 hover:text-white hover:bg-white/5 rounded duration-100"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 shrink-0">
                  <button
                    disabled={compareList.length < 2}
                    onClick={() => {
                      if (compareList.length >= 2) {
                        navigate(`/compare?id1=${compareList[0].id}&id2=${compareList[1].id}`);
                      }
                    }}
                    className={`px-4.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer ${
                      compareList.length === 2 
                        ? 'bg-purple-600 text-white hover:bg-purple-500 hover:shadow-lg' 
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                    }`}
                  >
                    ANALYZE <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
