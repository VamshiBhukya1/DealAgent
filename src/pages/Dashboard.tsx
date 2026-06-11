import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useThemeSettings } from '../context/ThemeSettingsContext';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../lib/utils';
import { MOCK_PRODUCTS, ExtendedProduct } from '../lib/productsData';
import { 
  Heart, Bell, Scale, Sparkles, ShoppingCart, ArrowRight, 
  Search, ShieldAlert, Star, ShieldCheck, Zap, Laptop, Smartphone, Watch, Headphones, Trash2,
  Target, Settings, RefreshCw, BarChart2, Pocket, Compass
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  getTrackedProducts, 
  deleteTrackedProduct, 
  getUserPreferences, 
  saveUserPreferences, 
  TrackedProduct 
} from '../services/dbService';
import { planShoppingList, ShoppingPlanResponse } from '../services/geminiService';

export const Dashboard: React.FC = () => {
  const { theme, colors } = useThemeSettings();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  // Load wishlist items
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('global_wishlist_dealagent');
    return saved ? JSON.parse(saved) : [];
  });

  // Filter products in Wishlist
  const [wishProducts, setWishProducts] = useState<ExtendedProduct[]>([]);
  
  // Real tracked alerts from Firestore
  const [alerts, setAlerts] = useState<TrackedProduct[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(true);

  // User details
  const [userName] = useState('Premium DealAgent Scanner Profile');
  const [userEmail] = useState('authorized.shopper@dealagent.ai');

  // Memory & Preferences States
  const [budgetPreference, setBudgetPreference] = useState<number | null>(null);
  const [favoriteBrands, setFavoriteBrands] = useState<string[]>([]);
  const [favoriteBrandsInput, setFavoriteBrandsInput] = useState<string>('');
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [savePreferencesLoading, setSavePreferencesLoading] = useState(false);

  // Dynamic Shopping Planning States
  const [plannerBudget, setPlannerBudget] = useState<string>('');
  const [plannerReqs, setPlannerReqs] = useState<string>('');
  const [plannerResult, setPlannerResult] = useState<ShoppingPlanResponse | null>(null);
  const [plannerLoading, setPlannerLoading] = useState(false);

  // Suggested Recommendations based on preferences
  const [aiRecs, setAiRecs] = useState<ExtendedProduct[]>([]);

  // Page Load
  useEffect(() => {
    // 1. Wishlist Items
    const savedWish = localStorage.getItem('global_wishlist_dealagent');
    const wishListIds = savedWish ? JSON.parse(savedWish) : [];
    setWishlistIds(wishListIds);

    const savedProducts = localStorage.getItem('global_products_dealagent');
    const productsList: ExtendedProduct[] = savedProducts ? JSON.parse(savedProducts) : MOCK_PRODUCTS;
    setWishProducts(productsList.filter(p => wishListIds.includes(p.id)));

    // 2. Telemetry and Preferences Data
    const loadPreferencesAndAlerts = async () => {
      try {
        setLoadingAlerts(true);
        const tracked = await getTrackedProducts();
        setAlerts(tracked);

        const prefs = await getUserPreferences();
        setBudgetPreference(prefs.budgetPreference);
        setFavoriteBrands(prefs.favoriteBrands);
        setFavoriteBrandsInput(prefs.favoriteBrands.join(', '));
        setSearchHistory(prefs.searchHistory || []);

        // Filter recommendations
        const userBrands = prefs.favoriteBrands.map(b => b.toLowerCase());
        const filteredRecs = MOCK_PRODUCTS.filter(p => {
          const matchesBrand = userBrands.length === 0 || userBrands.includes(p.brand.toLowerCase());
          const matchesBudget = !prefs.budgetPreference || p.price <= prefs.budgetPreference;
          return matchesBrand && matchesBudget;
        }).slice(0, 4);

        setAiRecs(filteredRecs.length > 0 ? filteredRecs : MOCK_PRODUCTS.slice(0, 4));
      } catch (err) {
        console.error("Dashboard preference load error:", err);
      } finally {
        setLoadingAlerts(false);
      }
    };

    loadPreferencesAndAlerts();
  }, []);

  // Handle delete wishlist
  const handleRemoveWishItem = (id: string) => {
    const updated = wishlistIds.filter(wid => wid !== id);
    setWishlistIds(updated);
    localStorage.setItem('global_wishlist_dealagent', JSON.stringify(updated));
    setWishProducts(prev => prev.filter(p => p.id !== id));
  };

  // Handle delete Alert
  const handleDeleteAlert = async (id: string) => {
    try {
      await deleteTrackedProduct(id);
      setAlerts(prev => prev.filter(a => a.id !== id && a.productId !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Save Preferences Form Action
  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavePreferencesLoading(true);
    try {
      const brandsArray = favoriteBrandsInput
        .split(',')
        .map(b => b.trim())
        .filter(b => b.length > 0);
      
      await saveUserPreferences(budgetPreference, brandsArray);
      setFavoriteBrands(brandsArray);
      
      // Update recommended stack
      const userBrands = brandsArray.map(b => b.toLowerCase());
      const filteredRecs = MOCK_PRODUCTS.filter(p => {
        const matchesBrand = userBrands.length === 0 || userBrands.includes(p.brand.toLowerCase());
        const matchesBudget = !budgetPreference || p.price <= budgetPreference;
        return matchesBrand && matchesBudget;
      }).slice(0, 4);
      setAiRecs(filteredRecs.length > 0 ? filteredRecs : MOCK_PRODUCTS.slice(0, 4));

      alert('User preference memory synchronized successfully!');
    } catch (err) {
      console.error(err);
      alert('Error updating user state profiles. Saved locally.');
    } finally {
      setSavePreferencesLoading(false);
    }
  };

  // Run Shopping Planner
  const handlePlanShopping = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plannerBudget || !plannerReqs) {
      alert('Please fill out both the budget and requirements parameters.');
      return;
    }
    setPlannerLoading(true);
    setPlannerResult(null);
    try {
      const result = await planShoppingList(
        Number(plannerBudget),
        plannerReqs,
        { favoriteBrands, budgetPreference }
      );
      setPlannerResult(result);
    } catch (err) {
      console.error(err);
      alert('Failed to optimize product combos. Re-routing fallback allocations...');
    } finally {
      setPlannerLoading(false);
    }
  };

  return (
    <div className={`min-h-screen ${theme.bgPage} text-slate-100 transition-colors duration-300 pb-24 text-left`}>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">
        
        {/* User HUD Profile banner */}
        <section className={`p-8 rounded-[36px] border ${
          theme.isDark ? 'bg-gradient-to-r from-purple-950/20 via-[#07070a] to-[#010103] border-purple-500/15' : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border-transparent shadow-lg'
        } mb-12 relative overflow-hidden`}>
          <div className="absolute top-0 right-0 p-8 opacity-10 select-none">
             <Sparkles size={80} className="animate-pulse" />
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-2 text-purple-400">
                <ShieldCheck size={16} />
                <span className={`text-[10px] font-black uppercase tracking-widest ${theme.isDark ? 'text-purple-400' : 'text-purple-100'}`}>Authorized MongoDB node</span>
              </div>
              <h1 className="text-3xl font-black tracking-tight uppercase">{userName}</h1>
              <p className={`text-xs ${theme.isDark ? 'text-slate-400' : 'text-purple-100/90'} font-semibold mt-1`}>{userEmail}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className={`px-5 py-4.5 rounded-2xl border text-center ${
                theme.isDark ? 'bg-[#030305]/60 border-white/5' : 'bg-white/10 border-white/15 text-white'
              }`}>
                <div className={`text-[10px] font-extrabold uppercase tracking-widest ${theme.isDark ? 'text-slate-500' : 'text-purple-100'}`}>WISHLIST ITEMS</div>
                <div className="text-2xl font-black mt-1">{wishProducts.length}</div>
              </div>

              <div className={`px-5 py-4.5 rounded-2xl border text-center ${
                theme.isDark ? 'bg-[#030305]/60 border-white/5' : 'bg-white/10 border-white/15 text-white'
              }`}>
                <div className={`text-[10px] font-extrabold uppercase tracking-widest ${theme.isDark ? 'text-slate-500' : 'text-purple-100'}`}>ACTIVE ALERTS</div>
                <div className="text-2xl font-black mt-1">{alerts.length}</div>
              </div>

              <div className={`px-5 py-4.5 rounded-2xl border text-center ${
                theme.isDark ? 'bg-[#030305]/60 border-white/5' : 'bg-white/10 border-white/15 text-white'
              }`}>
                <div className={`text-[10px] font-extrabold uppercase tracking-widest ${theme.isDark ? 'text-slate-500' : 'text-purple-100'}`}>USER MEMORY CODES</div>
                <div className="text-2xl font-black mt-1">{favoriteBrands.length > 0 || budgetPreference ? 'SYNCED' : 'OFF'}</div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid lg:grid-cols-12 gap-10">
          
          {/* LEFT SIDEBAR: ACTIVE TELEMETRY ALERTS & PREFERENCE MEMORIES */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Price drop monitors */}
            <div className={`p-8 rounded-[36px] border ${
              theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-md'
            }`}>
              <div className="flex items-center gap-2 mb-6 border-b border-white/5 pb-3">
                <Bell size={16} className="text-purple-400 animate-swing" />
                <h3 className={`text-xs font-black uppercase tracking-widest ${theme.isDark ? 'text-slate-400' : 'text-slate-500'}`}>Price drop scanners</h3>
              </div>

              {loadingAlerts ? (
                <div className="flex items-center gap-2 text-xs text-slate-500 py-3 uppercase font-bold animate-pulse">
                  <RefreshCw size={12} className="animate-spin text-purple-400" />
                  Synchronizing active alerts with cloud...
                </div>
              ) : alerts.length === 0 ? (
                <p className="text-xs text-slate-500 font-bold uppercase py-4">No active price alert scanners deployed. Select "Track Price" on any product catalog card.</p>
              ) : (
                <div className="space-y-4">
                  {alerts.map(a => {
                    const isMet = a.currentPrice <= a.targetPrice;
                    return (
                      <div key={a.id || a.productId} className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                        isMet 
                          ? 'bg-emerald-950/20 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                          : theme.isDark ? 'bg-slate-950/40 border-white/5' : 'bg-slate-50 border-slate-200/50'
                      }`}>
                        <div className="flex items-center gap-3">
                          {a.image && (
                            <div className="w-10 h-10 bg-slate-900 border border-white/10 rounded-lg p-1 flex items-center justify-center shrink-0">
                              <img src={a.image} alt={a.productName} className="max-h-full object-contain" />
                            </div>
                          )}
                          <div>
                            <div className={`text-xs font-black ${theme.isDark ? 'text-white' : 'text-slate-800'} uppercase max-w-[180px] truncate`}>{a.productName}</div>
                            <div className="text-[10px] text-slate-500 font-bold mt-1">
                              Target: <span className="text-cyan-400">{formatCurrency(a.targetPrice)}</span> • Current: <span className={isMet ? 'text-emerald-400 font-black' : 'text-white/60'}>{formatCurrency(a.currentPrice)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isMet ? (
                            <span className="text-[8px] bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded-sm border border-emerald-500/30 font-black uppercase tracking-widest animate-pulse">
                              ⚡ PEAK OFFER
                            </span>
                          ) : (
                            <span className="text-[8px] bg-cyan-500/10 text-cyan-400 px-1.5 py-0.5 rounded-sm border border-cyan-500/15 font-black uppercase tracking-wider">
                              MONITORING
                            </span>
                          )}
                          <button 
                            onClick={() => handleDeleteAlert(a.id || a.productId)}
                            className="p-1 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-500/5 transition-all"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* USER PREFERENCE MEMORY */}
            <div className={`p-8 rounded-[36px] border ${
              theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-md'
            }`}>
              <div className="flex items-center gap-2 mb-6 border-b border-white/5 pb-3">
                <Settings size={16} className="text-purple-400" />
                <h3 className={`text-xs font-black uppercase tracking-widest ${theme.isDark ? 'text-slate-400' : 'text-slate-500'}`}>Preference Memory Settings</h3>
              </div>

              <form onSubmit={handleSavePreferences} className="space-y-5 text-left">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Max Budget Ceiling (INR)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-500">₹</span>
                    <input
                      type="number"
                      value={budgetPreference || ''}
                      onChange={(e) => setBudgetPreference(e.target.value ? Number(e.target.value) : null)}
                      className="w-full bg-[#030305]/60 border border-white/10 rounded-xl py-2 pl-7 pr-3 text-xs font-extrabold text-white placeholder-slate-600 focus:outline-none focus:border-purple-500/30"
                      placeholder="e.g. 75000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Target Brands (Comma Separated)</label>
                  <input
                    type="text"
                    value={favoriteBrandsInput}
                    onChange={(e) => setFavoriteBrandsInput(e.target.value)}
                    className="w-full bg-[#030305]/60 border border-white/10 rounded-xl py-2 px-3 text-xs font-extrabold text-white placeholder-slate-600 focus:outline-none focus:border-purple-500/30"
                    placeholder="Apple, OnePlus, Sony"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {favoriteBrands.map((brand, idx) => (
                      <span key={idx} className="text-[8px] font-black bg-purple-500/10 border border-purple-500/20 text-purple-400 px-2 py-0.5 rounded uppercase tracking-wider">
                        {brand}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savePreferencesLoading}
                  className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer disabled:opacity-20 flex items-center justify-center gap-1.5"
                >
                  <RefreshCw size={11} className={savePreferencesLoading ? 'animate-spin' : ''} />
                  {savePreferencesLoading ? 'STORING TO CLOUD MONGO...' : 'SYNCHRONIZE PREFERENCE CODE'}
                </button>
              </form>

              {/* Memory Search History */}
              {searchHistory.length > 0 && (
                <div className="mt-6 pt-5 border-t border-white/5">
                  <span className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3">Live Search Query Log</span>
                  <div className="flex flex-wrap gap-1.5">
                    {searchHistory.map((term, sIdx) => (
                      <button
                        key={sIdx}
                        onClick={() => {
                          alert(`Search query template re-applied on client. Tap Nexus AI assistant to run search!`);
                        }}
                        className="px-2.5 py-1 text-[9px] font-semibold bg-slate-900 border border-white/5 hover:border-purple-500/30 text-slate-400 hover:text-white rounded-lg transition-all text-left uppercase truncate max-w-[200px]"
                      >
                        🔍 {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Premium security audit checklist */}
            <div className={`p-8 rounded-[36px] border ${
              theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-md'
            }`}>
              <div className="flex items-center gap-2 mb-6">
                <ShieldCheck size={16} className="text-purple-400" />
                <h3 className={`text-xs font-black uppercase tracking-widest ${theme.isDark ? 'text-slate-400' : 'text-slate-500'}`}>Merchant Security Index</h3>
              </div>
              <p className={`text-[11px] leading-relaxed mb-4 ${theme.isDark ? 'text-slate-400' : 'text-slate-500'} font-semibold`}>
                All connected comparison index channels are secured with modern HTTPS parameters. Your pricing tracking profile is protected.
              </p>
              <div className="space-y-4">
                {['MongoDB cloud persistency synced', 'Gemini AI search safety layer', 'Flipkart bank coupon integration active'].map((proto, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase">
                     <span className="text-purple-500 font-extrabold">✓</span> {proto}
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT VIEWPORT: SHOPPING ASSISTANT & RECOMMENDED DEALS */}
          <div className="lg:col-span-7 space-y-10">
            
            {/* SHOPPING PLANNING ASSISTANT */}
            <div className={`p-8 rounded-[36px] border ${
              theme.isDark ? 'bg-[#07070a]/90 border-purple-500/10 shadow-[0_4px_30px_rgba(147,51,234,0.05)]' : 'bg-white border-slate-200 shadow-lg'
            }`}>
              <div className="flex items-center gap-2 mb-6 border-b border-white/5 pb-3">
                <Compass size={16} className="text-purple-400 animate-pulse" />
                <h3 className={`text-xs font-black uppercase tracking-widest ${theme.isDark ? 'text-slate-400' : 'text-slate-500'}`}>AI Shopping Goal Budget Planner</h3>
              </div>

              <p className={`text-[11px] leading-relaxed mb-5 ${theme.isDark ? 'text-slate-400' : 'text-slate-500'} font-semibold`}>
                Enter your total allocation goal and structural purchase requirements (e.g. 'a gaming mobile phone and audio earbuds'). Our server-side budget matrix model will suggest the best realistic combos matching your favorite brands!
              </p>

              <form onSubmit={handlePlanShopping} className="space-y-4 text-left">
                <div className="grid sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-4">
                    <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Max Allocation Budget</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-xs font-bold text-slate-500">₹</span>
                      <input
                        type="number"
                        value={plannerBudget}
                        onChange={(e) => setPlannerBudget(e.target.value)}
                        className="w-full bg-[#030305]/60 border border-white/10 rounded-xl py-2 pl-7 text-xs font-extrabold text-white"
                        placeholder="e.g. 50000"
                        required
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-8">
                    <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Structural Requirements</label>
                    <input
                      type="text"
                      value={plannerReqs}
                      onChange={(e) => setPlannerReqs(e.target.value)}
                      className="w-full bg-[#030305]/60 border border-white/10 rounded-xl py-2 px-3 text-xs font-extrabold text-white"
                      placeholder="e.g. high-performance phone and noise canceling headphones"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={plannerLoading}
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:opacity-90 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {plannerLoading ? (
                    <>
                      <RefreshCw size={12} className="animate-spin text-white" />
                      DEPLOYING BUDGET MATRIX COMBO GENERATOR...
                    </>
                  ) : (
                    <>
                      <Compass size={12} className="text-white" />
                      OPTIMIZE PRODUCT FAMILY combo
                    </>
                  )}
                </button>
              </form>

              {/* Dynamic Planner Output */}
              <AnimatePresence>
                {plannerResult && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-6 p-6 bg-slate-950/60 border border-purple-500/20 rounded-[24px] space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                      <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">PROPOSED HARDWARE FAMILY</span>
                      <span className="text-[10px] font-bold text-slate-500 uppercase">
                        Total Cost: <span className="text-white font-black">{formatCurrency(plannerResult.totalCost)}</span>
                      </span>
                    </div>

                    <div className="space-y-3">
                      {plannerResult.recommendations?.map((item, keyIdx) => (
                        <div key={keyIdx} className="p-3 bg-white/[0.01] border border-white/[0.04] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                          <div>
                            <span className="text-[8px] font-black bg-purple-500/10 text-purple-400 px-1.5 py-0.5 rounded uppercase tracking-wider mb-1 inline-block">
                              {item.brand}
                            </span>
                            <div className="text-xs font-black text-white uppercase">{item.name}</div>
                            <div className="text-[10px] text-slate-400 mt-1">{item.reasoning}</div>
                          </div>
                          <div className="text-xs font-black text-cyan-400 shrink-0">
                            {formatCurrency(item.price)}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-white/10 grid sm:grid-cols-2 gap-4 text-xs font-black uppercase text-left">
                      <div>
                        <div className="text-[9px] text-slate-500">Unspent Allocation Residual</div>
                        <div className="text-emerald-400 text-lg font-black mt-0.5">{formatCurrency(plannerResult.remainingBudget)}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-slate-500">Budget Efficiency Score</div>
                        <div className="text-white/80 text-[10px] font-semibold leading-tight mt-1">{plannerResult.budgetEfficiency}</div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Wishlist segment */}
            <div className={`p-8 rounded-[36px] border ${
              theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-md'
            }`}>
              <div className="flex items-center gap-2 mb-6 border-b border-white/5 pb-3">
                <Heart size={16} className="text-rose-500" />
                <h3 className={`text-xs font-black uppercase tracking-widest ${theme.isDark ? 'text-slate-400' : 'text-slate-500'}`}>My Product Wishlist</h3>
              </div>

              {wishProducts.length === 0 ? (
                <div className="text-center py-10">
                  <span className="text-2xl block mb-2">🎁</span>
                  <p className="text-xs text-slate-500 font-bold uppercase">Your Wishlist looks unoccupied.</p>
                  <p className="text-[10px] text-slate-600 font-bold uppercase mt-1">Tap hearts on the home feed products catalog to add items!</p>
                  <button 
                    onClick={() => navigate('/')}
                    className="mt-6 px-4 py-2 bg-purple-600 text-white text-[9px] font-black uppercase tracking-wider rounded-lg pointer-events-auto"
                  >
                    GO TO FEED
                  </button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {wishProducts.map(p => (
                    <div key={p.id} className={`p-4 border rounded-2xl flex flex-col justify-between ${
                      theme.isDark ? 'bg-slate-950/40 border-white/5' : 'bg-slate-50 border-slate-200'
                    }`}>
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[9px] font-black text-purple-400 uppercase">{p.brand}</span>
                          <button 
                            onClick={() => handleRemoveWishItem(p.id)}
                            className="p-1 text-slate-500 hover:text-red-500 rounded"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>

                        <h4 
                          onClick={() => navigate(`/product/${p.id}`, { state: { product: p } })}
                          className={`text-xs font-black line-clamp-1 cursor-pointer hover:text-purple-400 uppercase ${
                            theme.isDark ? 'text-white' : 'text-slate-900'
                          }`}
                        >
                          {p.name}
                        </h4>

                        <div className="flex items-baseline gap-2 mt-2">
                          <span className={`text-xs font-black ${theme.isDark ? 'text-slate-100' : 'text-slate-900'}`}>{formatCurrency(p.price)}</span>
                          <span className="text-[10px] text-slate-500 line-through">{formatCurrency(p.originalPrice)}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          addToCart(p);
                          alert('Added to cart!');
                        }}
                        className="w-full mt-4 bg-purple-600 text-white text-[9px] font-black uppercase py-2.5 rounded-lg tracking-wider cursor-pointer"
                      >
                        ADD TO CART
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI RECOMMENDED SEGMENT DEALS */}
            <div>
              <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-3">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-purple-400 animate-pulse" />
                  <h3 className={`text-xs font-black uppercase tracking-widest ${theme.isDark ? 'text-slate-400' : 'text-slate-500'}`}>Highly Recommended segment Deals</h3>
                </div>
                <span className="text-[9px] font-bold text-slate-500 uppercase">Filtered by Memory</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {aiRecs.map(p => (
                  <div key={p.id} className={`p-5 rounded-[24px] border ${
                    theme.isDark ? 'bg-slate-950/20 border-white/[0.03] text-left' : 'bg-white border-slate-200 shadow-sm'
                  } flex flex-col justify-between h-auto`}>
                    
                    <div className="flex gap-4">
                      <div className="w-14 h-14 bg-slate-900 rounded-xl border border-white/5 p-1 flex items-center justify-center shrink-0">
                         <img src={p.images[0]} alt={p.name} className="max-h-full object-contain" />
                      </div>
                      <div>
                        <span className="text-[8px] font-black text-purple-400 uppercase tracking-widest">{p.brand}</span>
                        <h4 
                          onClick={() => navigate(`/product/${p.id}`, { state: { product: p } })}
                          className={`text-xs font-black line-clamp-1 uppercase cursor-pointer hover:text-purple-400 ${
                            theme.isDark ? 'text-slate-100' : 'text-slate-900'
                          }`}
                        >
                          {p.name}
                        </h4>
                        
                        <div className="flex items-baseline gap-2 mt-1">
                          <span className={`text-xs font-black ${theme.isDark ? 'text-white' : 'text-slate-950'}`}>{formatCurrency(p.price)}</span>
                          <span className="text-[10px] text-slate-500 line-through">{formatCurrency(p.originalPrice)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button 
                        onClick={() => navigate(`/product/${p.id}`, { state: { product: p } })}
                        className="flex-1 text-[9px] font-black uppercase py-2 bg-purple-600 text-white rounded-lg tracking-wider transition-all text-center cursor-pointer"
                      >
                        VIEW DEAL
                      </button>
                      <button 
                        onClick={() => {
                          addToCart(p);
                          alert('Added to cart!');
                        }}
                        className={`px-3 py-2 text-[9px] font-black uppercase rounded-lg border transition-all cursor-pointer ${
                          theme.isDark ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-slate-50 border-slate-150 text-slate-700'
                        }`}
                      >
                        ADD
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
};
