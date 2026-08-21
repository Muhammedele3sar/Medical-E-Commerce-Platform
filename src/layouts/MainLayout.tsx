import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from '../components/common/Header';
import { Navbar } from '../components/common/Navbar';
import { Footer } from '../components/common/Footer';
import { CartDrawer } from '../components/common/CartDrawer';
import { SearchModal } from '../components/common/SearchModal';
import { ToastContainer } from '../components/ui/Toast';

export const MainLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-cairo dir-rtl selection:bg-brand-500 selection:text-white">
      <div className="no-print">
        <Header />
        <Navbar />
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 print:p-0 print:m-0 print:max-w-none">
        <Outlet />
      </main>

      <div className="no-print">
        <Footer />
      </div>

      {/* Global Modals & Notifications */}
      <div className="no-print">
        <CartDrawer />
        <SearchModal />
        <ToastContainer />
      </div>
    </div>
  );
};
