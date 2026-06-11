import React from 'react';
import { Tag, Sparkles, Gift, CreditCard } from 'lucide-react';

interface OfferSectionProps {
  offers: string[];
}

const OfferSection: React.FC<OfferSectionProps> = ({ offers }) => {
  if (!offers || offers.length === 0) return null;

  return (
    <div className="bg-[#141417] border border-white/10 rounded-2xl p-6 my-8">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="text-cyan-400" size={20} />
        <h3 className="text-sm font-bold text-white uppercase tracking-widest">Active Offers & Coupons</h3>
      </div>

      <div className="space-y-3">
        {offers.map((offer, i) => (
          <div 
            key={i}
            className="flex items-center gap-4 p-4 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-colors group"
          >
            <div className="w-10 h-10 bg-cyan-500/10 rounded-lg flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
              {offer.toLowerCase().includes('bank') ? <CreditCard size={20} /> : 
               offer.toLowerCase().includes('gift') ? <Gift size={20} /> : <Tag size={20} />}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-200 leading-tight">{offer}</p>
              <span className="text-[10px] text-cyan-400 font-bold uppercase mt-1 block tracking-wider">Verified Deal Agent</span>
            </div>
            <button className="px-3 py-1 bg-cyan-500 text-black text-[10px] font-black rounded uppercase hover:bg-cyan-400 transition-colors">
              Apply
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OfferSection;
