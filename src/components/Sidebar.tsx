import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Video, 
  BookOpen, 
  BarChart3, 
  Settings, 
  GraduationCap
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useLanguage } from '../contexts/LanguageContext';

export default function Sidebar() {
  const { t } = useLanguage();
  
  const navItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), to: '/' },
    { icon: Video, label: t('nav.library'), to: '/library' },
    { icon: BookOpen, label: t('nav.notebook'), to: '/notebook' },
    { icon: BarChart3, label: t('nav.reports'), to: '/stats' },
    { icon: Settings, label: t('nav.admin'), to: '/settings' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-slate-200/50 bg-slate-50 flex flex-col py-6 px-4 gap-2 z-40">
      <div className="mb-10 px-2 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-lg">
          <GraduationCap size={24} fill="currentColor" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-sky-900 tracking-tight leading-tight">The Scholar</h1>
          <p className="text-[10px] uppercase tracking-widest text-primary font-bold">{t('common.eliteLevel')}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 hover:translate-x-1",
              isActive 
                ? "bg-sky-50 text-sky-700 font-semibold" 
                : "text-slate-500 hover:bg-slate-100"
            )}
          >
            <item.icon size={20} />
            <span className="text-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
