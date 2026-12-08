import React from 'react';
import { BookOpen, Phone, MessageCircle, Mail } from 'lucide-react';
import { CATEGORIES_CONFIG } from '../data/initialData';
import { PaperCategory, AdminContact, SiteConfig } from '../types';

interface FooterProps {
  onSelectCategory: (cat: PaperCategory | 'all') => void;
  openAdminModal: () => void;
  openFatwaSection?: () => void;
  teamMembers?: AdminContact[];
  siteConfig: SiteConfig;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  openAdminModal,
  openFatwaSection,
  teamMembers = [],
  siteConfig,
}) => {
  const primaryContact = teamMembers.length > 0 ? teamMembers[0] : null;

  return (
    <footer className="bg-[#07110F] border-t border-emerald-950/70 dark:border-emerald-900/50 text-slate-300 font-burmese">
      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col 1: Brand & Mission */}
          <div className="space-y-4 min-w-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600/20 flex items-center justify-center border border-emerald-500/40 shrink-0">
                <BookOpen className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <span className="font-cinzel text-sm sm:text-base font-bold text-white tracking-wide block truncate">
                  {siteConfig.siteNameEn}
                </span>
                <span className="text-xs text-emerald-400 block truncate">
                  {siteConfig.siteNameMy}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {siteConfig.footerDescription}
            </p>
          </div>

          {/* Col 2: Categories */}
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-white tracking-wide mb-4 border-b border-slate-800 pb-2">
              သုတေသန ကဏ္ဍများ
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              {Object.entries(CATEGORIES_CONFIG).slice(0, 5).map(([key, config]) => (
                <li key={key}>
                  <button
                    onClick={() => onSelectCategory(key as PaperCategory)}
                    className="hover:text-emerald-300 hover:underline transition-colors text-left"
                  >
                    • {config.nameMy}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Quick Services */}
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-white tracking-wide mb-4 border-b border-slate-800 pb-2">
              အကယ်ဒမီ ဝန်ဆောင်မှုများ
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              {openFatwaSection && siteConfig.enableFatwaSection && (
                <li>
                  <button
                    onClick={openFatwaSection}
                    className="hover:text-emerald-200 hover:underline text-left text-emerald-400 font-semibold"
                  >
                    • အစ္စလာမ့် ဓမ္မသတ် ဖသ်ဝါ မေးမြန်း/ဖတ်ရှုရန်
                  </button>
                </li>
              )}
              {siteConfig.enableWhatsappFloat && (
                <li>
                  <button
                    onClick={openAdminModal}
                    className="hover:text-emerald-300 hover:underline text-left"
                  >
                    • WhatsApp ဖြင့် ပညာရှင်များအား တိုက်ရိုက်မေးမြန်းရန်
                  </button>
                </li>
              )}
              <li>
                <span className="text-slate-400">
                  • အဟ်လေစွန္နသ်ဝလ်ဂျမာအသ် ဟနဖီလမ်းစဉ်
                </span>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & WhatsApp Helpline */}
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-white tracking-wide mb-4 border-b border-slate-800 pb-2">
              တိုက်ရိုက် ဆက်သွယ်ရန်
            </h4>
            <div className="space-y-3 text-xs text-slate-300">
              {primaryContact ? (
                <>
                  <div className="flex items-center gap-2 min-w-0">
                    <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="truncate tabular-nums">WhatsApp: {primaryContact.displayWhatsapp}</span>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="truncate tabular-nums">ဖုန်း: {primaryContact.displayPhone}</span>
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-2">
                  <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>ဆက်သွယ်ရေး ဖုန်းနံပါတ်များကို ဆက်သွယ်ရန် စာမျက်နှာတွင် ကြည့်ရှုနိုင်ပါသည်</span>
                </div>
              )}
              {siteConfig.contactEmail && (
                <div className="flex items-center gap-2 min-w-0">
                  <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="truncate">{siteConfig.contactEmail}</span>
                </div>
              )}

              {siteConfig.enableWhatsappFloat && (
                <div className="pt-2">
                  <button
                    onClick={openAdminModal}
                    className="w-full py-2.5 px-3 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp စကားပြောရန်</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="bg-[#040A09] border-t border-slate-900 py-4 px-4 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div>
            © {new Date().getFullYear()} {siteConfig.footerCopyright}
          </div>
          <div className="text-xs text-slate-400">
            {siteConfig.footerTagline}
          </div>
        </div>
      </div>
    </footer>
  );
};
