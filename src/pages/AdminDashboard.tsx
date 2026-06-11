import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useThemeSettings } from '../context/ThemeSettingsContext';
import { MOCK_PRODUCTS, ExtendedProduct, CATEGORIES, POPULAR_BRANDS } from '../lib/productsData';
import { formatCurrency } from '../lib/utils';
import {
  Package, Users as UsersIcon, Percent, Folder, MessageSquare, 
  BarChart2, Edit, Trash2, Plus, Check, X, ShieldAlert, Sparkles, TrendingUp
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';

export const AdminDashboard: React.FC = () => {
  const { theme, colors } = useThemeSettings();
  
  // Persistent State fallbacks with localStorage
  const [products, setProducts] = useState<ExtendedProduct[]>(() => {
    const saved = localStorage.getItem('global_products_dealagent');
    return saved ? JSON.parse(saved) : MOCK_PRODUCTS;
  });

  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('global_users_dealagent');
    return saved ? JSON.parse(saved) : [
      { id: 'u1', email: 'vamshibukhya42@gmail.com', name: 'Vamshi Bukhya', role: 'admin', status: 'Active' },
      { id: 'u2', email: 'guest@dealagent.ai', name: 'Guest User', role: 'user', status: 'Active' },
      { id: 'u3', email: 'hacker@malware.ru', name: 'Anomalous Node', role: 'user', status: 'Suspended' },
      { id: 'u4', email: 'buyer@outlook.com', name: 'Rohan Deshmukh', role: 'user', status: 'Active' }
    ];
  });

  const [coupons, setCoupons] = useState(() => {
    const saved = localStorage.getItem('global_coupons_dealagent');
    return saved ? JSON.parse(saved) : [
      { code: 'AI-CORE-15', discount: 15, type: 'Percentage', description: 'Real-time 15% discount for core hardware' },
      { code: 'FESTIVE-BASS', discount: 2000, type: 'Fixed INR', description: 'Flat ₹2000 off on Premium Audio & headphones' },
      { code: 'MOBILE-OCTANE', discount: 5000, type: 'Fixed INR', description: 'Exchange booster for mobiles' }
    ];
  });

  const [categories, setCategories] = useState(() => {
    return CATEGORIES.map(c => ({ ...c }));
  });

  const [reviews, setReviews] = useState(() => {
    // Extract reviews from the products
    const initialReviews: any[] = [];
    products.forEach(p => {
      if (p.reviews) {
        p.reviews.forEach(r => {
          initialReviews.push({
            ...r,
            productName: p.name,
            productId: p.id
          });
        });
      }
    });
    return initialReviews;
  });

  // Save changes to localStorage on updates
  useEffect(() => {
    localStorage.setItem('global_products_dealagent', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('global_users_dealagent', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('global_coupons_dealagent', JSON.stringify(coupons));
  }, [coupons]);

  // Tab State
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'users' | 'deals' | 'categories' | 'reviews'>('analytics');

  // Modal / Form States
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ExtendedProduct | null>(null);
  
  // Product Form Fields
  const [formName, setFormName] = useState('');
  const [formBrand, setFormBrand] = useState('Apple');
  const [formCategory, setFormCategory] = useState('Mobiles');
  const [formPrice, setFormPrice] = useState(19999);
  const [formOriginalPrice, setFormOriginalPrice] = useState(24999);
  const [formDesc, setFormDesc] = useState('');
  const [formImage, setFormImage] = useState('https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600');
  const [formStock, setFormStock] = useState(10);

  // Coupon form fields
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [cupCode, setCupCode] = useState('');
  const [cupDisc, setCupDisc] = useState(10);
  const [cupType, setCupType] = useState('Percentage');
  const [cupDesc, setCupDesc] = useState('');

  // Handle open mock product edit/creation
  const handleOpenProductModal = (product: ExtendedProduct | null) => {
    if (product) {
      setEditingProduct(product);
      setFormName(product.name);
      setFormBrand(product.brand);
      setFormCategory(product.category);
      setFormPrice(product.price);
      setFormOriginalPrice(product.originalPrice);
      setFormDesc(product.description);
      setFormImage(product.images[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600');
      setFormStock(product.stock || 10);
    } else {
      setEditingProduct(null);
      setFormName('');
      setFormBrand('Apple');
      setFormCategory('Mobiles');
      setFormPrice(10000);
      setFormOriginalPrice(12000);
      setFormDesc('An exquisite premium high performance utility.');
      setFormImage('https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600');
      setFormStock(15);
    }
    setShowProductModal(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const discountPercent = Math.round(((formOriginalPrice - formPrice) / formOriginalPrice) * 100);
    
    if (editingProduct) {
      // Update
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? {
        ...p,
        name: formName,
        brand: formBrand,
        category: formCategory,
        price: Number(formPrice),
        originalPrice: Number(formOriginalPrice),
        discount: discountPercent,
        description: formDesc,
        images: [formImage],
        stock: Number(formStock),
        specifications: p.specifications || { "Display": "OLED standard", "Memory": "128GB Base" }
      } : p));
    } else {
      // Create New
      const newProd: ExtendedProduct = {
        id: `custom-prod-${Date.now()}`,
        name: formName,
        brand: formBrand,
        category: formCategory,
        price: Number(formPrice),
        originalPrice: Number(formOriginalPrice),
        discount: discountPercent,
        description: formDesc,
        images: [formImage],
        ratings: 4.5,
        reviewsCount: 1,
        stock: Number(formStock),
        specifications: { "Core Parameters": "AI Tuned Index", "Status": "Seeded SKU" },
        platforms: [
          { name: "DealAgent", price: Number(formPrice), coupon: "DIRECT SEED" },
          { name: "Amazon", price: Number(formPrice) + 1200 }
        ],
        priceHistory: [
          { date: "Apr", price: Number(formOriginalPrice) },
          { date: "May", price: Number(formPrice) }
        ],
        pros: ["Direct customizable admin pricing model", "Premium hardware parameters"],
        cons: ["None registered"]
      };
      setProducts(prev => [newProd, ...prev]);
    }
    setShowProductModal(false);
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm('Are you absolutely sure you want to delete this product identifier?')) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleToggleUserRole = (uid: string) => {
    setUsers(prev => prev.map(u => u.id === uid ? {
      ...u,
      role: u.role === 'admin' ? 'user' : 'admin'
    } : u));
  };

  const handleToggleUserStatus = (uid: string) => {
     setUsers(prev => prev.map(u => u.id === uid ? {
       ...u,
       status: u.status === 'Active' ? 'Suspended' : 'Active'
     } : u));
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cupCode.trim()) return;
    const newCup = {
      code: cupCode.toUpperCase().replace(/\s+/g, ''),
      discount: Number(cupDisc),
      type: cupType,
      description: cupDesc || 'Seeded deal promo'
    };
    setCoupons(prev => [newCup, ...prev]);
    setShowCouponModal(false);
    setCupCode('');
    setCupDesc('');
  };

  const handleDeleteCoupon = (code: string) => {
    setCoupons(prev => prev.filter(c => c.code !== code));
  };

  // Recharts fake dynamic stats
  const analyticsData = [
    { name: 'Mon', revenue: 42000, users: 120 },
    { name: 'Tue', revenue: 58000, users: 180 },
    { name: 'Wed', revenue: 39000, users: 150 },
    { name: 'Thu', revenue: 84000, users: 240 },
    { name: 'Fri', revenue: 95000, users: 310 },
    { name: 'Sat', revenue: 110000, users: 450 },
    { name: 'Sun', revenue: 125000, users: 410 },
  ];

  return (
    <div className={`min-h-screen ${theme.bgPage} text-slate-100 transition-colors duration-300 pb-20`}>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10">
        
        {/* Header HUD */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-[10px] bg-purple-500/10 text-purple-400 px-3 py-1 rounded-full font-black border border-purple-500/20 uppercase tracking-widest mb-2 inline-block">
              Neural Management Core Active
            </span>
            <h1 className={`text-4xl font-black tracking-tight ${theme.isDark ? 'text-white' : 'text-slate-900'} uppercase font-display`}>
              ADMIN <span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">DOCK</span>
            </h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Configure parameters, index products, and verify reviews</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button 
              onClick={() => handleOpenProductModal(null)}
              className="bg-purple-600 text-white hover:bg-purple-500 cursor-pointer text-xs font-black px-4 py-3 rounded-xl uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-[0_5px_15px_rgba(168,85,247,0.3)] active:scale-95"
            >
              <Plus size={16} /> INDEX NEW PRODUCT
            </button>
            <button 
              onClick={() => {
                setShowCouponModal(true);
              }}
              className={`bg-white/5 border text-xs font-black px-4 py-3 rounded-xl cursor-pointer uppercase tracking-wider flex items-center gap-1.5 transition-all active:scale-95 ${
                theme.isDark ? 'border-white/10 text-white hover:bg-white/10' : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Percent size={14} /> NEW COUPON
            </button>
          </div>
        </header>

        {/* Tab system navigation */}
        <nav className="flex flex-wrap gap-2 mb-8 border-b border-white/5 pb-4">
          {[
            { id: 'analytics', label: 'ANALYTICS', icon: <BarChart2 size={14} /> },
            { id: 'products', label: `${products.length} PRODUCTS`, icon: <Package size={14} /> },
            { id: 'users', label: `${users.length} USERS`, icon: <UsersIcon size={14} /> },
            { id: 'deals', label: `${coupons.length} COUPONS`, icon: <Percent size={14} /> },
            { id: 'categories', label: `${categories.length} CATEGORIES`, icon: <Folder size={14} /> },
            { id: 'reviews', label: `${reviews.length} REVIEWS`, icon: <MessageSquare size={14} /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer ${
                activeTab === tab.id 
                  ? 'bg-purple-600 text-white shadow-md' 
                  : theme.isDark 
                    ? 'bg-white/[0.02] text-slate-400 hover:text-white border border-white/5' 
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 shadow-xs'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </nav>

        {/* ANALYTICS TAB CONTENT */}
        {activeTab === 'analytics' && (
          <div className="space-y-8 animate-fadeIn text-left">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Platform Gross Revenue', val: '₹4,52,990', change: '+18.2% vs prev week', color: 'text-purple-400' },
                { label: 'Active User Nodes', val: users.length.toString(), change: '+4 online in last hour', color: 'text-pink-400' },
                { label: 'Average Deal Rating', val: '4.78 / 5', change: 'Based on verified reviews', color: 'text-teal-400' },
                { label: 'Coupons Redeemed', val: '224 uses', change: 'AI-CORE-15 trending', color: 'text-yellow-400' }
              ].map((c, i) => (
                <div key={i} className={`p-6 rounded-3xl border ${
                  theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-sm'
                }`}>
                  <div className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider mb-2">{c.label}</div>
                  <div className={`text-3xl font-black ${theme.isDark ? 'text-white' : 'text-slate-900'} mb-1`}>{c.val}</div>
                  <div className="text-[9px] text-emerald-400 font-bold uppercase">{c.change}</div>
                </div>
              ))}
            </div>

            <div className={`p-6 rounded-3xl border ${
              theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-md'
            }`}>
              <div className="flex items-center justify-between mb-8">
                <h3 className={`text-base font-black ${theme.isDark ? 'text-white' : 'text-slate-900'} uppercase tracking-tight`}>Hourly Platform Velocity</h3>
                <span className="text-[9px] bg-purple-500/10 border border-purple-500/25 text-purple-400 px-2 py-0.5 rounded font-bold uppercase">Real-Time</span>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analyticsData}>
                    <defs>
                      <linearGradient id="purpleGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme.isDark ? "#121216" : "#f1f5f9"} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#64748b', fontWeight: 'bold' }} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ backgroundColor: theme.isDark ? '#0A0A0B' : '#ffffff', borderRadius: '14px', border: theme.isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid #e2e8f0' }} />
                    <Area type="monotone" dataKey="revenue" stroke="#a855f7" strokeWidth={3} fillOpacity={1} fill="url(#purpleGlow)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS MANAGEMENT TAB */}
        {activeTab === 'products' && (
          <div className="animate-fadeIn space-y-4">
            <div className={`border overflow-hidden rounded-3xl ${theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200'}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className={`border-b ${theme.isDark ? 'border-white/5 bg-white/[0.01]' : 'border-slate-200 bg-slate-50/50'}`}>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest pl-6">Catalog Product</th>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Brand</th>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Category</th>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Pricing</th>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Stock Units</th>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right pr-6">Action Hub</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${theme.isDark ? 'divide-white/[0.03]' : 'divide-slate-200'}`}>
                    {products.map(p => (
                      <tr key={p.id} className={`hover:bg-slate-400/[0.015] transition-colors`}>
                        <td className="p-4 pl-6">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-slate-900 border border-white/10 p-1 flex items-center justify-center overflow-hidden shrink-0">
                              <img src={p.images[0]} alt={p.name} className="max-h-full max-w-full object-contain" />
                            </div>
                            <div>
                              <div className={`text-xs font-black ${theme.isDark ? 'text-white' : 'text-slate-800'}`}>{p.name}</div>
                              <div className="text-[10px] text-slate-500 font-mono mt-0.5">{p.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className={`p-4 text-xs font-bold ${theme.isDark ? 'text-slate-300' : 'text-slate-700'}`}>{p.brand}</td>
                        <td className="p-4">
                          <span className="text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/15">
                            {p.category}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className={`text-xs font-black ${theme.isDark ? 'text-white' : 'text-slate-900'}`}>{formatCurrency(p.price)}</div>
                          <div className="text-[10px] text-slate-500 line-through font-bold">{formatCurrency(p.originalPrice)}</div>
                        </td>
                        <td className="p-4">
                          <span className={`text-xs font-mono font-black ${p.stock <= 8 ? 'text-amber-500' : theme.isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                            {p.stock} units
                          </span>
                        </td>
                        <td className="p-4 text-right pr-6">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleOpenProductModal(p)}
                              className={`p-2 border rounded-lg transition-all ${
                                theme.isDark ? 'bg-white/5 border-white/10 text-slate-400 hover:text-white' : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-900'
                              }`}
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-2 border border-red-500/20 bg-red-500/5 text-red-500 rounded-lg hover:bg-red-500/10 transition-all"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* USERS MANAGEMENT TAB */}
        {activeTab === 'users' && (
          <div className="animate-fadeIn">
            <div className={`border overflow-hidden rounded-3xl ${theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200'}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className={`border-b ${theme.isDark ? 'border-white/5 bg-white/[0.01]' : 'border-slate-200 bg-slate-50/50'}`}>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest pl-10">User Node Name</th>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Email Identifier</th>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Assigned Role</th>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Index Status</th>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right pr-10">Role Actions</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${theme.isDark ? 'divide-white/[0.03]' : 'divide-slate-200'}`}>
                    {users.map((u: any) => (
                      <tr key={u.id} className="hover:bg-slate-400/[0.015] transition-colors">
                        <td className="p-4 pl-10">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center font-black text-xs border border-purple-500/20">
                              {u.name[0]}
                            </div>
                            <span className={`text-xs font-black ${theme.isDark ? 'text-white' : 'text-slate-800'}`}>{u.name}</span>
                          </div>
                        </td>
                        <td className="p-4 text-xs font-mono font-bold text-slate-500">{u.email}</td>
                        <td className="p-4">
                          <span className={`text-[9px] font-black tracking-widest px-2 py-0.5 rounded-full uppercase ${
                            u.role === 'admin' 
                              ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' 
                              : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full ${
                            u.status === 'Active' 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                              : 'bg-red-500/10 text-red-500 border border-red-500/20'
                          }`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="p-4 text-right pr-10 space-x-2">
                          <button
                            onClick={() => handleToggleUserRole(u.id)}
                            className="bg-white/5 border border-white/10 hover:bg-white/10 text-[10px] font-black py-1 px-2.5 rounded-lg text-slate-300 uppercase tracking-wider"
                          >
                            TOGGLE ROLE
                          </button>
                          <button
                            onClick={() => handleToggleUserStatus(u.id)}
                            className="bg-red-500/5 border border-red-500/10 hover:bg-red-500/10 text-[10px] font-black py-1 px-2.5 rounded-lg text-red-400 uppercase tracking-wider"
                          >
                            {u.status === 'Active' ? 'SUSPEND' : 'RESTORE'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* DEALS AND COUPONS TAB */}
        {activeTab === 'deals' && (
          <div className="animate-fadeIn space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              {coupons.map((c: any) => (
                <div key={c.code} className={`p-6 rounded-3xl border relative overflow-hidden ${
                  theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-sm'
                } text-left`}>
                  <div className="absolute top-0 right-0 w-12 h-12 bg-purple-500/10 rounded-bl-3xl flex items-center justify-center text-purple-400 font-black">
                     %
                  </div>
                  <div className="text-[9px] font-black tracking-widest text-purple-400 uppercase mb-1">PROMO CODE NODE</div>
                  <h4 className={`text-xl font-black ${theme.isDark ? 'text-white' : 'text-slate-900'} font-mono mb-2`}>{c.code}</h4>
                  <p className="text-xs text-slate-400 font-bold mb-4">{c.description}</p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                    <div>
                      <div className="text-[9px] text-slate-500 uppercase font-extrabold mb-0.5">DISCOUNT</div>
                      <div className={`text-sm font-black ${theme.isDark ? 'text-white' : 'text-slate-900'}`}>{c.type === 'Percentage' ? `${c.discount}% OFF` : `Flat ₹${c.discount} OFF`}</div>
                    </div>
                    
                    <button
                      onClick={() => handleDeleteCoupon(c.code)}
                      className="p-1 px-2 rounded-lg bg-red-500/5 text-red-500 border border-red-500/20 hover:bg-red-500/10 text-[10px] font-bold uppercase transition-all"
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORIES MANAGEMENT TAB */}
        {activeTab === 'categories' && (
          <div className="animate-fadeIn">
            <div className={`border overflow-hidden rounded-3xl ${theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200'}`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className={`border-b ${theme.isDark ? 'border-white/5 bg-white/[0.01]' : 'border-slate-200 bg-slate-50/50'}`}>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest pl-10">Category Identifier</th>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Icon Glyph</th>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Mapped Products Count</th>
                      <th className="p-4 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right pr-10">System Status</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${theme.isDark ? 'divide-white/[0.03]' : 'divide-slate-200'}`}>
                    {categories.map((c: any) => (
                      <tr key={c.id} className="hover:bg-slate-400/[0.015] transition-colors">
                        <td className="p-4 pl-10 text-xs font-black text-white">
                          <span className={theme.isDark ? 'text-white' : 'text-slate-800'}>{c.name}</span>
                        </td>
                        <td className="p-4 text-xs font-mono text-purple-400 font-extrabold">{c.icon || 'Sparkles'}</td>
                        <td className={`p-4 text-xs font-bold ${theme.isDark ? 'text-slate-300' : 'text-slate-700'}`}>{c.count || 5} active items</td>
                        <td className="p-4 text-right pr-10">
                          <span className="text-[9px] font-black tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 uppercase">
                            ACTIVE INDEX
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* REVIEWS MANAGEMENT TAB */}
        {activeTab === 'reviews' && (
          <div className="animate-fadeIn space-y-4 text-left">
            {reviews.map((r: any) => (
              <div key={r.id} className={`p-6 rounded-3xl border ${
                theme.isDark ? 'bg-[#07070a]/90 border-white/5' : 'bg-white border-slate-200 shadow-sm'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-black ${theme.isDark ? 'text-white' : 'text-slate-800'}`}>{r.userName}</span>
                      <span className="text-[10px] text-slate-500 font-bold uppercase py-0.5 px-1.5 rounded bg-white/5">{r.date}</span>
                    </div>
                    <span className="text-[10px] text-purple-400 font-extrabold tracking-tight block mt-1 uppercase">Target: {r.productName}</span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className={`text-[9px] font-black tracking-widest px-2.5 py-0.5 rounded border uppercase ${
                      r.sentiment === 'Positive' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : r.sentiment === 'Negative'
                        ? 'bg-red-500/10 text-red-500 border-red-500/20'
                        : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                    }`}>
                      {r.sentiment} SENTIMENT
                    </span>
                  </div>
                </div>

                <p className={`text-xs ${theme.isDark ? 'text-slate-300' : 'text-slate-700'} leading-relaxed font-bold`}>"{r.comment}"</p>
              </div>
            ))}
          </div>
        )}

      </main>

      {/* NEW/EDIT PRODUCT MODAL */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn text-left">
          <div className={`w-full max-w-2xl rounded-[32px] border ${
            theme.isDark ? 'bg-[#0b0b0e] border-white/10' : 'bg-white border-slate-200 shadow-2xl'
          } p-8 relative overflow-y-auto max-h-[90vh]`}>
            <button 
              onClick={() => setShowProductModal(false)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white border border-white/5 transition-all cursor-pointer"
            >
              <X size={16} />
            </button>

            <h3 className={`text-xl font-black ${theme.isDark ? 'text-white' : 'text-slate-900'} uppercase tracking-tight mb-6`}>
              {editingProduct ? 'Update Product Index' : 'Register New Product'}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black text-slate-500">Product Name</label>
                  <input 
                    type="text" 
                    value={formName} 
                    onChange={e => setFormName(e.target.value)}
                    required
                    className={`w-full px-4 py-3 rounded-xl text-xs font-semibold ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border focus:outline-none focus:ring-1 focus:ring-purple-500`}
                    placeholder="e.g. iPhone 15 Pro Max"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black text-slate-500">Manufacturer Brand</label>
                  <select 
                    value={formBrand} 
                    onChange={e => setFormBrand(e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl text-xs font-semibold ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border focus:outline-none`}
                  >
                    {POPULAR_BRANDS.map(b => (
                      <option key={b.name} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black text-slate-500">Platform Category</label>
                  <select 
                    value={formCategory} 
                    onChange={e => setFormCategory(e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl text-xs font-semibold ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border focus:outline-none`}
                  >
                    {CATEGORIES.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black text-slate-500">Stock Threshold</label>
                  <input 
                    type="number" 
                    value={formStock} 
                    onChange={e => setFormStock(Number(e.target.value))}
                    required
                    className={`w-full px-4 py-3 rounded-xl text-xs font-semibold ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border focus:outline-none`}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black text-slate-500">Discounted Client Price (INR)</label>
                  <input 
                    type="number" 
                    value={formPrice} 
                    onChange={e => setFormPrice(Number(e.target.value))}
                    required
                    className={`w-full px-4 py-3 rounded-xl text-xs font-semibold ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border focus:outline-none`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black text-slate-500">MSRP / Original Price</label>
                  <input 
                    type="number" 
                    value={formOriginalPrice} 
                    onChange={e => setFormOriginalPrice(Number(e.target.value))}
                    required
                    className={`w-full px-4 py-3 rounded-xl text-xs font-semibold ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border focus:outline-none`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-black text-slate-500">Product Image URL</label>
                <input 
                  type="text" 
                  value={formImage} 
                  onChange={e => setFormImage(e.target.value)}
                  required
                  className={`w-full px-4 py-3 rounded-xl text-xs font-semibold ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border focus:outline-none`}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-black text-slate-500">Marketing Description</label>
                <textarea 
                  rows={3}
                  value={formDesc} 
                  onChange={e => setFormDesc(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl text-xs font-semibold ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border focus:outline-none`}
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-500 cursor-pointer text-white font-black text-xs py-3 rounded-xl uppercase tracking-wider transition-all mt-4"
              >
                SAVE IN MEMORY INDEX
              </button>
            </form>
          </div>
        </div>
      )}

      {/* NEW COUPON MODAL */}
      {showCouponModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn text-left">
          <div className={`w-full max-w-md rounded-[32px] border ${
            theme.isDark ? 'bg-[#0b0b0e] border-white/10' : 'bg-white border-slate-200 shadow-2xl'
          } p-8 relative`}>
            <button 
              onClick={() => setShowCouponModal(false)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white border border-white/5 transition-all cursor-pointer"
            >
              <X size={16} />
            </button>

            <h3 className={`text-xl font-black ${theme.isDark ? 'text-white' : 'text-slate-900'} uppercase tracking-tight mb-6`}>
              Generate Coupon Promo
            </h3>

            <form onSubmit={handleAddCoupon} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-black text-slate-500">Coupon Promo Code</label>
                <input 
                  type="text" 
                  value={cupCode} 
                  onChange={e => setCupCode(e.target.value)}
                  required
                  placeholder="e.g. MEGA-DEAL-30"
                  className={`w-full px-4 py-3 rounded-xl text-xs font-semibold ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border focus:outline-none`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black text-slate-500">Discount Value</label>
                  <input 
                    type="number" 
                    value={cupDisc} 
                    onChange={e => setCupDisc(Number(e.target.value))}
                    required
                    className={`w-full px-4 py-3 rounded-xl text-xs font-semibold ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border focus:outline-none`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-black text-slate-500">Discount Class</label>
                  <select 
                    value={cupType} 
                    onChange={e => setCupType(e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl text-xs font-semibold ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border focus:outline-none`}
                  >
                    <option value="Percentage">Percentage (%)</option>
                    <option value="Fixed INR">Fixed INR (₹)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-black text-slate-500">Deal Description</label>
                <input 
                  type="text" 
                  value={cupDesc} 
                  onChange={e => setCupDesc(e.target.value)}
                  placeholder="e.g. Save ₹2000 on audio goods"
                  className={`w-full px-4 py-3 rounded-xl text-xs font-semibold ${theme.isDark ? 'bg-slate-900 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'} border focus:outline-none`}
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-500 cursor-pointer text-white font-black text-xs py-3 rounded-xl uppercase tracking-wider transition-all mt-4"
              >
                DEPLOY PROMO SIGNAL
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
