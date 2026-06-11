import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Info, TrendingUp, Zap, ArrowUpRight, Target } from 'lucide-react';
import { Product } from '../types';
import { formatCurrency, triggerMerchantRedirect } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { motion } from 'motion/react';
import { getPlatformSearchLink } from './PriceComparison';
import { trackProductPrice } from '../services/dbService';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group bg-[#141417] rounded-3xl border border-white/5 overflow-hidden hover:border-cyan-500/30 transition-all duration-500 flex flex-col h-full hover:shadow-[0_0_80px_-20px_rgba(6,182,212,0.15)]"
    >
      {/* Image Area */}
      <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center p-8">
        <img 
          src={product.images[0]} 
          alt={product.name}
          className="max-h-full object-contain group-hover:scale-110 transition-transform duration-700 ease-out"
        />
        <div className="absolute top-4 left-4 px-3 py-1 bg-cyan-500 text-[10px] font-black text-black rounded-full uppercase tracking-widest shadow-xl">
           {product.ratings >= 4.8 ? 'Prime Select' : `${product.ratings} AI SCORE`}
        </div>
        {discount > 20 && (
           <div className="absolute top-4 right-4 px-2 py-1 bg-green-500/10 border border-green-500/20 text-[10px] font-black text-green-500 rounded uppercase tracking-widest backdrop-blur-md">
              -{discount}% yield
           </div>
        )}
      </div>

      {/* Content Area */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{product.brand}</span>
          <div className="w-1 h-1 rounded-full bg-slate-700" />
          <span className="text-[10px] font-black text-cyan-400/60 uppercase tracking-[0.2em]">{product.category}</span>
        </div>
        
        <Link 
          to={`/product/${product.id}`} 
          state={{ product }}
          className="hover:text-cyan-400 transition-colors mb-2"
        >
          <h3 className="text-xl font-bold text-white leading-tight tracking-tight">{product.name}</h3>
        </Link>
        <p className="text-slate-500 text-xs mb-6 line-clamp-2 leading-relaxed font-medium">{product.description}</p>

        {/* Platform Index */}
        {product.platforms && product.platforms.length > 0 && (
          <div className="mb-6 space-y-2">
             <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-3 flex items-center justify-between">
               <div className="flex items-center gap-1.5">
                 <Zap size={10} className="text-cyan-500" /> Multi-Platform Index
               </div>
               <span className="text-cyan-400 font-bold">BEST DEAL DETECTED</span>
             </div>
             <div className="flex flex-wrap gap-2">
                {product.platforms.slice(0, 3).map((p, idx) => {
                   const isLowest = p.price === Math.min(...(product.platforms?.map(pl => pl.price) || [Infinity]));
                   const destUrl = getPlatformSearchLink(p.name, product.name, product.brand);
                   return (
                    <a 
                      key={p.name} 
                      href={destUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        e.preventDefault();
                        triggerMerchantRedirect(destUrl, p.name, `${product.brand} ${product.name}`);
                      }}
                      className={`px-2.5 py-1 border rounded text-[9px] font-extrabold flex flex-col transition-all cursor-pointer hover:scale-105 ${
                        isLowest 
                          ? 'bg-cyan-500/10 border-cyan-500/35 text-cyan-400 hover:bg-cyan-500/15' 
                          : 'bg-white/[0.02] border-white/5 text-slate-400 hover:bg-white/[0.04] hover:border-white/10'
                      }`}
                      title={`Search live price for "${product.brand} ${product.name}" on ${p.name}`}
                    >
                       <span className={`${isLowest ? 'text-cyan-400 font-black' : 'text-slate-500'} uppercase text-[7.5px] mb-0.5 flex items-center gap-0.5`}>
                         <span>{p.name}</span>
                         <ArrowUpRight size={7} />
                       </span>
                       <span>{formatCurrency(p.price)}</span>
                    </a>
                   );
                })}
             </div>
          </div>
        )}

        <div className="mt-auto pt-6 border-t border-white/5">
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                const targetVal = prompt(`Enter target alert price for ${product.name} (Current: ${formatCurrency(product.price)}):`, String(Math.round(product.price * 0.9)));
                if (targetVal) {
                  const numVal = Number(targetVal.replace(/[^0-9]/g, ''));
                  if (numVal > 0) {
                    await trackProductPrice(
                      product.id,
                      product.name,
                      product.price,
                      numVal,
                      product.brand,
                      product.category,
                      product.images[0]
                    );
                    alert(`Target tracker set to ${formatCurrency(numVal)} successfully!`);
                  }
                }
              }}
              className="px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/35 text-cyan-400 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all hover:bg-cyan-500/20 flex items-center gap-1 cursor-pointer"
            >
              <Target size={11} /> TRACK PRICE
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] text-slate-600 font-black uppercase tracking-widest mb-1">Live Price</div>
              <div className="text-2xl font-black text-white">{formatCurrency(product.price)}</div>
            </div>
            <button 
              onClick={(e) => {
                e.preventDefault();
                addToCart(product);
              }}
              className="w-12 h-12 bg-white text-black rounded-2xl flex items-center justify-center hover:bg-cyan-400 transition-all active:scale-90 shadow-xl group/btn"
            >
              <ShoppingCart size={20} className="group-hover/btn:scale-110 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;

