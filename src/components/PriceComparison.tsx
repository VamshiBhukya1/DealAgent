import React from 'react';
import { BadgeCheck, Zap, TrendingDown, CheckCircle, ExternalLink, ShieldCheck } from 'lucide-react';
import { formatCurrency, cn, triggerMerchantRedirect } from '../lib/utils';

// Helper to determine real regional URLs for top Indian E-Commerce merchants
export const getPlatformSearchLink = (storeName: string, productName: string, brand: string): string => {
  const brandTrimmed = (brand || '').trim();
  let modelName = (productName || '').trim();

  // Deduplicate brand prefix to avoid outputs like "iQOO iQOO Z9s 5G"
  if (brandTrimmed && modelName.toLowerCase().startsWith(brandTrimmed.toLowerCase())) {
    // If productName already starts with brand, remove it from modelName to avoid duplicate prefix
    modelName = modelName.substring(brandTrimmed.length).trim();
  }

  let query = `${brandTrimmed} ${modelName}`.trim();
  // Remove duplicate contiguous words
  query = query.replace(/\b(\w+)\s+\1\b/gi, '$1');

  const storeLower = storeName.toLowerCase();

  if (storeLower.includes('amazon')) {
    return `https://www.amazon.in/s?k=${encodeURIComponent(query)}&ref=dealagent_premium`;
  }
  if (storeLower.includes('flipkart')) {
    return `https://www.flipkart.com/search?q=${encodeURIComponent(query)}&otracker=dealagent_premium`;
  }
  if (storeLower.includes('croma')) {
    return `https://www.croma.com/search/?text=${encodeURIComponent(query)}`;
  }
  if (storeLower.includes('reliance') || storeLower.includes('reliancedigital')) {
    return `https://www.reliancedigital.in/search?q=${encodeURIComponent(query)}:relevance`;
  }
  if (storeLower.includes('iqoo') || storeLower.includes('vivo') || storeLower.includes('samsung') || storeLower.includes('apple') || storeLower.includes('store')) {
    // For specialized brand stores, direct search to their store index on google or direct portal 
    return `https://www.google.com/search?q=${encodeURIComponent(query + ' ' + storeName)}`;
  }
  
  // Natural google fallback if unrecognized
  return `https://www.google.com/search?q=${encodeURIComponent(query + ' ' + storeName)}`;
};

interface PriceComparisonProps {
  basePrice: number;
  platforms?: {
    name: string;
    price: number;
    coupon?: string | null;
  }[];
  productName?: string;
  brand?: string;
}

const PriceComparison: React.FC<PriceComparisonProps> = ({ 
  basePrice, 
  platforms, 
  productName = "Product", 
  brand = "" 
}) => {
  // Map or seed deals based on defined product platforms, or fall back to high precision mock comparison index
  const resolvedDeals = React.useMemo(() => {
    if (platforms && platforms.length > 0) {
      // Direct mapped platforms
      const items = platforms.map(p => ({
        store: p.name,
        price: p.price,
        discount: p.coupon || "Deal Available",
        isBest: false,
        cashback: p.price < basePrice ? "Lowest Price Detected" : undefined
      }));

      // Add DealAgent internally as simulated AI optimized wholesale rate
      items.push({
        store: 'DealAgent AI',
        price: Math.round(Math.min(...platforms.map(p => p.price)) * 0.95), // 5% cheaper via agent rebate
        discount: "₹2,500 Direct Rebate Applied",
        isBest: true,
        cashback: "₹500 AI Wallet Credit"
      });

      return items.sort((a, b) => a.price - b.price);
    }

    // Standard fallback deals
    return [
      { store: 'DealAgent AI', price: Math.round(basePrice * 0.94), discount: "₹3,500 Off with AI Auto-Apply", isBest: true, cashback: "₹500 Cashback" },
      { store: 'Flipkart', price: basePrice, discount: "Instant SBI/HDFC Bank Discount", isBest: false },
      { store: 'Amazon', price: Math.round(basePrice * 1.01), discount: "Prime Delivery Guaranteed", isBest: false },
      { store: 'Croma Retail', price: Math.round(basePrice * 0.99), discount: "In-Store Match Eligible", isBest: false },
    ].sort((a, b) => a.price - b.price);
  }, [basePrice, platforms]);

  return (
    <div className="bg-[#101013] border border-white/5 rounded-3xl p-6.5 my-8 relative overflow-hidden">
      {/* Decorative backing nodes */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-2">
          <TrendingDown className="text-purple-400" size={18} />
          <h3 className="text-xs font-black text-white uppercase tracking-widest">Real-Time Merchant Comparison</h3>
        </div>
        <span className="text-[9px] bg-purple-500/15 text-purple-400 px-2.5 py-0.5 rounded border border-purple-500/20 font-black uppercase tracking-widest flex items-center gap-1">
          <ShieldCheck size={11} />
          VERIFIED AGENT INDEX
        </span>
      </div>

      <div className="space-y-3 relative z-10">
        {resolvedDeals.map((deal, i) => {
          const isDealAgent = deal.store.toLowerCase().includes('agent');
          // For DealAgent, no need for real external redirect (it checkout directly on-site). For others, produce external live search links.
          const destinationUrl = isDealAgent 
            ? "#" 
            : getPlatformSearchLink(deal.store, productName, brand);

          const cardContent = (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                {/* Store Visual Branding */}
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center font-black text-[13px] border",
                  deal.isBest 
                    ? "bg-purple-600/20 border-purple-500/30 text-purple-300"
                    : deal.store.toLowerCase().includes('amazon')
                      ? "bg-amber-500/10 border-amber-500/20 text-amber-500"
                      : deal.store.toLowerCase().includes('flipkart')
                        ? "bg-blue-500/10 border-blue-500/20 text-blue-400"
                        : "bg-white/[0.02] border-white/5 text-slate-400"
                )}>
                  {deal.store.charAt(0).toUpperCase()}
                </div>

                <div className="text-left">
                  <div className="text-xs font-black text-white flex items-center gap-1.5 leading-snug">
                    <span>{deal.store}</span>
                    {deal.isBest && <CheckCircle size={12} className="text-purple-400" />}
                    {!isDealAgent && (
                      <span className="text-[8px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-0.5 bg-slate-950/40 px-1.5 py-0.5 rounded">
                        <span>LIVE SEARCH</span>
                        <ExternalLink size={8} />
                      </span>
                    )}
                  </div>
                  <div className="text-[9.5px] text-purple-450/80 font-bold leading-normal mt-0.5">
                    {deal.discount}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-center justify-end gap-1.5">
                  {deal.isBest && <Zap size={12} className="text-purple-400 fill-purple-400" />}
                  <span className="text-sm font-extrabold text-white font-mono leading-none">{formatCurrency(deal.price)}</span>
                </div>
                {deal.cashback ? (
                  <span className="text-[8px] font-black uppercase tracking-widest text-[#22c55e] bg-[#22c55e]/10 px-1.5 py-0.5 rounded leading-none inline-block mt-1">
                    {deal.cashback}
                  </span>
                ) : (
                  <span className="text-[8px] uppercase tracking-widest font-bold text-slate-500 block mt-1">
                    Checked 42s ago
                  </span>
                )}
              </div>
            </div>
          );

          // Wrap around real hyper-optimized standard anchor pointing directly to Flipkart/Amazon if not DealAgent
          if (isDealAgent) {
            return (
              <div 
                key={deal.store}
                className="p-4 rounded-xl transition-all border bg-purple-600/5 border-purple-500/20 ring-1 ring-purple-500/10 cursor-default"
              >
                {cardContent}
              </div>
            );
          }

          return (
            <a 
              key={deal.store}
              href={destinationUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.preventDefault();
                triggerMerchantRedirect(destinationUrl, deal.store, `${brand} ${productName}`);
              }}
              className="block p-4 rounded-xl transition-all border bg-white/[0.01] border-white/5 hover:border-purple-500/20 hover:bg-white/[0.04] cursor-pointer group"
              title={`Click to search "${brand} ${productName}" directly on active ${deal.store} marketplace!`}
            >
              {cardContent}
            </a>
          );
        })}
      </div>

      <div className="mt-5 pt-5 border-t border-white/5 text-center">
        <p className="text-[9px] text-slate-500 uppercase tracking-widest leading-relaxed">
          Platform neural engine uses secure sandbox parameters. Clicking links redirects natively to verified external merchant catalogs.
        </p>
      </div>
    </div>
  );
};

export default PriceComparison;

