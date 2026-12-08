import React, { useState } from 'react';
import {
  BookOpen,
  PhoneCall,
  Bookmark,
  Menu,
  X,
  MessageCircle,
  ShieldCheck,
  LogIn,
  LogOut,
  SlidersHorizontal,
  Sun,
  Moon,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { SiteConfig } from '../types';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: any) => void;
  openAdminModal: () => void;
  bookmarkCount: number;
  authUser: User | null;
  authLoading: boolean;
  isAdmin: boolean;
  onLogin: () => void;
  onLogout: () => void;
  siteConfig: SiteConfig;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  openAdminModal,
  bookmarkCount,
  authUser,
  authLoading,
  isAdmin,
  onLogin,
  onLogout,
  siteConfig,
  isDarkMode,
  onToggleDarkMode,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  interface NavItem {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    isAdminItem?: boolean;
  }

  const publicNavItems: NavItem[] = [
    { id: 'papers', label: 'စာတမ်းများ', icon: BookOpen },
    ...(siteConfig.enableFatwaSection || isAdmin
      ? [{ id: 'fatwa', label: 'ဖသ်ဝါ', icon: ShieldCheck }]
      : []),
    { id: 'bookmarks', label: 'သိမ်းဆည်းမှု', icon: Bookmark, badge: bookmarkCount },
    ...(siteConfig.enableContactTab || isAdmin
      ? [{ id: 'contact', label: 'ဆက်သွယ်ရန်', icon: PhoneCall }]
      : []),
  ];

  const navItems: NavItem[] = isAdmin
    ? [
        ...publicNavItems,
        { id: 'admin', label: 'Admin Panel', icon: SlidersHorizontal, isAdminItem: true },
      ]
    : publicNavItems;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0B1917]/95 backdrop-blur-md border-b border-emerald-950/80 text-slate-100 shadow-lg">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 h-16 sm:h-18">
          {/* Logo & Academy Name */}
          <button
            onClick={() => setCurrentTab('papers')}
            className="flex items-center gap-2.5 sm:gap-3 text-left group focus:outline-none min-w-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 p-[1px] shadow-md flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
              <div className="w-full h-full rounded-[11px] bg-[#0B1917] flex items-center justify-center">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
              </div>
            </div>

            <div className="min-w-0">
              <div className="font-cinzel text-sm sm:text-base font-bold tracking-wide text-white group-hover:text-emerald-300 transition-colors truncate leading-tight">
                {siteConfig.siteNameEn}
              </div>
              <div className="text-xs sm:text-sm text-slate-300 font-burmese font-medium truncate leading-snug">
                {siteConfig.siteNameMy}
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              const isAdminNav = 'isAdminItem' in item && item.isAdminItem;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 xl:px-3.5 py-2 rounded-xl text-xs xl:text-sm font-medium transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? isAdminNav
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                      : isAdminNav
                      ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/70 hover:bg-emerald-900/70'
                      : 'text-slate-200 hover:bg-white/5 hover:text-white border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-300' : 'text-slate-300'}`} />
                  <span className="font-burmese">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.5 bg-emerald-600 text-white text-xs font-bold rounded-md tabular-nums leading-none">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Dark Mode Toggle + WhatsApp + Google Login/Logout */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 border border-white/15 transition-all whitespace-nowrap shrink-0"
              title={isDarkMode ? 'အလင်းရောင် (Light Mode) သို့ ပြောင်းမည်' : 'အမှောင်မုဒ် (Dark Mode) သို့ ပြောင်းမည်'}
              aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-amber-300 shrink-0" />
              ) : (
                <Moon className="w-4 h-4 text-emerald-300 shrink-0" />
              )}
              <span className="hidden xl:inline text-xs font-medium">
                {isDarkMode ? 'Light' : 'Dark'}
              </span>
            </button>

            {(siteConfig.enableWhatsappFloat || isAdmin) && (
              <button
                onClick={openAdminModal}
                className="hidden xl:flex items-center gap-1.5 px-3 py-2 bg-emerald-950/90 hover:bg-emerald-900/90 text-emerald-200 text-xs font-medium rounded-xl border border-emerald-800/80 transition-all whitespace-nowrap shrink-0"
                title="WhatsApp ဆက်သွယ်ရန်"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span className="font-burmese">WhatsApp</span>
              </button>
            )}

            {!authUser ? (
              <button
                onClick={onLogin}
                disabled={authLoading}
                className="flex items-center gap-1.5 px-3.5 sm:px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm transition-all whitespace-nowrap shrink-0"
                title="Google အကောင့်ဖြင့် ဝင်ရောက်မည်"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span className="font-burmese">Login</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <div
                  className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 max-w-[155px]"
                  title={authUser.email || ''}
                >
                  {authUser.photoURL ? (
                    <img
                      src={authUser.photoURL}
                      alt={authUser.displayName || 'User'}
                      className="w-5 h-5 rounded-full object-cover shrink-0 border border-emerald-400/40"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {(authUser.displayName || authUser.email || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-xs text-slate-200 truncate">
                    {authUser.displayName || authUser.email}
                  </span>
                </div>

                <button
                  onClick={onLogout}
                  className="flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 text-xs font-medium border border-white/10 transition-colors whitespace-nowrap shrink-0"
                  title="အကောင့်မှ ထွက်မည်"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline font-burmese">Logout</span>
                </button>
              </div>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-300 hover:bg-white/10 focus:outline-none border border-white/10"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#081311] border-t border-emerald-950 px-4 pt-3 pb-5 space-y-2">
          {authUser && (
            <div className="sm:hidden flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 mb-2">
              {authUser.photoURL ? (
                <img
                  src={authUser.photoURL}
                  alt={authUser.displayName || 'User'}
                  className="w-6 h-6 rounded-full object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {(authUser.displayName || authUser.email || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white truncate">
                  {authUser.displayName || 'User'}
                </div>
                <div className="text-xs text-slate-300 truncate">{authUser.email}</div>
              </div>
            </div>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            const isAdminNav = 'isAdminItem' in item && item.isAdminItem;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? isAdminNav
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                    : isAdminNav
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-burmese truncate">{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-0.5 bg-emerald-600 text-white text-xs font-bold rounded-md shrink-0 tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {(siteConfig.enableWhatsappFloat || isAdmin) && (
            <div className="pt-2 border-t border-white/10">
              <button
                onClick={() => {
                  openAdminModal();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-950 border border-emerald-800 text-emerald-200 rounded-xl text-xs font-burmese font-medium"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>WhatsApp တိုက်ရိုက်ဆက်သွယ်ရန်</span>
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
