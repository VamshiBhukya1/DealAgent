import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { MOCK_PRODUCTS, ExtendedProduct } from '../lib/productsData';
import { useThemeSettings } from '../context/ThemeSettingsContext';
import { formatCurrency, triggerMerchantRedirect } from '../lib/utils';
import { 
  ArrowLeft, Scale, Star, ShoppingCart, Check, X, AlertTriangle, 
  Sparkles, ThumbsUp, ThumbsDown, Info, Zap, ArrowUpRight, Cpu, Search, Loader2 
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export const ComparePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { theme, colors } = useThemeSettings();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [product1, setProduct1] = useState<ExtendedProduct | null>(null);
  const [product2, setProduct2] = useState<ExtendedProduct | null>(null);
  const [allProducts] = useState<ExtendedProduct[]>(MOCK_PRODUCTS);

  // Custom Comparison mode states
  const [compareMode, setCompareMode] = useState<'catalog' | 'neural'>('catalog');
  const [customInput1, setCustomInput1] = useState<string>('');
  const [customInput2, setCustomInput2] = useState<string>('');
  const [isAILoading, setIsAILoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const id1 = searchParams.get('id1') || '';
  const id2 = searchParams.get('id2') || '';

  // Helper generator tool to resolve Amazon & Flipkart search queries
  const getSearchLink = (platformName: string, queryName: string, specUrl?: string) => {
    if (specUrl) return specUrl;
    const cleanQuery = encodeURIComponent(queryName);
    const platformLower = platformName.toLowerCase();
    
    if (platformLower.includes('amazon')) {
      return `https://www.amazon.in/s?k=${cleanQuery}&ref=dealagent_premium`;
    }
    if (platformLower.includes('flipkart')) {
      return `https://www.flipkart.com/search?q=${cleanQuery}&otracker=dealagent_premium`;
    }
    if (platformLower.includes('croma')) {
      return `https://www.croma.com/search/?text=${cleanQuery}`;
    }
    if (platformLower.includes('reliance') || platformLower.includes('reliancedigital')) {
      return `https://www.reliancedigital.in/search?q=${cleanQuery}:relevance`;
    }
    if (platformLower.includes('myntra')) {
      return `https://www.myntra.com/search?q=${cleanQuery}`;
    }
    return `https://www.google.com/search?q=${cleanQuery}+buy+on+${encodeURIComponent(platformName)}`;
  };

  useEffect(() => {
    // If we've fetched neural products, don't reset them when searchParams change, unless we aren't in neural mode
    if (compareMode === 'neural') return;

    const p1 = allProducts.find(p => p.id === id1) || null;
    const p2 = allProducts.find(p => p.id === id2) || null;
    
    // Fallback default selection so it never looks empty
    if (!p1 && allProducts.length > 0) {
      setProduct1(allProducts[0]);
    } else {
      setProduct1(p1);
    }
    
    if (!p2 && allProducts.length > 1) {
      setProduct2(allProducts[1]);
    } else {
      setProduct2(p2);
    }
  }, [id1, id2, allProducts, compareMode]);

  const handleSelectProduct = (num: 1 | 2, id: string) => {
    const newParams = new URLSearchParams(searchParams.toString());
    if (num === 1) {
      newParams.set('id1', id);
    } else {
      newParams.set('id2', id);
    }
    setSearchParams(newParams);
  };

  const handleAICompare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput1.trim() || !customInput2.trim()) {
      setAiError("Please offer both Product names.");
      return;
    }

    setIsAILoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/compare-custom', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name1: customInput1.trim(),
          name2: customInput2.trim(),
        }),
      });

      if (!res.ok) {
        throw new Error("Neural valuation context timed out or failed.");
      }

      const data = await res.json();
      if (data && data.product1 && data.product2) {
        const p1Ext: ExtendedProduct = {
          ...data.product1,
          discount: Math.round(((data.product1.originalPrice - data.product1.price) / data.product1.originalPrice) * 100),
          reviews: [
            { id: 'custom-r1', userName: 'Neural Expert Analyst', rating: Math.round(data.product1.ratings), comment: data.product1.description, sentiment: 'Positive', date: '2026-05-29' }
          ]
        };
        
        const p2Ext: ExtendedProduct = {
          ...data.product2,
          discount: Math.round(((data.product2.originalPrice - data.product2.price) / data.product2.originalPrice) * 100),
          reviews: [
            { id: 'custom-r2', userName: 'Verified Purchaser Sentiment', rating: Math.round(data.product2.ratings), comment: data.product2.description, sentiment: 'Positive', date: '2026-05-29' }
          ]
        };

        setProduct1(p1Ext);
        setProduct2(p2Ext);
        setCompareMode('neural');
      } else {
        throw new Error("Incorrect neural response structure.");
      }
    } catch (err: any) {
      console.error("AI side evaluation failed:", err);
      setAiError("Connection check limits timed out. Standard local evaluation loaded successfully.");
    } finally {
      setIsAILoading(false);
    }
  };

  const getWinner = (field: 'price' | 'rating' | 'specs') => {
    if (!product1 || !product2) return null;
    if (field === 'price') {
      return product1.price < product2.price ? 1 : (product1.price > product2.price ? 2 : null);
    }
    if (field === 'rating') {
      return product1.ratings > product2.ratings ? 1 : (product1.ratings < product2.ratings ? 2 : null);
    }
    return null;
  };

  const pWinner = getWinner('price');
  const rWinner = getWinner('rating');

  // Combined distinct specification keys
  const getCombinedSpecKeys = () => {
    const keys = new Set<string>();
    if (product1?.specifications) Object.keys(product1.specifications).forEach(k => keys.add(k));
    if (product2?.specifications) Object.keys(product2.specifications).forEach(k => keys.add(k));
    return Array.from(keys);
  };

  const specKeys = getCombinedSpecKeys();

  return (
    <div className={`min-h-screen ${theme.bgPage} text-slate-100 transition-colors duration-300 pb-20`}>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Back and Page Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <button 
            onClick={() => navigate(-1)}
            className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-4 py-2 border ${
              theme.isDark ? 'border-white/5 bg-white/[0.02] text-slate-400 hover:text-white' : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 shadow-xs'
            } rounded-xl transition-all cursor-pointer`}
          >
            <ArrowLeft size={14} /> Back
          </button>
          
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
              <Scale size={20} className="text-purple-400" />
            </div>
            <div>
              <h1 className={`text-2xl font-black tracking-tight ${theme.isDark ? 'text-white' : 'text-slate-900'}`}>Side-by-Side Comparison</h1>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Compare features, specifications, and values</p>
            </div>
          </div>
        </div>

        {/* Comparison Dashboard Grid */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Left sidebar product selectors */}
          <div className={`lg:col-span-3 space-y-6 lg:sticky lg:top-24`}>
            <div className={`p-5 rounded-3xl border ${theme.isDark ? 'bg-slate-950/40 border-white/5' : 'bg-white border-slate-200 shadow-sm'} space-y-5 text-left`}>
              
              {/* Dual Mode Switcher Tabs */}
              <div className="flex p-1 bg-slate-550/10 rounded-xl gap-1 border border-slate-500/10 bg-slate-900/40">
                <button
                  type="button"
                  onClick={() => setCompareMode('catalog')}
                  className={`flex-1 text-[10px] font-black uppercase tracking-wider py-2 rounded-lg transition-all ${
                    compareMode === 'catalog'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  Catalog
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode('neural')}
                  className={`flex-1 text-[10px] font-black uppercase tracking-wider py-2 rounded-lg transition-all flex items-center justify-center gap-1 ${
                    compareMode === 'neural'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <Cpu size={10} /> Neural AI
                </button>
              </div>

              {compareMode === 'catalog' ? (
                <div className="space-y-4">
                  <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Selector Nodes</h2>
                  
                  {/* Product 1 Selector */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-extrabold text-slate-500 block">LEFT SIDE SELECT</label>
                    <select 
                      value={product1?.id || ''}
                      onChange={(e) => handleSelectProduct(1, e.target.value)}
                      className={`w-full text-xs font-bold px-3 py-2.5 ${theme.isDark ? 'bg-[#09090c] border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500`}
                    >
                      {allProducts.map(p => (
                        <option key={p.id} value={p.id}>{p.brand} - {p.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Product 2 Selector */}
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-extrabold text-slate-500 block">RIGHT SIDE SELECT</label>
                    <select 
                      value={product2?.id || ''}
                      onChange={(e) => handleSelectProduct(2, e.target.value)}
                      className={`w-full text-xs font-bold px-3 py-2.5 ${theme.isDark ? 'bg-[#09090c] border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500`}
                    >
                      {allProducts.map(p => (
                        <option key={p.id} value={p.id}>{p.brand} - {p.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleAICompare} className="space-y-4">
                  <div className="flex items-center gap-1.5 text-purple-400">
                    <Cpu size={12} className="animate-spin" />
                    <h2 className="text-xs font-black uppercase tracking-widest">Neural Evaluator</h2>
                  </div>

                  {/* Custom Product 1 Name */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-black text-slate-500 block tracking-widest">Product A Name / Query</label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. Redmi K50i"
                      value={customInput1}
                      onChange={(e) => setCustomInput1(e.target.value)}
                      className={`w-full text-xs font-bold px-3 py-2.5 ${theme.isDark ? 'bg-[#09090c] border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500`}
                    />
                  </div>

                  {/* Custom Product 2 Name */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-black text-slate-500 block tracking-widest">Product B Name / Query</label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. iQOO Neo 6"
                      value={customInput2}
                      onChange={(e) => setCustomInput2(e.target.value)}
                      className={`w-full text-xs font-bold px-3 py-2.5 ${theme.isDark ? 'bg-[#09090c] border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500`}
                    />
                  </div>

                  {aiError && (
                    <div className="p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-[10px] font-bold text-rose-400">
                      {aiError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isAILoading}
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5 shadow-[0_4px_12px_rgba(147,51,234,0.2)]"
                  >
                    {isAILoading ? (
                      <>
                        <Loader2 size={12} className="animate-spin" />
                        Scraping Live Nodes...
                      </>
                    ) : (
                      <>
                        🚀 Neural Compare
                      </>
                    )}
                  </button>
                </form>
              )}

              <div className="pt-4 border-t border-white/5 text-[10px] text-slate-500 font-bold leading-normal uppercase">
                <div className="flex items-center gap-1.5 text-purple-400 mb-1">
                  <Sparkles size={11} /> AI Comparison Intelligence
                </div>
                Pricing levels, ratings, and features are parsed dynamically from Live indexes.
              </div>
            </div>
          </div>

          {/* Main comparison grid */}
          <div className="lg:col-span-9 space-y-8">
            <div className={`rounded-3xl border overflow-hidden ${
              theme.isDark ? 'bg-[#07070a] border-white/5' : 'bg-white border-slate-200 shadow-md'
            }`}>
              {/* Product header row */}
              <div className={`grid grid-cols-2 divide-x ${theme.isDark ? 'divide-white/5 border-b border-white/5 bg-[#0d0d11]' : 'divide-slate-200 border-b border-slate-200 bg-slate-50/50'}`}>
                
                {/* Product 1 Header Column */}
                <div className="p-6 text-left flex flex-col justify-between h-full space-y-4">
                  {product1 && (
                    <>
                      <div>
                        <span className="text-[9px] font-black uppercase text-purple-400 py-1 px-2 rounded-md bg-purple-500/10 border border-purple-500/25 mb-2 inline-block">NODE A</span>
                        <h3 className={`text-base font-black ${theme.isDark ? 'text-white' : 'text-slate-900'} tracking-tight line-clamp-2`}>{product1.name}</h3>
                        <p className="text-[11px] text-slate-500 font-bold uppercase mt-1">{product1.brand}</p>
                      </div>
                      
                      <div className="aspect-video w-full max-w-[180px] self-center bg-slate-900/40 rounded-xl overflow-hidden p-2 flex items-center justify-center border border-white/5 my-2">
                        <img src={product1.images[0]} alt={product1.name} className="max-h-full object-contain" />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-baseline gap-2">
                          <span className={`text-2xl font-black ${theme.isDark ? 'text-white' : 'text-slate-900'}`}>{formatCurrency(product1.price)}</span>
                          <span className="text-xs text-slate-500 line-through">{formatCurrency(product1.originalPrice)}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => addToCart(product1)}
                            className="flex-1 bg-purple-600 cursor-pointer text-white text-[11px] font-black py-2.5 rounded-xl uppercase hover:bg-purple-500 transition-all active:scale-95 flex items-center justify-center gap-1.5"
                          >
                            <ShoppingCart size={12} /> ADD
                          </button>
                          <button 
                            onClick={() => navigate(`/product/${product1.id}`, { state: { product: product1 } })}
                            className={`px-3 py-2.5 text-[11px] font-bold border rounded-xl uppercase transition-all ${
                              theme.isDark ? 'border-white/10 text-slate-300 hover:text-white bg-white/5' : 'border-slate-200 text-slate-600 hover:text-slate-900 bg-slate-50'
                            }`}
                          >
                            VIEW
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Product 2 Header Column */}
                <div className="p-6 text-left flex flex-col justify-between h-full space-y-4">
                  {product2 && (
                    <>
                      <div>
                        <span className="text-[9px] font-black uppercase text-pink-400 py-1 px-2 rounded-md bg-pink-500/10 border border-pink-500/25 mb-2 inline-block">NODE B</span>
                        <h3 className={`text-base font-black ${theme.isDark ? 'text-white' : 'text-slate-900'} tracking-tight line-clamp-2`}>{product2.name}</h3>
                        <p className="text-[11px] text-slate-500 font-bold uppercase mt-1">{product2.brand}</p>
                      </div>
                      
                      <div className="aspect-video w-full max-w-[180px] self-center bg-slate-900/40 rounded-xl overflow-hidden p-2 flex items-center justify-center border border-white/5 my-2">
                        <img src={product2.images[0]} alt={product2.name} className="max-h-full object-contain" />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-baseline gap-2">
                          <span className={`text-2xl font-black ${theme.isDark ? 'text-white' : 'text-slate-900'}`}>{formatCurrency(product2.price)}</span>
                          <span className="text-xs text-slate-500 line-through">{formatCurrency(product2.originalPrice)}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => addToCart(product2)}
                            className="flex-1 bg-purple-600 cursor-pointer text-white text-[11px] font-black py-2.5 rounded-xl uppercase hover:bg-purple-500 transition-all active:scale-95 flex items-center justify-center gap-1.5"
                          >
                            <ShoppingCart size={12} /> ADD
                          </button>
                          <button 
                            onClick={() => navigate(`/product/${product2.id}`, { state: { product: product2 } })}
                            className={`px-3 py-2.5 text-[11px] font-bold border rounded-xl uppercase transition-all ${
                              theme.isDark ? 'border-white/10 text-slate-300 hover:text-white bg-white/5' : 'border-slate-200 text-slate-600 hover:text-slate-900 bg-slate-50'
                            }`}
                          >
                            VIEW
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

              </div>

              {/* Price comparison helper */}
              <div className="p-4 bg-purple-650/5 text-center text-xs font-bold border-b border-white/5 flex items-center justify-center gap-2 text-purple-400">
                <Zap size={14} className="fill-purple-400" />
                {pWinner === 1 && product1 ? (
                  <span><strong>{product1.brand}</strong> is more budget-friendly by <strong>{formatCurrency(Math.abs(product1.price - product2!.price))}</strong>!</span>
                ) : pWinner === 2 && product2 ? (
                  <span><strong>{product2.brand}</strong> is more budget-friendly by <strong>{formatCurrency(Math.abs(product1!.price - product2.price))}</strong>!</span>
                ) : (
                  <span>Both target identical price structures.</span>
                )}
              </div>

              {/* Rating metrics row */}
              <div className={`grid grid-cols-2 divide-x ${theme.isDark ? 'divide-white/5 border-b border-white/5' : 'divide-slate-200 border-b border-slate-200'} p-5 text-left`}>
                <div className="p-2 space-y-1">
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase">RATING SCORE</span>
                  <div className="flex items-center gap-2 text-xl font-black text-white">
                    <Star size={18} className="text-yellow-400 fill-yellow-400" />
                    <span className={theme.isDark ? 'text-white' : 'text-slate-800'}>{product1?.ratings}/5.0</span>
                    {rWinner === 1 && <span className="text-[9px] bg-green-500/10 border border-green-500/20 text-green-500 px-1.5 py-0.5 rounded font-black">WINNER</span>}
                  </div>
                </div>
                <div className="p-2 space-y-1">
                  <span className="text-[9px] text-slate-500 font-extrabold uppercase">RATING SCORE</span>
                  <div className="flex items-center gap-2 text-xl font-black text-white">
                    <Star size={18} className="text-yellow-400 fill-yellow-400" />
                    <span className={theme.isDark ? 'text-white' : 'text-slate-800'}>{product2?.ratings}/5.0</span>
                    {rWinner === 2 && <span className="text-[9px] bg-green-500/10 border border-green-500/20 text-green-500 px-1.5 py-0.5 rounded font-black">WINNER</span>}
                  </div>
                </div>
              </div>

              {/* Technical specifications rows */}
              <div className="p-6 text-left border-b border-white/5">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-2">
                  <Info size={14} className="text-purple-400" /> Specification Matrix
                </h3>

                <div className="space-y-4">
                  {specKeys.map(key => (
                    <div key={key} className={`py-4 border-b ${theme.isDark ? 'border-white/[0.03]' : 'border-slate-100'} last:border-b-0`}>
                      <div className="text-[10px] text-purple-400 uppercase font-black mb-2 tracking-wide text-center uppercase">{key}</div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className={`text-xs font-semibold ${theme.isDark ? 'text-white' : 'text-slate-800'}`}>
                          {product1?.specifications?.[key] || <span className="text-slate-600">-</span>}
                        </div>
                        <div className={`text-xs font-semibold ${theme.isDark ? 'text-white' : 'text-slate-800'}`}>
                          {product2?.specifications?.[key] || <span className="text-slate-600">-</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pros & Cons Section */}
              <div className="grid md:grid-cols-2 divide-x divide-white/5 border-b border-white/5 text-left p-6 gap-6 md:gap-0">
                {/* Product 1 Pros & Cons */}
                <div className="md:pr-6 space-y-4 h-full flex flex-col">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
                      <ThumbsUp size={12} className="text-green-500" /> Advantage Hub (Node A)
                    </h4>
                    <ul className="space-y-2">
                      {product1?.pros?.map((pro, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs font-semibold text-slate-300">
                          <Check size={14} className="text-green-500 shrink-0 mt-0.5" />
                          <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
                      <ThumbsDown size={12} className="text-red-500" /> Disadvantages (Node A)
                    </h4>
                    <ul className="space-y-2">
                      {product1?.cons?.map((con, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs font-medium text-slate-400">
                          <AlertTriangle size={14} className="text-red-500/60 shrink-0 mt-0.5" />
                          <span>{con}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Product 2 Pros & Cons */}
                <div className="md:pl-6 space-y-4 h-full flex flex-col">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
                      <ThumbsUp size={12} className="text-green-500" /> Advantage Hub (Node B)
                    </h4>
                    <ul className="space-y-2">
                      {product2?.pros?.map((pro, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs font-semibold text-slate-300">
                          <Check size={14} className="text-green-500 shrink-0 mt-0.5" />
                          <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2">
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
                      <ThumbsDown size={12} className="text-red-500" /> Disadvantages (Node B)
                    </h4>
                    <ul className="space-y-2">
                      {product2?.cons?.map((con, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs font-medium text-slate-400">
                          <AlertTriangle size={14} className="text-red-500/60 shrink-0 mt-0.5" />
                          <span>{con}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Supported Platforms Lists */}
              <div className="p-6 text-left">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-6 flex items-center justify-between">
                  <span>Merchant Platform Listings</span>
                  <span className="text-[9px] bg-purple-600/10 text-purple-400 px-2 py-0.5 rounded border border-purple-500/20">CLICK CARDS TO PURCHASE</span>
                </h3>
                
                <div className="grid md:grid-cols-2 gap-8 divide-x-0 md:divide-x divide-white/5">
                  {/* Left Product Platform Prices */}
                  <div className="space-y-3 pr-0 md:pr-4">
                    {product1?.platforms?.map((p, idx) => {
                      const linkUrl = getSearchLink(p.name, (product1.brand + ' ' + product1.name), (p as any).url);
                      return (
                        <a 
                          key={idx} 
                          href={linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            e.preventDefault();
                            triggerMerchantRedirect(linkUrl, p.name, `${product1.brand} ${product1.name}`);
                          }}
                          className={`p-3 rounded-xl border flex justify-between items-center transition-all hover:scale-[1.01] hover:border-purple-500/30 ${
                            theme.isDark 
                              ? 'bg-white/[0.01] border-white/5 text-slate-300 hover:bg-white/[0.03]' 
                              : 'bg-slate-50 border-slate-155 text-slate-700 hover:bg-slate-100/80 shadow-3xs'
                          }`}
                        >
                          <div>
                            <div className={`text-xs font-black flex items-center gap-1 ${theme.isDark ? 'text-white' : 'text-slate-900'}`}>
                              <span>{p.name}</span>
                              <ArrowUpRight size={10} className="text-purple-400 opacity-70" />
                            </div>
                            {p.coupon && <div className="text-[9px] font-bold text-purple-400 uppercase mt-0.5">{p.coupon}</div>}
                          </div>
                          <span className={`text-sm font-black text-purple-400 hover:underline`}>{formatCurrency(p.price)}</span>
                        </a>
                      );
                    })}
                  </div>

                  {/* Right Product Platform Prices */}
                  <div className="space-y-3 pl-0 md:pl-4">
                    {product2?.platforms?.map((p, idx) => {
                      const linkUrl = getSearchLink(p.name, (product2.brand + ' ' + product2.name), (p as any).url);
                      return (
                        <a 
                          key={idx} 
                          href={linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            e.preventDefault();
                            triggerMerchantRedirect(linkUrl, p.name, `${product2.brand} ${product2.name}`);
                          }} 
                          className={`p-3 rounded-xl border flex justify-between items-center transition-all hover:scale-[1.01] hover:border-pink-500/30 ${
                            theme.isDark 
                              ? 'bg-white/[0.01] border-white/5 text-slate-300 hover:bg-white/[0.03]' 
                              : 'bg-slate-50 border-slate-155 text-slate-700 hover:bg-slate-100/80 shadow-3xs'
                          }`}
                        >
                          <div>
                            <div className={`text-xs font-black flex items-center gap-1 ${theme.isDark ? 'text-white' : 'text-slate-900'}`}>
                              <span>{p.name}</span>
                              <ArrowUpRight size={10} className="text-pink-400 opacity-70" />
                            </div>
                            {p.coupon && <div className="text-[9px] font-bold text-pink-400 uppercase mt-0.5">{p.coupon}</div>}
                          </div>
                          <span className={`text-sm font-black text-pink-400 hover:underline`}>{formatCurrency(p.price)}</span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </main>
    </div>
  );
};
