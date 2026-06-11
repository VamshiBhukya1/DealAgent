import React from 'react';
import { Link } from 'react-router-dom';
import { useThemeSettings } from '../context/ThemeSettingsContext';
import { Cpu, Shield, ArrowUpRight, Github, Twitter, Layers } from 'lucide-react';

export const Footer: React.FC = () => {
  const { theme } = useThemeSettings();

  return (
    <footer className={`border-t transition-colors duration-350 py-12 px-6 mt-20 ${
      theme.isDark 
        ? 'bg-[#040406] border-white/5 text-slate-400' 
        : 'bg-slate-50 border-slate-200 text-slate-600'
    }`}>
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 text-left">
        
        {/* Brand section */}
        <div className="space-y-4 md:col-span-1">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-purple-600 rounded-lg flex items-center justify-center text-white">
              <Cpu size={14} className="animate-pulse" />
            </div>
            <span className={`text-sm font-black uppercase tracking-widest ${theme.isDark ? 'text-white' : 'text-slate-900'}`}>
              DEAL<span className="text-purple-400">AGENT</span>
            </span>
          </div>
          <p className="text-xs leading-relaxed max-w-xs">
            Dynamic, multi-index merchant scraping engine powered by neural comparison graphs. Find optimal price thresholds in milliseconds.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noreferrer" 
              className={`p-2 rounded-lg border transition-all ${
                theme.isDark ? 'border-white/5 bg-white/[0.01] hover:text-white hover:border-white/10' : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900 shadow-2xs'
              }`}
            >
              <Github size={14} />
            </a>
            <a 
              href="https://twitter.com" 
              target="_blank" 
              rel="noreferrer" 
              className={`p-2 rounded-lg border transition-all ${
                theme.isDark ? 'border-white/5 bg-white/[0.01] hover:text-white hover:border-white/10' : 'border-slate-200 bg-white text-slate-500 hover:text-slate-900 shadow-2xs'
              }`}
            >
              <Twitter size={14} />
            </a>
          </div>
        </div>

        {/* Categories Link Grid */}
        <div className="space-y-3">
          <h4 className={`text-[10px] font-black uppercase tracking-widest ${theme.isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            Product Domains
          </h4>
          <ul className="space-y-2 text-xs font-bold">
            <li>
              <Link to="/products?category=Mobiles" className="hover:text-purple-400 transition-colors flex items-center justify-between">
                <span>Mobiles</span>
                <ArrowUpRight size={10} className="opacity-0 group-hover:opacity-100" />
              </Link>
            </li>
            <li>
              <Link to="/products?category=Laptops" className="hover:text-purple-400 transition-colors flex items-center justify-between">
                <span>Laptops</span>
              </Link>
            </li>
            <li>
              <Link to="/products?category=Electronics" className="hover:text-purple-400 transition-colors flex items-center justify-between">
                <span>Electronics</span>
              </Link>
            </li>
            <li>
              <Link to="/products?category=Gaming" className="hover:text-purple-400 transition-colors flex items-center justify-between">
                <span>Gaming Kits</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Capabilities Link Grid */}
        <div className="space-y-3">
          <h4 className={`text-[10px] font-black uppercase tracking-widest ${theme.isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            Comparisons
          </h4>
          <ul className="space-y-2 text-xs font-bold">
            <li>
              <Link to="/compare" className="hover:text-purple-400 transition-colors">
                Side-by-Side Matrix
              </Link>
            </li>
            <li>
              <Link to="/products" className="hover:text-purple-400 transition-colors">
                Market Index
              </Link>
            </li>
          </ul>
        </div>

        {/* Subscribe / Core specs section */}
        <div className="space-y-4">
          <h4 className={`text-[10px] font-black uppercase tracking-widest ${theme.isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            Neural Updates
          </h4>
          <p className="text-xs leading-relaxed">
            Register to receive priority notifications on price drops, custom product evaluations, and active merchant coupons.
          </p>
          <div className="flex gap-2">
            <input 
              type="email" 
              placeholder="e.g. agent@domain.com"
              className={`px-3 py-2 text-xs font-bold rounded-xl border focus:outline-none focus:ring-1 focus:ring-purple-500/80 w-full ${
                theme.isDark ? 'bg-slate-950 border-white/5 text-white' : 'bg-white border-slate-200 text-slate-800'
              }`}
            />
            <button 
              onClick={() => alert("Index registered successfully!")}
              className="bg-purple-600 hover:bg-purple-500 text-white font-black uppercase text-[10px] tracking-widest px-4 py-2 rounded-xl transition-all cursor-pointer shrink-0"
            >
              SUBSCRIBE
            </button>
          </div>
        </div>

      </div>

      <div className={`max-w-7xl mx-auto border-t mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] uppercase font-bold tracking-wider ${
        theme.isDark ? 'border-white/5 text-slate-650' : 'border-slate-200 text-slate-400'
      }`}>
        <p>© {new Date().getFullYear()} DealAgent Commerce Platforms. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <span className="hover:text-slate-400 cursor-pointer">Security Protocol Specs</span>
          <span>•</span>
          <span className="hover:text-slate-400 cursor-pointer">Merchant API Node</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
