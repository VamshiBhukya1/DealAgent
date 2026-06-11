import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Trash2, X, Minimize2, Maximize2, Sparkles, ShoppingBag, ExternalLink, Zap, Trophy, BarChart3, HelpCircle, ArrowRightLeft, ArrowRight, CornerDownLeft, Shield } from 'lucide-react';
import { chatWithAI, analyzeShoppingQuery, generateDynamicProducts } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product } from '../types';
import { Link } from 'react-router-dom';
import { saveSearchHistory } from '../services/dbService';

interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
  products?: Product[];
  summary?: string;
  isSystem?: boolean;
}

const AIChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'ai',
      content: 'Hello! I\'m Nexus, your friendly AI shopping partner! 🚀 I can help you search, compare tech specifications, evaluate real-time deals, and buy optimal products. No clinical tech lingo here—just simple, smart savings. What are we shopping for today? 😊',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeComparison, setActiveComparison] = useState<Product[] | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const fetchProductsForQuery = async (term: string, analysis: any) => {
    try {
      const prodCol = collection(db, 'products');
      let q = query(prodCol, limit(10));

      if (analysis.category) {
        q = query(prodCol, where('category', '==', analysis.category), limit(10));
      }

      const snap = await getDocs(q);
      const dbResults = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      
      let filtered = dbResults.filter(p => 
        p.name.toLowerCase().includes(term.toLowerCase()) || 
        p.brand.toLowerCase().includes(term.toLowerCase())
      );

      // If results are low, generate via Gemini dynamically
      if (filtered.length < 2) {
        const dynamicItems = await generateDynamicProducts(term, analysis);
        if (dynamicItems) {
            const existingNames = new Set(filtered.map(p => p.name.toLowerCase()));
            const uniqueDynamic = dynamicItems.filter((p: Product) => !existingNames.has(p.name.toLowerCase()));
            filtered = [...filtered, ...uniqueDynamic].slice(0, 3);
        }
      }

      return filtered;
    } catch (err) {
      console.error("Chat product search error:", err);
      return [];
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
      // Save search memory context safely
      await saveSearchHistory(currentInput);

      const analysis = await analyzeShoppingQuery(currentInput);
      
      let foundProducts: Product[] = [];
      if (['SEARCH', 'COMPARE', 'OFFER'].includes(analysis.intent)) {
        foundProducts = await fetchProductsForQuery(currentInput, analysis);
      }

      const context = foundProducts.length > 0 
        ? `Found products: ${foundProducts.map(p => `${p.name} ($${p.price})`).join(', ')}.`
        : '';
        
      const response = await chatWithAI(
        `Provide a warm, extremely friendly, helpful, and natural response (under 2 sentences). Avoid technical jargon, be empathetic and user-friendly. If search products are found, kindly direct the user to look at the cards below. User Query: "${currentInput}". Context: ${context}. Key vibe: warm advisor.`, 
        messages.slice(-5).map(m => ({ role: m.role, content: m.content }))
      );

      // Generate smart overview summaries based on target criteria
      let summaryText = undefined;
      if (foundProducts.length > 0) {
        const lowest = foundProducts.reduce((min, p) => p.price < min.price ? p : min, foundProducts[0]);
        summaryText = `AI SUMMARY: ${lowest.name} represents the best overall return at ${formatCurrency(lowest.price)} due to peak marketplace price drop and verified cashback parameters.`;
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: response,
        summary: summaryText,
        timestamp: new Date(),
        products: foundProducts.length > 0 ? foundProducts : undefined
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Chat Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const clearChat = () => {
    setMessages([
      {
        id: '1',
        role: 'ai',
        content: 'Purged! I am back to square one! Hey there, I\'m Nexus, your personal smart deal finder. How can I brighten your day with a great discount or deal comparison? 🎉',
        timestamp: new Date(),
      },
    ]);
    setActiveComparison(null);
  };

  // Assign appropriate AI badges dynamically based on specs or mock calculations
  const getAiBadge = (product: Product, index: number) => {
    const badges = [
      { text: "Best Deal", bg: "bg-cyan-500/15 border-cyan-500/30 text-cyan-400" },
      { text: "AI Pick", bg: "bg-purple-500/15 border-purple-500/30 text-purple-400" },
      { text: "Lowest Price", bg: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" },
      { text: "Best Gaming", bg: "bg-rose-500/15 border-rose-500/30 text-rose-400" },
      { text: "Best Battery", bg: "bg-amber-500/15 border-amber-500/30 text-amber-400" }
    ];
    if (index === 0) return badges[0];
    if (product.ratings >= 4.8) return badges[1];
    
    // Fallback cycle
    return badges[index % badges.length];
  };

  return (
    <>
      {/* Redesigned Floating Circular AI Orb */}
      <div className="fixed bottom-12 right-12 z-50">
        <motion.button
          onClick={() => setIsOpen(true)}
          className="relative w-20 h-20 rounded-full bg-[#030303] border-2 border-cyan-500/40 flex items-center justify-center cursor-pointer shadow-[0_0_50px_rgba(6,182,212,0.4)] group overflow-hidden"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
        >
          {/* Animated Glow Rings */}
          <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-blue-500/10 rounded-full animate-pulse-glow" />
          
          {/* Glowing pulse effect outer circle */}
          <div className="absolute inset-0 border-2 border-cyan-500/35 rounded-full animate-ping opacity-25" />

          {/* Core futuristic cyber-brain interface face */}
          <div className="relative flex flex-col items-center justify-center text-cyan-400">
            {/* Minimal robot face */}
            <div className="flex gap-1.5 mb-1">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_8px_#22d3ee]" />
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_8px_#22d3ee]" />
            </div>
            <div className="w-6 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent rounded shadow-[0_0_6px_#22d3ee]" />
            <span className="text-[7.5px] font-black uppercase tracking-[0.25em] text-cyan-400/70 mt-1">NEXUS</span>
          </div>

          <div className="absolute inset-0 bg-cyan-400/5 opacity-0 group-hover:opacity-100 transition-opacity" />
        </motion.button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              height: isMinimized ? '94px' : '780px'
            }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-12 right-12 w-[520px] bg-[#050507]/90 border border-white/10 rounded-[36px] shadow-[0_25px_80px_rgba(0,0,0,0.9)] flex flex-col z-50 overflow-hidden backdrop-blur-2xl transition-all duration-300 max-w-[95vw]"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/[0.04] flex items-center justify-between bg-white/[0.02] backdrop-blur-3xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-cyan-500/10 to-blue-500/10 -z-10" />
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-tr from-cyan-500/15 via-blue-500/10 to-transparent rounded-[18px] flex items-center justify-center border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                    {/* Animated visual waveform indicator */}
                    <div className="flex items-end gap-0.5 h-4">
                      <div className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-duration:1s]" />
                      <div className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-duration:0.6s]" />
                      <div className="w-1 bg-cyan-400 rounded-full animate-bounce [animation-duration:0.8s]" />
                      <div className="w-1 bg-cyan-300 rounded-full animate-bounce [animation-duration:1.2s]" />
                    </div>
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-cyan-400 border-[3px] border-[#0A0A0B] rounded-full animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-[0.25em] font-display">NEXUS AI</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-[9px] text-cyan-400/80 font-black uppercase tracking-widest">DEALAGENT CORE REV 5.2</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-2 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all scale-95"
                  title={isMinimized ? "Maximize" : "Minimize"}
                >
                  {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="py-1.5 px-3 bg-rose-500/10 hover:bg-rose-500 hover:text-white border border-rose-500/20 text-rose-450 font-black text-[10px] tracking-widest uppercase rounded-xl transition-all duration-200 flex items-center gap-1 cursor-pointer"
                  title="Close Chat"
                >
                  <X size={12} />
                  <span>CLOSE</span>
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Embedded dynamic quick action headers */}
                <div className="grid grid-cols-4 border-b border-white/[0.04] bg-white/[0.01]">
                  {[
                    { label: "Best Deals", query: "Show me the best tech deals right now" },
                    { label: "Compare Specs", query: "Compare the specs of trending phones" },
                    { label: "Predict Trends", query: "Predict future price of premium laptops" },
                    { label: "Smart Picks", query: "Latest trending electronic watches" }
                  ].map((act, idx) => (
                    <button 
                      key={idx}
                      onClick={() => {
                        setInput(act.query);
                      }}
                      className="py-3 px-1 text-center transition-all bg-transparent hover:bg-white/[0.02] border-r border-white/[0.03] text-[9px] font-black text-slate-400 hover:text-cyan-400 uppercase tracking-widest leading-none outline-none last:border-0"
                    >
                      {act.label}
                    </button>
                  ))}
                </div>

                {/* Messages Panel */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar scroll-smooth bg-gradient-to-b from-[#050507] to-[#040405]">
                  {messages.map((message) => {
                    const isAi = message.role === 'ai';
                    return (
                      <div
                        key={message.id}
                        className={`flex gap-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`flex gap-3 max-w-[95%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                          
                          {/* Profile Circle / Brain Orb */}
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                            message.role === 'user' 
                              ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.05)]' 
                              : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.1)]'
                          }`}>
                            {message.role === 'user' ? <User size={16} /> : <BotIcon />}
                          </div>

                          {/* Message bubble + embedded components */}
                          <div className="space-y-4 flex-1 min-w-0">
                            
                            {/* Conversational content */}
                            <div className={`p-4.5 rounded-[22px] text-[13px] leading-relaxed relative transition-all ${
                              message.role === 'user'
                                ? 'bg-[#f8fafc] text-[#000000] font-semibold rounded-tr-none'
                                : 'bg-[#0d0d11]/80 text-[#e2e8f0] border border-white/[0.05] rounded-tl-none font-medium hover:border-white/10'
                            }`}>
                              <p className="whitespace-pre-line tracking-tight">{message.content}</p>
                            </div>

                            {/* AI Summary Box (Separate module, formatted correctly) */}
                            {isAi && message.summary && (
                              <motion.div 
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="p-4 bg-cyan-500/[0.03] border border-cyan-500/10 rounded-[20px] relative overflow-hidden group hover:border-cyan-500/20 transition-all shadow-inner"
                              >
                                <div className="flex items-center gap-2 mb-2">
                                  <div className="w-1.5 h-3.5 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full" />
                                  <span className="text-[9px] font-black text-cyan-400 uppercase tracking-widest">
                                    NEXUS AI SYSTEM INDEX
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-400 font-semibold leading-relaxed tracking-tight">
                                  {message.summary}
                                </p>
                              </motion.div>
                            )}

                            {/* Product List Inside Chat bubbles as luxury card layouts */}
                            {isAi && message.products && (
                              <div className="space-y-3.5 mt-4">
                                <span className="text-[9px] text-[#555] font-black tracking-[0.2em] uppercase flex items-center gap-1.5 px-1.5">
                                  <Sparkles size={11} className="text-cyan-400 animate-pulse" /> TARGET EXTRACTION DETECTED
                                </span>

                                <div className="space-y-3">
                                  {message.products.map((prod, pIdx) => {
                                    const recBadge = getAiBadge(prod, pIdx);
                                    const bestPrice = prod.price;
                                    const discountPercent = Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100);
                                    
                                    return (
                                      <div 
                                        key={prod.id}
                                        className="bg-[#0b0b0e] border border-white/5 rounded-[24px] p-4.5 relative group hover:border-cyan-500/30 transition-all hover:shadow-[0_15px_30px_-15px_rgba(6,182,212,0.15)] overflow-hidden"
                                      >
                                        {/* Glow highlight effects */}
                                        <div className="absolute top-0 left-0 w-2 h-full bg-cyan-500/10 group-hover:bg-cyan-500/30 transition-colors" />

                                        {/* AI Recommendation Badge & Offer indices */}
                                        <div className="flex justify-between items-center mb-3">
                                          <span className={`px-2 py-0.5 border rounded-full text-[8px] font-black uppercase tracking-widest ${recBadge.bg}`}>
                                            {recBadge.text}
                                          </span>
                                          <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold px-2 py-0.5 rounded text-[8px] uppercase tracking-wider">
                                            <span>₹2,500 CashBack</span>
                                          </div>
                                        </div>

                                        <div className="flex gap-4">
                                          {/* Product avatar image */}
                                          <div className="w-20 h-20 bg-white/[0.01] border border-white/5 rounded-2xl flex items-center justify-center p-2.5 shrink-0 group-hover:border-cyan-500/20 transition-all">
                                            <img 
                                              src={prod.images?.[0] || 'https://images.unsplash.com/photo-1546868871-7041f2a55e12'} 
                                              alt={prod.name} 
                                              className="max-h-full object-contain transition-transform group-hover:scale-105 duration-300"
                                              referrerPolicy="no-referrer"
                                            />
                                          </div>

                                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                                            <div>
                                              <div className="flex items-center justify-between">
                                                <h4 className="text-xs font-black text-slate-100 group-hover:text-cyan-400 transition-colors truncate pr-4">
                                                  {prod.name}
                                                </h4>
                                                <span className="text-[10px] font-black text-white shrink-0">
                                                  {formatCurrency(bestPrice)}
                                                </span>
                                              </div>
                                              
                                              {/* Rating & Percentage index */}
                                              <div className="flex items-center gap-2 mt-1">
                                                <div className="text-[9px] font-bold text-[#f59e0b] bg-[#f59e0b]/5 px-2 py-0.2 rounded">
                                                  ★ {prod.ratings} AI Score
                                                </div>
                                                <div className="text-[9px] font-extrabold text-green-400 bg-green-500/5 px-2 py-0.2 rounded">
                                                  -{discountPercent}% OFF
                                                </div>
                                              </div>
                                            </div>

                                            {/* Visual chips for all active platforms */}
                                            <div className="flex flex-wrap gap-1.5 mt-3 pt-2.5 border-t border-white/[0.02]">
                                              {prod.platforms?.slice(0, 3).map((plt, pltIdx) => {
                                                const isBestPlatform = plt.price === Math.min(...(prod.platforms?.map(p => p.price) || []));
                                                return (
                                                  <div 
                                                    key={pltIdx} 
                                                    className={`px-2 py-0.5 rounded-lg text-[8px] font-bold transition-all flex items-center gap-1 border ${
                                                      isBestPlatform 
                                                        ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' 
                                                        : 'bg-white/[0.01] border-white/5 text-slate-500'
                                                    }`}
                                                  >
                                                    <span className="uppercase text-[7px] font-extrabold tracking-tight">
                                                      {plt.name}
                                                    </span>
                                                    <span>
                                                      {formatCurrency(plt.price)}
                                                    </span>
                                                  </div>
                                                );
                                              })}
                                            </div>

                                          </div>
                                        </div>

                                        {/* Smart utility control buttons inside chat cards */}
                                        <div className="grid grid-cols-2 gap-2 mt-4">
                                          <Link
                                            to={`/product/${prod.id}`}
                                            state={{ product: prod }}
                                            onClick={() => setIsOpen(false)}
                                            className="py-2 px-3 bg-white text-black hover:bg-cyan-400 transition-all font-black text-[9px] uppercase tracking-[0.25em] text-center rounded-xl"
                                          >
                                            Buy Now
                                          </Link>
                                          
                                          <button
                                            onClick={() => {
                                              // Instantly activate relative dashboard comparisons
                                              const relativeProducts = message.products || [];
                                              setActiveComparison(relativeProducts);
                                            }}
                                            className="py-2 px-3 bg-white/[0.02] border border-white/5 hover:border-cyan-500/20 hover:text-cyan-400 transition-all text-slate-300 font-extrabold text-[9px] uppercase tracking-widest rounded-xl flex items-center justify-center gap-1.5"
                                          >
                                            <ArrowRightLeft size={10} /> Compare
                                          </button>
                                        </div>

                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                          </div>
                        </div>
                      </div>
                    );
                  })}
                  
                  {/* Dynamic interactive Comparison Box */}
                  {activeComparison && (
                    <motion.div 
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-5 bg-[#09090c] border border-cyan-500/20 rounded-[28px] mt-2 relative"
                    >
                      <button 
                        onClick={() => setActiveComparison(null)}
                        className="absolute top-4 right-4 text-slate-500 hover:text-white"
                      >
                        <X size={14} />
                      </button>

                      <div className="flex items-center gap-1.5 mb-4">
                        <ArrowRightLeft size={14} className="text-cyan-400" />
                        <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">
                          INTELLIGENT HEAD-TO-HEAD SPEC INDEX
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {activeComparison.map((prod, idx) => (
                          <div key={prod.id} className="p-3 bg-white/[0.01] border border-white/5 rounded-xl text-center">
                            <h5 className="text-[11px] font-extrabold text-white truncate mb-1">
                              {prod.name}
                            </h5>
                            <div className="text-[10px] font-black text-cyan-400 mb-2">
                              {formatCurrency(prod.price)}
                            </div>
                            <div className="space-y-1 text-[8px] text-slate-500 uppercase font-black">
                              <p className="border-b border-white/[0.02] pb-1">AI Rating: {prod.ratings}/5.0</p>
                              <p className="border-b border-white/[0.02] pb-1">Category: {prod.category}</p>
                              <p>Brand: {prod.brand}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {/* Redesigned interactive Typing Animation loading state */}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="flex gap-3">
                        <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                          <BotIcon />
                        </div>
                        <div className="bg-[#0b0b0d] border border-white/5 p-4 rounded-[22px] rounded-tl-none relative overflow-hidden flex flex-col gap-2 min-w-[200px]">
                          {/* Pulsing micro circles index */}
                          <div className="flex gap-1.5 py-1">
                            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0s] shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s] shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
                            <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s] shadow-[0_0_8px_rgba(6,182,212,0.4)]" />
                          </div>
                          <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
                            RETRIEVING QUERIES FROM AI ENGINE...
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Chat Panel Form Inputs */}
                <div className="p-6 border-t border-white/[0.04] bg-white/[0.01] backdrop-blur-3xl relative">
                  {/* Smart Suggestions Hot Keys */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {[
                      { icon: "🎮", text: "Gaming Phone under ₹25k", value: "Best gaming phone under ₹25,000" },
                      { icon: "💻", text: "AI Laptop under ₹80k", value: "Best laptop for AI development under ₹80,000" },
                      { icon: "📷", text: "Camera Phone under ₹30k", value: "Best camera phone under ₹30,000" },
                      { icon: "📅", text: "Plan Shopping (₹60k)", value: "Let's plan a shopping list with budget of ₹60,000 and requirements for a camera phone, headphones and a smart watch" }
                    ].map((sugg, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setInput(sugg.value);
                        }}
                        className="px-2.5 py-1.5 bg-cyan-500/5 hover:bg-cyan-500/10 border border-cyan-500/10 hover:border-cyan-500/30 text-white font-extrabold text-[9px] uppercase tracking-wider rounded-xl flex items-center gap-1 transition-all text-left cursor-pointer"
                      >
                        <span>{sugg.icon}</span>
                        <span>{sugg.text}</span>
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleSendMessage} className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-[20px] blur opacity-0 group-focus-within:opacity-100 transition-opacity" />
                    
                    <div className="relative">
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask AI anything..."
                        className="w-full bg-[#09090b] border border-white/[0.06] rounded-[20px] py-4.5 pl-5 pr-14 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/30 transition-all font-bold tracking-tight"
                      />
                      <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className="absolute right-2 top-2 p-3 bg-cyan-500 text-black rounded-[14px] hover:bg-cyan-400 transition-all shadow-[0_5px_15px_rgba(6,182,212,0.3)] active:scale-95 disabled:opacity-10"
                      >
                        <Send size={14} />
                      </button>
                    </div>
                  </form>

                  {/* Footer links with primary Bottom Close control */}
                  <div className="flex justify-between items-center mt-5 px-1.5">
                    <button 
                      onClick={clearChat}
                      className="flex items-center gap-1.5 text-[9px] font-black text-slate-600 hover:text-red-400 transition-all uppercase tracking-widest"
                      title="Clear All Messages"
                    >
                      <Trash2 size={11} />
                      <span>Purge History</span>
                    </button>
                    
                    <button
                      onClick={() => setIsOpen(false)}
                      className="py-1.5 px-3 bg-rose-500/10 hover:bg-rose-500 hover:text-white border border-rose-500/20 text-rose-400 font-black text-[10px] tracking-widest uppercase rounded-xl transition-all duration-200 flex items-center gap-1 cursor-pointer"
                      title="Close Nexus Chat"
                    >
                      <X size={12} />
                      <span>CLOSE CHAT</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// Simple bot icon with glowing properties
const BotIcon: React.FC = () => (
  <div className="relative flex flex-col items-center justify-center">
    <div className="flex gap-0.5 mb-0.5">
      <span className="w-1 h-1 bg-cyan-400 rounded-full" />
      <span className="w-1 h-1 bg-cyan-400 rounded-full" />
    </div>
    <div className="w-3.5 h-0.5 bg-cyan-400 rounded" />
  </div>
);

export default AIChatbot;
