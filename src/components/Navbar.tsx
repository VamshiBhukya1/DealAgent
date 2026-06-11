import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  ShoppingCart, Heart, User, Search, LogOut, Cpu, Bell, 
  ShoppingBag, Sparkles, Check, Settings, SlidersHorizontal, 
  RefreshCw, Volume2, VolumeX, Shield, Database, X, Sun, Moon 
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useThemeSettings, AccentColor } from '../context/ThemeSettingsContext';

const Navbar: React.FC = () => {
  const { totalItems } = useCart();
  const { settings, colors, theme, updateSettings, resetSettings } = useThemeSettings();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [searchInput, setSearchInput] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Sync search input with URL search params (standard normal search behavior)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    if (q) {
      setSearchInput(q);
    } else {
      setSearchInput('');
    }
  }, [location.search]);

  // Toggle active theme node
  const toggleTheme = () => {
    updateSettings({ themeMode: settings.themeMode === 'dark' ? 'light' : 'dark' });
  };

  // Dynamic custom notification colors and states
  const [notifications] = useState([
    { id: 1, title: 'Sony WH-1000XM5 Price Drop', desc: '14% discount detected on Amazon', time: '1m ago', unread: true },
    { id: 2, title: 'AI Recommendation Match', desc: 'S24 Ultra matches your laptop budget parameters', time: '15m ago', unread: true },
    { id: 3, title: 'Intelligence Scanned', desc: '4,103 new laptop listings parsed across 3 nodes', time: '2h ago', unread: false }
  ]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchInput)}`);
    } else {
      navigate(`/search`);
    }
  };

  const handleColorChange = (color: AccentColor) => {
    updateSettings({ accentColor: color });
  };

  // Color options spec with labels
  const themeOptions: { id: AccentColor; label: string; hex: string; class: string }[] = [
    { id: 'cyan', label: 'Neon Cyan', hex: '#06b6d4', class: 'bg-cyan-500' },
    { id: 'purple', label: 'Cyber Purple', hex: '#a855f7', class: 'bg-purple-505' },
    { id: 'emerald', label: 'Emerald Mint', hex: '#10b981', class: 'bg-emerald-500' },
    { id: 'blue', label: 'Electric Blue', hex: '#3b82f6', class: 'bg-blue-500' },
    { id: 'pink', label: 'Crimson Rose', hex: '#ec4899', class: 'bg-pink-500' },
    { id: 'amber', label: 'Atomic Yellow', hex: '#f59e0b', class: 'bg-amber-500' }
  ];

  return (
    <nav className={`sticky top-0 w-full z-40 ${theme.isDark ? 'bg-[#030303]/80 border-white/[0.04]' : 'bg-white/80 border-slate-200/50'} backdrop-blur-3xl border-b transition-all duration-300`}>
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-4">
        
        {/* Left Side: Logo with AI Cube Icon */}
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <div 
            className={`relative w-10 h-10 rounded-xl flex items-center justify-center shadow-[0_0_20px_var(--glow-color)] transition-all group-hover:scale-105 group-hover:opacity-90`}
            style={{ 
              background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`
            }}
          >
            <Cpu size={20} className="text-black transform transition-transform group-hover:rotate-12" />
            <div className="absolute inset-0 border border-white/20 rounded-xl" />
          </div>
          <span className="text-xl font-black tracking-widest text-white font-display uppercase">
            DEAL<span className="bg-gradient-to-r bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(to right, ${colors.primary}, ${colors.secondary})` }}>AGENT</span>
          </span>
        </Link>

        {/* Center: Sleek Compact Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md relative hidden md:block mx-6 group">
          <div className="relative flex items-center bg-slate-100/95 hover:bg-slate-100 dark:bg-white/[0.03] dark:hover:bg-white/[0.05] border border-slate-200/60 dark:border-white/10 rounded-xl h-11 transition-all duration-200 group-focus-within:border-purple-500/40 group-focus-within:bg-white dark:group-focus-within:bg-[#09090b] group-focus-within:ring-1 group-focus-within:ring-purple-500/20">
            <div className="absolute left-4 text-slate-400 dark:text-slate-500 group-focus-within:text-purple-500 transition-colors">
              <Search size={14} />
            </div>
            
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products, brands..."
              className="w-full bg-transparent py-2.5 pl-10 pr-22 text-xs font-bold text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
            />
            
            <button 
              type="submit" 
              className="absolute right-2 py-1.5 px-3 bg-purple-600 hover:bg-purple-500 text-white font-black text-[10px] uppercase tracking-wider rounded-lg shadow-xs hover:shadow-sm transition-all active:scale-95 duration-200 cursor-pointer"
            >
              SEARCH
            </button>
          </div>
        </form>

        {/* Right Side: Navigation & Profile Actions */}
        <div className="flex items-center gap-5 shrink-0">
          <div className="flex items-center gap-1.5">
            <Link 
              to="/products" 
              className={`px-3 py-2 ${theme.isDark ? 'bg-white/[0.02] border-white/5 text-slate-450 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'} rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5`}
            >
              <ShoppingBag size={12} />
              <span>MARKET</span>
            </Link>

            <Link 
              to="/compare" 
              className={`px-3 py-2 ${theme.isDark ? 'bg-white/[0.02] border-white/5 text-slate-450 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'} rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5`}
            >
              <Database size={12} />
              <span>COMPARE</span>
            </Link>

            <Link 
              to="/dashboard" 
              className={`px-3 py-2 ${theme.isDark ? 'bg-white/[0.02] border-white/5 text-slate-450 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'} rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5`}
            >
              <User size={12} />
              <span>DASHBOARD</span>
            </Link>



            {/* FAST THEME SWITCH (LIGHT/WHITE & DARK/BLACK) */}
            <button 
              onClick={toggleTheme}
              className={`p-2.5 rounded-xl border transition-all ${
                theme.isDark 
                  ? 'bg-white/[0.02] border-white/5 text-slate-415 hover:border-white/15 hover:text-white' 
                  : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100 hover:text-slate-900 shadow-sm'
              }`}
              title={settings.themeMode === 'dark' ? "Switch to White/Light Theme" : "Switch to Black/Dark Theme"}
            >
              {theme.isDark ? (
                <Sun size={16} className="animate-pulse" style={{ color: colors.primary }} />
              ) : (
                <Moon size={16} className="animate-pulse" style={{ color: colors.primary }} />
              )}
            </button>

            {/* LIVE THEME SETTINGS TRIGGER COG */}
            <button 
              onClick={() => {
                setShowSettings(!showSettings);
                setShowNotifications(false);
              }}
              className={`p-2.5 rounded-xl border transition-all ${
                showSettings 
                  ? 'border-white/30 text-white shadow-[0_0_15px_var(--glow-color)] bg-white/5' 
                  : theme.isDark 
                    ? 'bg-white/[0.02] border-white/5 text-slate-400 hover:border-white/15 hover:text-white'
                    : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
              title="Global Node Configuration"
            >
              <Settings size={16} className={showSettings ? 'animate-spin [animation-duration:10s]' : ''} />
            </button>

             {/* Notification Bell with alert index */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowSettings(false);
                }}
                className={`p-2.5 rounded-xl border transition-all ${
                  showNotifications 
                    ? 'border-white/30 text-white shadow-[0_0_15px_var(--glow-color)] bg-white/5' 
                    : theme.isDark 
                      ? 'bg-white/[0.02] border-white/5 text-slate-400 hover:border-white/15 hover:text-white'
                      : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="relative">
                  <Bell size={16} />
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: colors.primary }} />
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full" style={{ backgroundColor: colors.primary }} />
                </div>
              </button>

              {/* Notification feed dropdown */}
              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                  <div className={`absolute right-0 mt-3 w-80 ${theme.isDark ? 'bg-[#09090b] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-800'} border rounded-2xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 animate-in fade-in slide-in-from-top-2 duration-200`}>
                    <div className={`flex justify-between items-center pb-3 border-b ${theme.isDark ? 'border-white/5' : 'border-slate-100'} mb-3`}>
                      <span className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${theme.isDark ? 'text-white' : 'text-slate-800'}`}>
                        <Sparkles size={11} style={{ color: colors.primary }} /> Live Feed Pulse
                      </span>
                      <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider ${theme.isDark ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-700'}`}>
                        Real-time
                      </span>
                    </div>
                    <div className="space-y-3 max-h-60 overflow-y-auto no-scrollbar">
                      {notifications.map((n) => (
                        <div key={n.id} className={`p-2.5 rounded-xl ${theme.isDark ? 'bg-white/[0.02] border-white/[0.02] hover:border-white/5' : 'bg-slate-50 border-slate-100 hover:border-slate-250'} border transition-all`}>
                          <div className="flex justify-between items-start mb-1">
                            <h4 className={`text-[11px] font-extrabold ${theme.isDark ? 'text-slate-100' : 'text-slate-800'}`}>{n.title}</h4>
                            <span className="text-[8px] font-mono text-slate-500">{n.time}</span>
                          </div>
                          <p className={`text-[10px] ${theme.isDark ? 'text-slate-400' : 'text-slate-600'} leading-normal`}>{n.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Shopping Cart Link */}
            <Link 
              to="/cart" 
              className={`p-2.5 border rounded-xl transition-all relative ${
                theme.isDark 
                  ? 'bg-white/[0.02] border-white/5 text-slate-400 hover:border-white/15 hover:text-white' 
                  : 'bg-slate-50 border-slate-200/80 text-slate-600 hover:bg-slate-100 hover:text-slate-950 shadow-sm'
              }`}
            >
              <ShoppingCart size={16} />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 text-black text-[9px] font-black w-4.5 h-4.5 flex items-center justify-center rounded-full shadow-lg" style={{ backgroundColor: colors.primary }}>
                  {totalItems}
                </span>
              )}
            </Link>
          </div>

          {/* User profile avatar / Settings trigger */}
          <div className="flex items-center border-l border-white/10 pl-5 h-8">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-all">
                <User size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest">Guest</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* LUXURY INTERACTIVE SETTINGS SIDE DRAWERS / PANEL */}
      {showSettings && (
        <>
          <div className="fixed inset-0 bg-[#000]/60 backdrop-blur-sm z-40 transition-opacity" onClick={() => setShowSettings(false)} />
          <div className={`fixed right-0 top-0 h-screen w-96 ${theme.bgCard} ${theme.isDark ? 'border-l border-white/[0.06]' : 'border-l border-slate-200'} shadow-[0_0_100px_rgba(0,0,0,0.5)] z-50 p-6 flex flex-col justify-between animate-in slide-in-from-right duration-300`}>
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-5 border-b border-white/[0.05] mb-6">
                <div className="flex items-center gap-2">
                  <User size={16} className="text-purple-400" />
                  <span className="text-sm font-black text-white uppercase tracking-widest font-display">
                    Profile & Settings
                  </span>
                </div>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="p-1.5 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-6 overflow-y-auto pr-1 no-scrollbar max-h-[75vh]">
                
                {/* Guest Session Profile overview */}
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-left space-y-3">
                  <div className="text-[9px] uppercase font-black text-purple-400 tracking-wider">Session mode</div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-600/10 border border-purple-500/20 flex items-center justify-center font-black text-purple-400 text-sm">
                      GU
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white truncate">Guest Access</div>
                      <div className="text-[8.5px] font-black text-green-500 uppercase tracking-widest">Anonymous browsing mode</div>
                    </div>
                  </div>
                </div>

                {/* 1. Color Accent Customization */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-left">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
                      Aesthetic Core Accent
                    </span>
                    <span className="text-[10px] font-black font-mono uppercase" style={{ color: colors.primary }}>
                      {settings.accentColor} active
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {themeOptions.map((opt) => {
                      const active = settings.accentColor === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => handleColorChange(opt.id)}
                          className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1.5 relative overflow-hidden group ${
                            active 
                              ? 'bg-white/[0.02] border-white/20 shadow-md' 
                              : 'bg-[#08080a] border-white/[0.02] hover:border-white/10'
                          }`}
                        >
                          <div className="flex justify-between items-center w-full">
                            <span 
                              className="w-3.5 h-3.5 rounded-full block border border-black/35 shadow-inner"
                              style={{ backgroundColor: opt.hex }}
                            />
                            {active && <Check size={10} style={{ color: opt.hex }} />}
                          </div>
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-tight truncate">
                            {opt.id}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Theme Mode Selection */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-left">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
                      Background Theme Node
                    </span>
                    <span className="text-[10px] font-black font-mono uppercase" style={{ color: colors.primary }}>
                      {settings.themeMode === 'dark' ? 'Black / Dark' : 'White / Light'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => updateSettings({ themeMode: 'dark' })}
                      className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                        settings.themeMode === 'dark'
                          ? 'bg-white/[0.02] text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                      }`}
                      style={settings.themeMode === 'dark' ? { borderColor: colors.primary } : { borderColor: 'rgba(255,255,255,0.05)' }}
                    >
                      <span className="text-[9px] font-black uppercase tracking-tight">
                        BLACK / DARK
                      </span>
                      {settings.themeMode === 'dark' && <Check size={12} style={{ color: colors.primary }} />}
                    </button>

                    <button
                      onClick={() => updateSettings({ themeMode: 'light' })}
                      className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                        settings.themeMode === 'light'
                          ? 'bg-slate-100 text-slate-900 shadow-sm'
                          : 'bg-[#08080a] text-slate-500'
                      }`}
                      style={settings.themeMode === 'light' ? { borderColor: colors.primary, color: colors.primary } : { borderColor: 'rgba(255,255,255,0.05)' }}
                    >
                      <span className="text-[9px] font-black uppercase tracking-tight">
                        WHITE / LIGHT
                      </span>
                      {settings.themeMode === 'light' && <Check size={12} style={{ color: colors.primary }} />}
                    </button>
                  </div>
                </div>

                {/* 2. Autonomous Scan Rate Setting */}
                <div className="space-y-3 p-4 bg-white/[0.01] border border-white/[0.02] rounded-2xl text-left">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase">
                      Scan ticker latency
                    </span>
                    <span className="text-[10px] font-mono font-black text-white bg-white/5 px-2 py-0.5 rounded">
                      {settings.scanInterval}s
                    </span>
                  </div>
                  <input 
                    type="range"
                    min="1.0"
                    max="8.0"
                    step="0.5"
                    value={settings.scanInterval}
                    onChange={(e) => updateSettings({ scanInterval: Number(e.target.value) })}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white focus:outline-none"
                    style={{ accentColor: colors.primary }}
                  />
                  <div className="flex justify-between text-[8px] text-slate-600 font-mono">
                    <span>1.0s HIGH RESOURCE</span>
                    <span>8.8s STANDBY</span>
                  </div>
                </div>

                {/* 3. Price Deviation Trigger Alert */}
                <div className="space-y-3 p-4 bg-white/[0.01] border border-white/[0.02] rounded-2xl text-left">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase">
                      Deviation ALERT SENSITIVITY
                    </span>
                    <span className="text-[10px] font-mono font-black text-white bg-white/5 px-2 py-0.5 rounded">
                      {settings.deviationAlert}%
                    </span>
                  </div>
                  <input 
                    type="range"
                    min="5"
                    max="45"
                    step="5"
                    value={settings.deviationAlert}
                    onChange={(e) => updateSettings({ deviationAlert: Number(e.target.value) })}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer focus:outline-none"
                    style={{ accentColor: colors.primary }}
                  />
                  <p className="text-[8.5px] text-slate-500 leading-normal font-semibold">
                    Triggers pulse alerts if pricing corridors degrade by more than threshold parameter.
                  </p>
                </div>

                {/* 4. Selector toggle nodes */}
                <div className="space-y-3 text-left">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase">
                    Scanned Cloud Nodes
                  </span>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[1, 2, 3, 4, 5].map((node) => {
                      const active = settings.quantumNodeCount === node;
                      return (
                        <button
                          key={node}
                          onClick={() => updateSettings({ quantumNodeCount: node })}
                          className={`py-2 border text-xs font-mono font-black rounded-lg transition-all ${
                            active 
                              ? 'border-white/25 text-white bg-white/5' 
                              : 'bg-[#08080a] border-white/[0.02] text-slate-500 hover:border-white/10'
                          }`}
                          style={{ borderColor: active ? colors.primary : undefined }}
                        >
                          0{node}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5. Toggles Switches */}
                <div className="space-y-2.5">
                  {[
                    { key: 'autoPilotMode' as const, label: 'Continuous Autopilot AI Ticker', desc: 'Allows active background state updates' },
                    { key: 'soundAlerts' as const, label: 'Quantum Stream Sound Effects', desc: 'Synthesizer alert triggers' },
                    { key: 'denseLayout' as const, label: 'Data Dense Performance Layout', desc: 'Hides graphics for massive data grids' }
                  ].map((tg) => {
                    const active = !!(settings as any)[tg.key];
                    return (
                      <button
                        key={tg.key}
                        onClick={() => updateSettings({ [tg.key]: !active })}
                        className="w-full p-4.5 bg-white/[0.01] border border-white/[0.02] rounded-2xl flex items-center justify-between text-left transition-all hover:bg-white/[0.02] hover:border-white/5"
                      >
                        <div className="space-y-0.5 max-w-[80%]">
                          <span className="text-xs font-black text-slate-300 block">{tg.label}</span>
                          <span className="text-[9px] text-slate-600 font-semibold">{tg.desc}</span>
                        </div>
                        <div 
                          className="w-10 h-5.5 rounded-full p-1 transition-all"
                          style={{ 
                            backgroundColor: active ? colors.primary : 'rgba(255,255,255,0.05)',
                          }}
                        >
                          <div 
                            className="bg-black w-3.5 h-3.5 rounded-full shadow transition-all transform flex items-center justify-center"
                            style={{ 
                              transform: active ? 'translateX(18px)' : 'translateX(0px)',
                              backgroundColor: active ? '#fff' : '#64748b'
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

              </div>
            </div>

            {/* Bottom Panel Actions */}
            <div className="pt-5 border-t border-white/[0.05] flex gap-3 mt-6">
              <button
                onClick={resetSettings}
                className="flex-1 py-3 bg-white/5 border border-white/5 hover:border-white/10 text-[9px] font-black text-slate-400 hover:text-white uppercase tracking-widest rounded-xl transition-all"
              >
                RESET DEFAULT
              </button>
              
              <button
                onClick={() => setShowSettings(false)}
                className="flex-1 py-3 text-black text-[9px] font-black uppercase tracking-widest rounded-xl transition-all text-center"
                style={{ backgroundColor: colors.primary }}
              >
                APPLY CONFIG
              </button>
            </div>

          </div>
        </>
      )}

    </nav>
  );
};

export default Navbar;
