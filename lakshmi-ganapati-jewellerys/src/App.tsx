import React from 'react';
import { EnquiryDrawer } from './components/EnquiryDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { SearchModal } from './components/SearchModal';
import { AppProvider, useApp } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { CataloguePage } from './pages/CataloguePage';
import { ContactPage } from './pages/ContactPage';
import { CustomerAccountPage } from './pages/CustomerAccountPage';
import { HomePage } from './pages/HomePage';
import { PreBookingPage } from './pages/PreBookingPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { RatesPage } from './pages/RatesPage';

const AppContent: React.FC = () => {
  const { route } = useApp();

  if (route === 'admin') {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <AdminDashboardPage />
        </main>
        <SearchModal />
        <EnquiryDrawer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Navbar />
      <main className="flex-1">
        {route === 'home' && <HomePage />}
        {route === 'gold' && <CataloguePage mode="gold" />}
        {route === 'silver' && <CataloguePage mode="silver" />}
        {route === 'collections' && <CataloguePage mode="all" />}
        {route === 'rates' && <RatesPage />}
        {route === 'calculator' && <CalculatorPage />}
        {route === 'prebook' && <PreBookingPage />}
        {route === 'about' && <AboutPage />}
        {route === 'contact' && <ContactPage />}
        {route === 'account' && <CustomerAccountPage />}
        {route === 'product' && <ProductDetailsPage />}
      </main>
      <Footer />
      <SearchModal />
      <EnquiryDrawer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
