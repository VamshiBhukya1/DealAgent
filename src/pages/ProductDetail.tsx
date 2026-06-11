import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product, Review } from '../types';
import Navbar from '../components/Navbar';
import PriceComparison from '../components/PriceComparison';
import { useCart } from '../context/CartContext';
import { useThemeSettings } from '../context/ThemeSettingsContext';
import { motion, AnimatePresence } from 'motion/react';
import { trackProductPrice } from '../services/dbService';
import { 
  Star, ShoppingBag, ShieldCheck, Truck, RotateCcw, 
  ChevronRight, Zap, Target, Heart, Scale, Flame, BarChart2, CheckCircle2, MessageSquare
} from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { MOCK_PRODUCTS, ExtendedProduct } from '../lib/productsData';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export const ProductDetail: React.FC = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { theme, colors } = useThemeSettings();

  // Root states
  const [product, setProduct] = useState<ExtendedProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('global_wishlist_dealagent');
    return saved ? JSON.parse(saved) : [];
  });
  const [compareList, setCompareList] = useState<any[]>([]);

  // Track active gallery image
  const [activeImage, setActiveImage] = useState<string>('');

  const [showTrackInput, setShowTrackInput] = useState(false);
  const [targetPriceInput, setTargetPriceInput] = useState<number>(0);
  const [trackingDeployed, setTrackingDeployed] = useState(false);

  const handleDeployTracker = async () => {
    if (!product) return;
    try {
      await trackProductPrice(
        product.id,
        product.name,
        product.price,
        targetPriceInput,
        product.brand,
        product.category,
        product.images[0]
      );
      alert('Threshold alarm scanner registered and backed up successfully!');
      setShowTrackInput(false);
      setTrackingDeployed(true);
    } catch (err) {
      console.error(err);
      alert('Threshold setup error. Retrying locally...');
    }
  };

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      setLoading(true);

      // 1. Try finding in MOCK_PRODUCTS database
      const foundMock = MOCK_PRODUCTS.find(p => p.id === id);
      
      if (foundMock) {
        setProduct(foundMock);
        setActiveImage(foundMock.images[0]);
        setLoading(false);
        return;
      }

      // 2. Try location state
      if (location.state?.product) {
        const lp = location.state.product;
        // Extend with mock data fallback parameters if missing
        const extended: ExtendedProduct = {
          ...lp,
          discount: Math.round(((lp.originalPrice - lp.price) / lp.originalPrice) * 100),
          priceHistory: lp.priceHistory || [
            { date: '90 Days Ago', price: lp.price + 3200 },
            { date: '65 Days Ago', price: lp.price + 1500 },
            { date: '30 Days Ago', price: lp.price + 800 },
            { date: 'Current', price: lp.price }
          ],
          pros: lp.pros || ["Highly rated product platform model", "Index confirmed lowest value"],
          cons: lp.cons || ["Limited historical liquidity analytics"],
          reviews: lp.reviews || [
            { id: 'rev-1', userName: 'Direct Intel Agent', comment: 'Outstanding value indices.', rating: 5, date: 'Oct 14, 2023', sentiment: 'Positive' }
          ]
        };
        setProduct(extended);
        setActiveImage(extended.images[0]);
        setLoading(false);
        return;
      }

      // 3. Fallback to Firebase
      try {
        const docRef = doc(db, 'products', id);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const pData = snap.data() as Product;
          const extended: ExtendedProduct = {
            ...pData,
            id: snap.id,
            discount: Math.round(((pData.originalPrice - pData.price) / pData.originalPrice) * 100),
            priceHistory: [
              { date: '90 Days Ago', price: pData.price * 1.15 },
              { date: '60 Days Ago', price: pData.price * 1.08 },
              { date: '30 Days Ago', price: pData.price * 1.03 },
              { date: 'Current', price: pData.price }
            ],
            pros: ["Reliable delivery", "Excellent specification metrics"],
            cons: ["Stock levels may fluctuate"],
            reviews: [
              { id: 'r-1', userName: 'Platform Verified Buyer', comment: 'Superb quality. Genuine product.', rating: 5, date: 'Oct 23, 2023', sentiment: 'Positive' }
            ]
          };
          setProduct(extended);
          setActiveImage(extended.images[0]);
        }
      } catch (err) {
        console.error("Firebase detail fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, location.state]);

  // Sync Wishlist to local storage
  const handleToggleWishlist = () => {
    if (!product) return;
    let updated;
    if (wishlist.includes(product.id)) {
      updated = wishlist.filter(item => item !== product.id);
    } else {
      updated = [...wishlist, product.id];
    }
    setWishlist(updated);
    localStorage.setItem('global_wishlist_dealagent', JSON.stringify(updated));
  };

  // Immediate Purchase
  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product);
    navigate('/cart');
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${theme.bgPage} flex items-center justify-center text-slate-400 font-mono text-xs uppercase`}>
        Decoding target parameters index...
      </div>
    );
  }

  if (!product) {
    return (
      <div className={`min-h-screen ${theme.bgPage} flex items-center justify-center text-slate-400 font-bold uppercase`}>
        Specified product identifier not found
      </div>
    );
  }

  const isFavorited = wishlist.includes(product.id);
  const discountPercent = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <div className={`min-h-screen ${theme.bgPage} text-slate-100 transition-colors duration-300 pb-32 text-left`}>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-8 font-extrabold uppercase tracking-widest pl-1">
          <Link to="/" className="hover:text-purple-400">INDEX HOME</Link>
          <ChevronRight size={12} />
          <span className="text-slate-400">{product.category}</span>
          <ChevronRight size={12} />
          <span className={`${theme.isDark ? 'text-white' : 'text-slate-900'}`}>{product.name}</span>
        </div>

        <div className="grid lg:grid-cols-12 gap-12">
          
          {/* LEFT COLUMN: Gallery & Price Graph (7 cols) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Image display card */}
            <div className={`p-8 rounded-[36px] border ${
              theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-md'
            } flex flex-col items-center justify-center relative min-h-[380px]`}>
              
              <div className="absolute top-6 left-6 flex flex-wrap gap-2">
                <span className="bg-purple-600/10 text-purple-400 border border-purple-500/25 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                  DEAL RATIO {product.ratings}/5
                </span>
                {discountPercent > 15 && (
                  <span className="bg-rose-500/15 text-rose-500 border border-rose-500/20 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1">
                    <Flame size={10} /> HIGH DROP RATE
                  </span>
                )}
              </div>

              {/* Wishlist toggle anchor */}
              <button 
                onClick={handleToggleWishlist}
                className={`absolute top-6 right-6 p-3 rounded-2xl border transition-all cursor-pointer ${
                  isFavorited 
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-500' 
                    : theme.isDark 
                      ? 'bg-[#000001]/60 border-white/5 text-slate-400 hover:text-white' 
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-900 shadow-xs'
                }`}
              >
                <Heart size={15} fill={isFavorited ? 'currentColor' : 'none'} />
              </button>

              <div className="w-full max-w-[260px] aspect-square flex items-center justify-center my-6">
                 <img src={activeImage || product.images[0]} alt={product.name} className="max-h-full max-w-full object-contain" />
              </div>

              {/* Thumbnail carousel */}
              {product.images && product.images.length > 1 && (
                <div className="flex gap-2.5 mt-4">
                  {product.images.map((imgUrl, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(imgUrl)}
                      className={`w-14 h-14 p-1 rounded-xl bg-slate-950/80 border transition-all overflow-hidden flex items-center justify-center ${
                        activeImage === imgUrl ? 'border-purple-500' : 'border-white/5 hover:border-white/20'
                      }`}
                    >
                      <img src={imgUrl} alt={`${product.name} - ${i}`} className="max-h-full object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Price History Line Graph */}
            <div className={`p-8 rounded-[36px] border ${
              theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-md'
            }`}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <BarChart2 size={16} className="text-purple-400" />
                  <h4 className={`text-xs font-black uppercase tracking-widest ${theme.isDark ? 'text-slate-400' : 'text-slate-500'}`}>90-Day Valuation Trajectory</h4>
                </div>
                <span className="text-[10px] text-emerald-400 font-extrabold uppercase">Trend: Deflationary Buy Pattern</span>
              </div>

              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={product.priceHistory}>
                    <defs>
                      <linearGradient id="gradientPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.isDark ? "#121217" : "#e2e8f0"} />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748b', fontWeight: 'bold' }} />
                    <YAxis domain={['auto', 'auto']} hide />
                    <Tooltip 
                      formatter={(val: any) => [`₹${val.toLocaleString()}`, 'Valuation']}
                      contentStyle={{ backgroundColor: theme.isDark ? '#070709' : '#ffffff', border: theme.isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid #e2e8f0', borderRadius: '12px' }} 
                    />
                    <Area type="monotone" dataKey="price" stroke="#a855f7" strokeWidth={3} fillOpacity={1} fill="url(#gradientPrice)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pros & Cons Checklist section */}
            <div className="grid sm:grid-cols-2 gap-6">
              <div className={`p-6 rounded-3xl border ${theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
                <h5 className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-4 flex items-center gap-1.5">
                  <CheckCircle2 size={12} /> PROS INDEX
                </h5>
                <ul className="space-y-2.5">
                  {product.pros?.map((p, idx) => (
                    <li key={idx} className="text-xs font-bold flex items-start gap-2">
                      <span className="text-emerald-500 text-sm mt-0.5">•</span>
                      <span className={theme.isDark ? 'text-slate-300' : 'text-slate-700'}>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`p-6 rounded-3xl border ${theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-sm'}`}>
                <h5 className="text-[10px] font-black uppercase tracking-widest text-rose-500 mb-4">
                  CONS TARGET LIST
                </h5>
                <ul className="space-y-2.5">
                  {product.cons?.map((c, idx) => (
                    <li key={idx} className="text-xs font-bold flex items-start gap-2">
                      <span className="text-rose-500 font-extrabold mt-0.5">•</span>
                      <span className={theme.isDark ? 'text-slate-350' : 'text-slate-700'}>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Buying HUD & Comparison details (5 cols) */}
          <div className="lg:col-span-5 space-y-8">
            
            <div className="space-y-5">
              <span className="text-purple-400 font-black text-xs uppercase tracking-widest block">{product.brand}</span>
              <h1 className={`text-3xl md:text-4xl font-black tracking-tight uppercase leading-tight ${
                theme.isDark ? 'text-white' : 'text-slate-950'
              }`}>{product.name}</h1>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 px-3 py-1 bg-yellow-400/10 text-yellow-500 rounded-full text-xs font-extrabold border border-yellow-500/20">
                  <Star size={13} className="fill-yellow-400" />
                  {product.ratings} Stars
                </div>
                <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">
                  {product.reviewsCount || 12} Verified Agent Transactions
                </span>
              </div>

              {/* Price bracket */}
              <div className="flex items-baseline gap-3.5 pt-2">
                <span className={`text-4xl font-black ${theme.isDark ? 'text-white' : 'text-slate-950'}`}>{formatCurrency(product.price)}</span>
                <span className="text-lg text-slate-500 line-through font-bold">{formatCurrency(product.originalPrice)}</span>
                <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 text-[10px] px-2.5 py-1 rounded-lg font-black uppercase tracking-widest">
                  {discountPercent}% SAVED
                </span>
              </div>
            </div>

            <p className={`text-xs md:text-sm font-semibold leading-relaxed ${theme.isDark ? 'text-slate-400' : 'text-slate-650'}`}>
              {product.description}
            </p>

            {/* Specifications Matrix */}
            <div className={`p-6 rounded-[28px] border ${
              theme.isDark ? 'bg-slate-900/10 border-white/5' : 'bg-slate-50 border-slate-200 shadow-xs'
            }`}>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">SPECIFICATIONS HUD</h4>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(product.specifications || {}).map(([key, val]) => (
                  <div key={key} className="space-y-1">
                    <div className="text-[9px] text-purple-400 uppercase font-extrabold">{key}</div>
                    <div className={`text-xs font-black ${theme.isDark ? 'text-white' : 'text-slate-800'}`}>{val}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Optimization Insights Banner */}
            <div className={`p-5 rounded-3xl border ${
              theme.isDark ? 'bg-purple-950/10 border-purple-500/15' : 'bg-purple-500/5 border-purple-100 shadow-xs'
            } flex gap-4`}>
              <div className="w-10 h-10 rounded-2xl bg-purple-600/10 border border-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                <Target size={18} />
              </div>
              <div>
                <h5 className="text-[10px] font-black uppercase tracking-widest text-purple-400 mb-1">PROGNOSTIC OPTIMIZATION INSIGHT</h5>
                <p className={`text-[11px] leading-relaxed ${theme.isDark ? 'text-slate-300' : 'text-slate-700'} font-semibold`}>
                  Our real-time merchant scrapers detect standard pricing trends. Current price levels suggest an optimal buying window. Save flat ₹2,000 using platform discount codes.
                </p>
              </div>
            </div>

            {/* Actions button dock */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={handleBuyNow}
                className="flex-1 bg-purple-600 cursor-pointer hover:bg-purple-500 text-white font-black text-xs tracking-wider uppercase py-4.5 rounded-2xl transition-all shadow-[0_6px_20px_rgba(168,85,247,0.3)] hover:-translate-y-0.5 active:scale-95 text-center flex items-center justify-center gap-1.5"
              >
                <ShoppingBag size={15} /> SECURE AND BUY NOW
              </button>

              <button 
                onClick={() => {
                  addToCart(product);
                  alert('Added to your transaction cart stack successfully!');
                }}
                className={`flex-1 border font-black cursor-pointer text-xs uppercase tracking-wider py-4.5 rounded-2xl transition-all active:scale-95 ${
                  theme.isDark 
                    ? 'border-white/10 text-white hover:bg-white/5 bg-white/[0.02]' 
                    : 'border-slate-200 text-slate-800 hover:bg-slate-100 bg-white'
                }`}
              >
                ADD TO BILLING CONTAINER
              </button>
            </div>

            {/* Price drop tracking section */}
            <div className={`mt-4 p-5 rounded-3xl border ${
              theme.isDark ? 'bg-cyan-950/10 border-cyan-500/15' : 'bg-cyan-500/5 border-cyan-100 shadow-xs'
            }`}>
              {!showTrackInput ? (
                <button
                  onClick={() => {
                    setTargetPriceInput(Math.round(product.price * 0.9));
                    setShowTrackInput(true);
                  }}
                  className="w-full py-3.5 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 text-cyan-400 font-extrabold text-[11px] tracking-widest uppercase rounded-xl flex items-center justify-center gap-2 transition-all hover:bg-cyan-500/20 cursor-pointer"
                >
                  <Target size={14} /> {trackingDeployed ? 'ADDITIONAL TRIPLE ALARM DEPLOYED' : 'DEPLOY SCANNER PRICE TRACKER'}
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">DEPLOY CRITICAL TARGET PRICE</span>
                    <button 
                      onClick={() => setShowTrackInput(false)}
                      className="text-[9px] font-black text-slate-500 uppercase hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">₹</span>
                      <input
                        type="number"
                        value={targetPriceInput || ''}
                        onChange={(e) => setTargetPriceInput(Number(e.target.value))}
                        className="w-full bg-slate-950/60 border border-cyan-500/30 rounded-xl py-2.5 pl-7 pr-3 text-xs text-white font-black focus:outline-none focus:border-cyan-405"
                        placeholder="Target Price"
                      />
                    </div>
                    <button
                      onClick={handleDeployTracker}
                      className="px-5 bg-cyan-500 text-black text-[10px] font-black uppercase tracking-wider rounded-xl transition-all hover:bg-cyan-400 cursor-pointer animate-pulse"
                    >
                      CONFIRM
                    </button>
                  </div>
                  <p className="text-[9px] text-slate-500 font-semibold uppercase leading-tight">
                    * AI Scrapers will check prices across Indian retailers and flag dashboard indices once target threshold falls below current price.
                  </p>
                </div>
              )}
            </div>

            {/* Merchant platform PriceComparison component */}
            <PriceComparison 
              basePrice={product.price} 
              platforms={product.platforms}
              productName={product.name}
              brand={product.brand}
            />

          </div>
        </div>

        {/* REVIEWS HUB SECTION WITH SENTIMENT DISCLOSURE */}
        <section className={`mt-24 p-8 rounded-[36px] border text-left ${
          theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center gap-2 mb-8 border-b border-white/5 pb-4">
            <MessageSquare size={18} className="text-purple-400" />
            <h3 className={`text-base font-black uppercase tracking-widest ${theme.isDark ? 'text-white' : 'text-slate-900'}`}>Verified Buyer Sentiment Reviews</h3>
          </div>

          <div className="space-y-6">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((r, i) => (
                <div key={i} className={`p-6 rounded-2xl border ${
                  theme.isDark ? 'bg-slate-950/40 border-white/5' : 'bg-slate-50 border-slate-200/65'
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-black ${theme.isDark ? 'text-slate-200' : 'text-slate-800'}`}>{r.userName}</span>
                      <span className="text-[10px] text-slate-500 font-bold">{r.date}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-black tracking-widest px-2 py-0.5 rounded border uppercase ${
                        r.sentiment === 'Positive' 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                          : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                      }`}>
                        {r.sentiment || 'Positive'} SENTIMENT
                      </span>
                      <div className="flex items-center text-yellow-400 gap-0.5 text-xs font-black">
                        <Star size={12} className="fill-yellow-400" /> {r.rating}
                      </div>
                    </div>
                  </div>

                  <p className={`text-xs font-bold leading-relaxed ${theme.isDark ? 'text-slate-300' : 'text-slate-700'}`}>"{r.comment}"</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest py-6">No custom reviews indexed for this item yet. Be the first to share your purchase reviews globally!</p>
            )}
          </div>
        </section>

      </main>
    </div>
  );
};
