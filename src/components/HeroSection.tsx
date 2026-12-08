import React from 'react';
import {
  Search,
  BookOpen,
  Award,
  Layers,
  ShieldCheck,
  MessageCircle,
  X,
} from 'lucide-react';
import { SiteConfig } from '../types';

interface HeroSectionProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  openFatwaTab?: () => void;
  openAdminModal?: () => void;
  totalPapers: number;
  siteConfig: SiteConfig;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  searchQuery,
  setSearchQuery,
  openFatwaTab,
  openAdminModal,
  totalPapers,
  siteConfig,
}) => {
  return (
    <section className="relative bg-gradient-to-b from-[#0B1917] via-[#102622] to-slate-50 pt-10 sm:pt-14 pb-10 sm:pb-14 px-4 sm:px-6 lg:px-8 border-b border-slate-200">
      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Hero Title */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-4 break-words">
          <span className="block font-cinzel text-slate-50 tracking-wide">
            {siteConfig.siteNameEn}
          </span>
          <span className="block text-xl sm:text-3xl md:text-4xl text-emerald-300 font-burmese font-semibold mt-2.5 leading-[1.55]">
            {siteConfig.heroTitleMy}
          </span>
        </h1>

        <p className="max-w-2xl mx-auto text-xs sm:text-base text-slate-300 font-burmese leading-relaxed mb-7 sm:mb-8">
          {siteConfig.heroSubtitle}
        </p>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-6">
          <div className="relative flex items-center bg-white rounded-2xl shadow-lg border border-slate-200 focus-within:border-emerald-600 focus-within:ring-4 focus-within:ring-emerald-500/15 transition-all p-1.5">
            <div className="pl-3.5 pr-2 text-emerald-600 shrink-0">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={siteConfig.searchPlaceholder || 'စာတမ်းခေါင်းစဉ်၊ ရေးသားသူပညာရှင်၊ သော့ချက်စကားလုံးဖြင့် ရှာဖွေပါ...'}
              className="w-full min-w-0 bg-transparent text-slate-900 placeholder-slate-400 text-xs sm:text-base py-2.5 pr-2 focus:outline-none font-burmese"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="p-1.5 mr-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 shrink-0"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <div className="hidden sm:block pr-1 shrink-0">
              <span className="px-3 py-1.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 whitespace-nowrap">
                အမြန်ရှာ
              </span>
            </div>
          </div>
        </div>

        {/* Fatwa CTA */}
        {openFatwaTab && siteConfig.enableFatwaSection && (
          <div className="flex items-center justify-center mb-8 sm:mb-10">
            <button
              onClick={openFatwaTab}
              className="flex items-center justify-center gap-2 px-6 py-3 sm:py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-2xl shadow-lg shadow-emerald-950/30 border border-emerald-400/30 transition-all font-burmese text-xs sm:text-base group active:scale-[0.98]"
            >
              <ShieldCheck className="w-5 h-5 text-emerald-100 shrink-0" />
              <span>ဖသ်ဝါ မေးမြန်း/ဖတ်ရှုရန် (Fatwa)</span>
            </button>
          </div>
        )}

        {/* Quick Academy Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm text-left flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-emerald-700 text-[11px] sm:text-xs font-semibold mb-1.5 font-burmese">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="truncate">စုစုပေါင်းစာတမ်း</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold font-cinzel text-slate-900 tabular-nums">
              {totalPapers} <span className="text-[11px] sm:text-xs text-slate-500 font-normal font-sans">Papers</span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm text-left flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-emerald-700 text-[11px] sm:text-xs font-semibold mb-1.5 font-burmese">
              <Award className="w-4 h-4 shrink-0" />
              <span className="truncate">စိစစ်အတည်ပြုပြီး</span>
            </div>
            <div className="text-xl sm:text-2xl font-bold font-cinzel text-slate-900 tabular-nums">
              100% <span className="text-[11px] sm:text-xs text-slate-500 font-normal font-sans">Verified</span>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm text-left flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-emerald-700 text-[11px] sm:text-xs font-semibold mb-1.5 font-burmese">
              <Layers className="w-4 h-4 shrink-0" />
              <span className="truncate">သုတေသန ကဏ္ဍ</span>
            </div>
            <div className="text-lg sm:text-xl font-bold font-burmese text-slate-900">
              ၇ ကဏ္ဍ <span className="text-[11px] sm:text-xs text-slate-500 font-normal font-sans">Categories</span>
            </div>
          </div>

          {siteConfig.enableWhatsappFloat ? (
            <button
              type="button"
              onClick={openAdminModal}
              className="bg-white hover:bg-emerald-50/40 rounded-xl p-4 border border-slate-200 hover:border-emerald-400 shadow-sm text-left flex flex-col justify-between transition-colors"
            >
              <div className="flex items-center gap-1.5 text-emerald-700 text-[11px] sm:text-xs font-semibold mb-1.5 font-burmese">
                <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="truncate">အကူအညီ / ဆွေးနွေး</span>
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-900 font-burmese truncate">
                WhatsApp တိုက်ရိုက် →
              </div>
            </button>
          ) : (
            <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm text-left flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-emerald-700 text-[11px] sm:text-xs font-semibold mb-1.5 font-burmese">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="truncate">တရားဝင် မော်ကွန်း</span>
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-900 font-burmese truncate">
                {siteConfig.siteNameMy}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
