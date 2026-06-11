import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { ThemeSettingsProvider, useThemeSettings } from './context/ThemeSettingsContext';
import { Home } from './pages/Home';
import Navbar from './components/Navbar';
import AIChatbot from './components/AIChatbot';
import Footer from './components/Footer';
import { useEffect } from 'react';
import { seedProducts } from './lib/productSeeder';

// Lazy load other pages
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetail } from './pages/ProductDetail';
import { CartPage } from './pages/CartPage';
import { ComparePage } from './pages/ComparePage';
import { Dashboard } from './pages/Dashboard';
import { ExternalRedirectToast } from './components/ExternalRedirectToast';

export default function App() {
  useEffect(() => {
    seedProducts();
  }, []);

  return (
    <ThemeSettingsProvider>
      <CartProvider>
        <Router>
          <AppRootContent />
        </Router>
      </CartProvider>
    </ThemeSettingsProvider>
  );
}

function AppRootContent() {
  const { theme } = useThemeSettings();
  
  return (
    <div className={`min-h-screen ${theme.bgPage} text-slate-100 transition-colors duration-300 selection:bg-purple-500/30 selection:text-purple-200`}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<ProductsPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/cart" element={<CartPage />} />
      </Routes>
      <AIChatbot />
      <Footer />
      <ExternalRedirectToast />
    </div>
  );
}

