
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 glass border-b border-white/5 px-4 py-3 lg:px-8">
      <div className="container mx-auto max-w-7xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <i className="fas fa-robot text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-indigo-300">
              Toy Studio Pro
            </h1>
            <p className="text-[10px] text-indigo-400 uppercase tracking-widest font-black leading-none">
              Gemini 2.5 Creative engine
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2 bg-slate-900/50 px-3 py-1.5 rounded-full border border-white/5">
            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
            <span className="text-xs font-medium text-slate-400">Vinyl-Render Mode Active</span>
          </div>
          <button className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 transition-colors flex items-center justify-center">
            <i className="fas fa-user-circle text-slate-400"></i>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
