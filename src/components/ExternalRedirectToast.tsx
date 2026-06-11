import React, { useState, useEffect } from 'react';
import { ExternalLink, Copy, Check, Info, X, Zap, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface RedirectEventDetail {
  url: string;
  store: string;
  queryName: string;
}

export const ExternalRedirectToast: React.FC = () => {
  const [active, setActive] = useState(false);
  const [data, setData] = useState<RedirectEventDetail | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleRedirect = (event: Event) => {
      const customEvent = event as CustomEvent<RedirectEventDetail>;
      if (customEvent.detail) {
        setData(customEvent.detail);
        setActive(true);
        setCopied(false);
        
        // Auto-fade warning after 12 seconds unless interacted
        const timer = setTimeout(() => {
          // Keep active if user is looking, but we can do a softer exit
        }, 12000);
        return () => clearTimeout(timer);
      }
    };

    window.addEventListener('external-merchant-redirect', handleRedirect);
    return () => {
      window.removeEventListener('external-merchant-redirect', handleRedirect);
    };
  }, []);

  const handleCopy = () => {
    if (!data) return;
    try {
      navigator.clipboard.writeText(data.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error("Manual copy failed", e);
    }
  };

  if (!active || !data) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] max-w-sm w-full mx-auto px-4 sm:px-0">
      <div className="bg-[#0e0e11] border border-purple-500/30 rounded-2xl p-4.5 shadow-2xl shadow-purple-500/10 text-left relative overflow-hidden backdrop-blur-xl animate-in fade-in slide-in-from-bottom-5 duration-300">
        {/* Ambient indicator lines */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 animate-pulse" />
        
        <div className="flex items-start justify-between gap-3">
          <div className="p-2 bg-purple-500/10 rounded-xl border border-purple-500/20 shrink-0 text-purple-400">
            <Zap size={18} className="animate-pulse" />
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center gap-1.5 ">
              <h4 className="text-xs font-black text-white uppercase tracking-wider">
                Searching <span className="text-[#a855f7] italic font-mono">{data.store}</span>
              </h4>
            </div>
            
            <p className="text-[10px] text-slate-400 font-bold leading-relaxed line-clamp-1">
              Query: "{data.queryName}"
            </p>
          </div>

          <button 
            onClick={() => setActive(false)}
            className="text-slate-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/5 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>

        {/* Warning segment explaining the iframe environment limitations with actionable instructions */}
        <div className="mt-3 bg-white/[0.02] border border-white/5 rounded-xl p-3 space-y-2 text-[10px] text-slate-300 leading-normal">
          <div className="flex gap-2 items-start text-amber-400">
            <ShieldAlert size={13} className="shrink-0 mt-0.5" />
            <span className="font-extrabold uppercase tracking-wide text-[9px] text-amber-300">Sandbox Preview Block</span>
          </div>
          <p className="text-slate-400 text-[9px]">
            To comply with browser security, Direct tab redirection is blocked inside the workspace iFrame container.
          </p>
          <p className="text-purple-300 font-bold text-[9px]">
            👉 Fix: Use the button in the top-right of your screen to <strong>"Open App in New Tab"</strong> to browse stores seamlessly!
          </p>
        </div>

        {/* Quick Clipboard Backup Action Box */}
        <div className="mt-3 flex items-center gap-2">
          <button 
            onClick={handleCopy}
            className="flex-1 py-2 bg-purple-600/10 hover:bg-purple-600/20 border border-purple-500/20 text-[#c084fc] rounded-lg text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={11} className="text-emerald-400" />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Copy size={11} />
                <span>Copy Search URL</span>
              </>
            )}
          </button>

          <a 
            href={data.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              // Try manual programmatic fallback onclick too
              window.open(data.url, '_blank');
            }}
            className="px-3.5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-1 cursor-pointer"
          >
            <span>Launch</span>
            <ExternalLink size={10} />
          </a>
        </div>
      </div>
    </div>
  );
};
