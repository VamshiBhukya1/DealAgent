import React from 'react';
import Navbar from '../components/Navbar';
import ProductSearch from '../components/ProductSearch';

export const ProductsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0A0A0B]">
      <Navbar />
      <main className="max-w-7xl mx-auto py-12">
        <header className="px-6 mb-12 flex items-center justify-between">
           <div>
              <h1 className="text-4xl font-black text-white tracking-tighter uppercase mb-2">Deal <span className="text-cyan-400">Index</span></h1>
              <p className="text-slate-500 text-sm font-bold tracking-widest uppercase">Real-time product extraction and comparison</p>
           </div>
           <div className="hidden md:block">
              <div className="flex gap-2 text-[10px] font-black text-slate-700 uppercase tracking-widest">
                 <span>Latency: 14ms</span>
                 <span className="text-slate-800">|</span>
                 <span>Throughput: 847/s</span>
              </div>
           </div>
        </header>

        <ProductSearch />
      </main>

      <footer className="fixed bottom-0 left-0 w-full h-10 bg-black border-t border-white/5 px-6 flex items-center justify-between text-[10px] text-slate-500 uppercase tracking-widest z-50">
        <div className="flex gap-6">
          <span>Real-time Index: <span className="text-green-500">Active</span></span>
          <span>System Load: <span className="text-slate-300">Minimum</span></span>
        </div>
        <div className="flex items-center gap-4">
          <span>Search Engine V. 1.0.2</span>
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 rounded-full bg-cyan-400"></div>
            <div className="w-1 h-1 rounded-full bg-cyan-400"></div>
            <div className="w-1 h-1 rounded-full bg-slate-600"></div>
          </div>
        </div>
      </footer>
    </div>
  );
};

