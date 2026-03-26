import React from 'react';
import { Search, User, LogOut, Languages } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useAuth } from '../App';
import { useLanguage } from '../contexts/LanguageContext';

export default function TopBar() {
  const { logout, user } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="fixed top-0 right-0 left-64 h-16 bg-white/70 backdrop-blur-xl z-30 flex justify-between items-center px-8 shadow-[0_20px_40px_rgba(11,28,48,0.06)]">
      <div className="flex-1 max-w-md">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
          <input 
            type="text" 
            placeholder={t('library.searchPlaceholder')} 
            className="w-full bg-slate-100 border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center bg-slate-100 rounded-full p-1">
          <button
            onClick={() => setLanguage('en')}
            className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
              language === 'en' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            EN
          </button>
          <button
            onClick={() => setLanguage('zh')}
            className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
              language === 'zh' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            中文
          </button>
        </div>

        <nav className="hidden md:flex items-center gap-8 mr-4">
          <NavLink 
            to="/" 
            className={({ isActive }) => cn(
              "font-medium text-sm transition-all duration-300 pb-1",
              isActive ? "text-sky-700 border-b-2 border-sky-700" : "text-slate-600 hover:text-sky-600"
            )}
          >
            {t('nav.myLearning')}
          </NavLink>
          <NavLink 
            to="/notebook" 
            className={({ isActive }) => cn(
              "font-medium text-sm transition-all duration-300 pb-1",
              isActive ? "text-sky-700 border-b-2 border-sky-700" : "text-slate-600 hover:text-sky-600"
            )}
          >
            {t('nav.vocabulary')}
          </NavLink>
          <NavLink 
            to="/library" 
            className={({ isActive }) => cn(
              "font-medium text-sm transition-all duration-300 pb-1",
              isActive ? "text-sky-700 border-b-2 border-sky-700" : "text-slate-600 hover:text-sky-600"
            )}
          >
            {t('nav.library')}
          </NavLink>
        </nav>

        <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs overflow-hidden">
              {user?.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" />
              ) : (
                user?.displayName?.charAt(0) || 'S'
              )}
            </div>
            <span className="text-sm font-medium text-slate-700 hidden lg:block">{user?.displayName}</span>
          </div>
          <button 
            onClick={logout}
            className="text-slate-600 hover:text-primary transition-colors p-2 hover:bg-slate-50 rounded-full"
            title={t('common.logout')}
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
