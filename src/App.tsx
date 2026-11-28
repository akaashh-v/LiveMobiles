import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { HomePage } from './pages/HomePage';
import { SmartphonesPage } from './pages/SmartphonesPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ComparePage } from './pages/ComparePage';
import { AccessoriesPage } from './pages/AccessoriesPage';
import { AccessoryDetailPage } from './pages/AccessoryDetailPage';
import { RepairPage } from './pages/RepairPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ContactPage, PolicyPage } from './pages/ContactAndPolicyPage';

export function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/smartphones" element={<SmartphonesPage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/accessories" element={<AccessoriesPage />} />
              <Route path="/accessories/:slug" element={<AccessoryDetailPage />} />
              <Route path="/repair" element={<RepairPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/policy/:type" element={<PolicyPage />} />
            </Routes>
          </main>
          <Footer />
          <WhatsAppFloat />
        </div>
      </BrowserRouter>
    </StoreProvider>
  );
}

export default App;
