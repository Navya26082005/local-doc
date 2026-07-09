import React from 'react';
import Navbar from './Navbar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-250 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      <Navbar />
      
      {/* Main dashboard body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        <div className="animate-fade-in duration-300">
          {children}
        </div>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-slate-150 py-6 mt-12 bg-white dark:border-slate-850 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400">
          <div>
            &copy; {new Date().getFullYear()} Local DOC Directory Services.
          </div>
          <div className="max-w-md text-center md:text-right font-light leading-relaxed">
            Local DOC is a provider registry. We do not offer diagnostics, telemedicine advice, or clinical evaluations.
          </div>
        </div>
      </footer>
    </div>
  );
}
