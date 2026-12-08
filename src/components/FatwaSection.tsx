import React, { useState, useMemo } from 'react';
import {
  Compass,
  Moon,
  Landmark,
  Coins,
  Scale,
  Sparkles,
  Search,
  AlertTriangle,
  Info,
  CheckCircle2,
  ShieldCheck,
  Send,
  MessageCircle,
  Copy,
  Check,
  BookOpen,
  Eye,
  PlusCircle,
  FileQuestion,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Clock,
  BookMarked,
} from 'lucide-react';
import { FatwaCategory, FatwaItem, UserSubmittedFatwa, SiteConfig, AdminContact } from '../types';
import {
  FATWA_CATEGORIES_CONFIG,
  INITIAL_ANSWERED_FATWAS,
} from '../data/fatwaData';
import { FatwaDetailModal } from './FatwaDetailModal';

interface FatwaSectionProps {
  telegramDbUrl: string;
  onOpenTelegramModal?: () => void;
  siteConfig: SiteConfig;
  userFatwas: UserSubmittedFatwa[];
  publishedFatwas: FatwaItem[];
  teamMembers: AdminContact[];
  onSubmitFatwaInquiry: (inquiry: UserSubmittedFatwa) => Promise<void>;
}

export const FatwaSection: React.FC<FatwaSectionProps> = ({
  telegramDbUrl,
  siteConfig,
  userFatwas,
  publishedFatwas,
  teamMembers,
  onSubmitFatwaInquiry,
}) => {
  const fatwas = useMemo(() => {
    const combined = [...publishedFatwas];
    if (siteConfig.showDefaultSampleFatwas) {
      const publishedIds = new Set(publishedFatwas.map((f) => f.id));
      INITIAL_ANSWERED_FATWAS.forEach((sample) => {
        if (!publishedIds.has(sample.id)) {
          combined.push(sample);
        }
      });
    }
    return combined;
  }, [publishedFatwas, siteConfig.showDefaultSampleFatwas]);

  const [selectedCategory, setSelectedCategory] = useState<FatwaCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeModalFatwaId, setActiveModalFatwaId] = useState<string | null>(null);
  const [expandedFatwaId, setExpandedFatwaId] = useState<string | null>(null);
  const [copiedFatwaId, setCopiedFatwaId] = useState<string | null>(null);
  const [expandedInquiryId, setExpandedInquiryId] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'shelves' | 'single_category'>('shelves');

  // Ask Fatwa Form State
  const [formCategory, setFormCategory] = useState<FatwaCategory>('namaz');
  const [formQuestion, setFormQuestion] = useState('');
  const [formName, setFormName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [formContact, setFormContact] = useState('');
  const [formContactType, setFormContactType] = useState<'whatsapp' | 'telegram' | 'phone'>('whatsapp');
  const [formCity, setFormCity] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeModalFatwa = useMemo(
    () => fatwas.find((f) => f.id === activeModalFatwaId) || null,
    [fatwas, activeModalFatwaId]
  );

  const rawWhatsapp =
    siteConfig.fatwaWhatsappNumber?.trim() ||
    teamMembers[0]?.whatsappNumber ||
    teamMembers[0]?.phoneNumber ||
    '';
  const cleanWhatsapp = rawWhatsapp.replace(/[^0-9]/g, '');

  const submittedList = userFatwas;

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Compass':
        return <Compass className="w-5 h-5" />;
      case 'Moon':
        return <Moon className="w-5 h-5" />;
      case 'Landmark':
        return <Landmark className="w-5 h-5" />;
      case 'Coins':
        return <Coins className="w-5 h-5" />;
      case 'Scale':
        return <Scale className="w-5 h-5" />;
      case 'Sparkles':
        return <Sparkles className="w-5 h-5" />;
      default:
        return <BookMarked className="w-5 h-5" />;
    }
  };

  const filteredFatwas = fatwas.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    if (!q) return matchesCategory;

    const matchesSearch =
      item.question.toLowerCase().includes(q) ||
      item.answerSummary.toLowerCase().includes(q) ||
      item.answerDetail.toLowerCase().includes(q) ||
      item.kitabReference.toLowerCase().includes(q) ||
      item.fatwaNumber.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  const categorizedFatwasMap: Record<FatwaCategory, FatwaItem[]> = {
    namaz: [],
    roza: [],
    hajj: [],
    zakat: [],
    trade_business: [],
    amal: [],
  };

  filteredFatwas.forEach((f) => {
    if (categorizedFatwasMap[f.category]) {
      categorizedFatwasMap[f.category].push(f);
    }
  });

  const handleAskFatwaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formQuestion.trim() || isSubmitting) return;

    const newQuestion: UserSubmittedFatwa = {
      id: `usr-ftw-${Date.now()}`,
      category: formCategory,
      question: formQuestion.trim(),
      inquirerName: isAnonymous ? 'အမည်မဖော်လိုသူ' : (formName.trim() || 'အမည်မဖော်လိုသူ'),
      contactNumber: formContact.trim(),
      contactType: formContactType,
      city: formCity.trim(),
      isAnonymous,
      submittedAt: new Date().toISOString().split('T')[0],
      status: 'pending',
    };

    setIsSubmitting(true);
    try {
      await onSubmitFatwaInquiry(newQuestion);
      setFormSubmitted(true);
    } catch (err) {
      console.error('Fatwa submit error:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendViaWhatsApp = () => {
    if (!cleanWhatsapp) return;
    const categoryName = FATWA_CATEGORIES_CONFIG[formCategory]?.nameMy || formCategory;
    const nameStr = isAnonymous ? 'အမည်မဖော်လိုသူ' : (formName || 'မေးမြန်းသူ');
    const msg = encodeURIComponent(
      `*အစ္စလာမ် ဓမ္မသတ် ဖသ်ဝါ မေးမြန်းလွှာ*\n\n` +
      `ကဏ္ဍ: ${categoryName}\n` +
      `မေးမြန်းသူ: ${nameStr} (${formCity || 'မြန်မာ'})\n` +
      `ဆက်သွယ်ရန်: ${formContact || 'မဖော်ပြပါ'}\n\n` +
      `မေးခွန်း:\n${formQuestion}\n\n` +
      `_${siteConfig.siteNameEn} ဒါရုလ်အိဖ်တာအ် ဓမ္မသတ်အဖွဲ့သို့ မေးမြန်းအပ်ပါသည်။_`
    );
    window.open(`https://wa.me/${cleanWhatsapp}?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyAnswer = (fatwa: FatwaItem) => {
    const text = `[${fatwa.fatwaNumber}] ${FATWA_CATEGORIES_CONFIG[fatwa.category].nameMy}\n\nမေးခွန်း: ${fatwa.question}\n\nဓမ္မသတ်အဖြေ: ${fatwa.answerDetail}\n\nကျမ်းကိုး: ${fatwa.kitabReference}\nဖြေကြားသူ: ${fatwa.scholarName}\nအစ္စလာမ့် သုတေသန အကယ်ဒမီ`;
    navigator.clipboard.writeText(text);
    setCopiedFatwaId(fatwa.id);
    setTimeout(() => setCopiedFatwaId(null), 2500);
  };

  return (
    <div className="space-y-10 pb-16 font-burmese text-slate-900 dark:text-slate-100">
      {/* 1. TOP HERO BANNER & MANDATORY WARNINGS */}
      <div className="relative rounded-3xl bg-gradient-to-br from-[#0B1917] via-[#102622] to-[#0F172A] text-slate-100 p-6 sm:p-8 md:p-10 border border-emerald-950 dark:border-emerald-900/60 shadow-xl overflow-hidden">
        <div className="relative z-10 max-w-4xl">
          <div className="flex flex-wrap items-center gap-3 mb-3 text-xs">
            <span className="text-emerald-300 font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>ဒါရုလ်အိဖ်တာအ် (ဓမ္မသတ်ဌာန)</span>
            </span>
            <span className="text-slate-500">·</span>
            <span className="font-arabic text-sm text-emerald-300">دار الإفتاء والبحوث الشرعية</span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-wide mb-3 leading-[1.5]">
            {siteConfig.fatwaTitle}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6 max-w-3xl">
            {siteConfig.fatwaSubtitle}
          </p>

          {/* TWO MANDATORY NOTICES */}
          <div className="space-y-3.5 pt-2">
            {siteConfig.fatwaNotice1 && (
              <div className="bg-rose-950/50 border border-rose-500/40 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap text-xs">
                    <span className="font-bold text-rose-300">အထူးသတိပေးချက်</span>
                    <span className="text-rose-200/80">(မိသားစု၊ လင်မယားနှင့် အမွေဆိုင်ရာ)</span>
                  </div>
                  <p className="text-sm sm:text-base font-medium text-rose-100 leading-relaxed">
                    {siteConfig.fatwaNotice1}
                  </p>
                </div>
              </div>
            )}

            {siteConfig.fatwaNotice2 && (
              <div className="bg-amber-950/40 border border-amber-500/40 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5">
                <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="text-xs font-bold text-amber-300 block">
                    မဇ်ဟဗ် လမ်းစဉ်သတ်မှတ်ချက်
                  </span>
                  <p className="text-sm sm:text-base font-medium text-amber-100 leading-relaxed">
                    {siteConfig.fatwaNotice2}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. ASK FATWA SECTION */}
      {siteConfig.enableFatwaSubmission ? (
      <section
        id="ask-fatwa-section"
        className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden"
      >
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header of Ask Fatwa Form */}
          <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <FileQuestion className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                    အစ္စလာမ် ဓမ္မသတ် ဖသ်ဝါ မေးမြန်ရန်
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    မေးမြန်းလိုသည့် ဖသ်ဝါ ဓမ္မသတ် မေးခွန်းများကို ဤနေရာတွင် တင်သွင်းမေးမြန်းနိုင်ပါသည်
                  </p>
                </div>
              </div>

              {cleanWhatsapp && siteConfig.enableWhatsappFloat && (
                <a
                  href={`https://wa.me/${cleanWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
                  title="မုဖ်သီထံ WhatsApp ဖြင့် တိုက်ရိုက်မေးမည်"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp ဓမ္မသတ်ရုံး တိုက်ရိုက်မေးမည်</span>
                </a>
              )}
            </div>
          </div>

          {formSubmitted && (
            <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-5 rounded-2xl space-y-3">
              <div className="flex items-center gap-3 text-emerald-900 dark:text-emerald-100">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <h4 className="text-sm sm:text-base font-bold">
                    သင်၏ ဖသ်ဝါ မေးခွန်းကို အောင်မြင်စွာ တင်သွင်းပြီးပါပြီ!
                  </h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">
                    ဒါရုလ်အိဖ်တာအ် ဓမ္မသတ်မှူးများက စိစစ်ပြီး ဟနဖီဖိကဟ်ကျမ်းကိုးနှင့်တကွ ဖြေကြားပေးပါမည်။
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {cleanWhatsapp && siteConfig.enableWhatsappFloat && (
                  <button
                    onClick={handleSendViaWhatsApp}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>မုဖ်သီ WhatsApp သို့ ချက်ချင်းပေးပို့မည်</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setFormSubmitted(false);
                    setFormQuestion('');
                  }}
                  className="px-4 py-2 bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 rounded-xl text-xs font-semibold hover:bg-emerald-50 dark:hover:bg-slate-700 transition-colors"
                >
                  အခြားမေးခွန်း အသစ်မေးမည်
                </button>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleAskFatwaSubmit} className="space-y-5">
            {/* 1. Category Selection */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">
                ၁။ သက်ဆိုင်ရာ ဓမ္မသတ် ကဏ္ဍ ရွေးချယ်ပါ <span className="text-rose-600 dark:text-rose-400">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {(Object.entries(FATWA_CATEGORIES_CONFIG) as [FatwaCategory, typeof FATWA_CATEGORIES_CONFIG[FatwaCategory]][]).map(
                  ([catKey, config]) => {
                    const isSelected = formCategory === catKey;
                    return (
                      <button
                        type="button"
                        key={catKey}
                        onClick={() => setFormCategory(catKey)}
                        className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                          isSelected
                            ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm ring-2 ring-emerald-500/20'
                            : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className={`${isSelected ? 'text-emerald-200' : 'text-emerald-600 dark:text-emerald-400'}`}>
                            {getCategoryIcon(config.iconName)}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-emerald-200" />}
                        </div>
                        <span className="text-xs font-bold leading-tight line-clamp-2">
                          {config.nameMy.replace(' ဆိုင်ရာ ဓမ္မသတ်များ', '')}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* 2. Question Textarea */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">
                ၂။ မေးမြန်းလိုသည့် ဖသ်ဝါ ဓမ္မသတ် မေးခွန်း (ရှင်းလင်းပြည့်စုံစွာ ရေးသားပါ) <span className="text-rose-600 dark:text-rose-400">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={formQuestion}
                onChange={(e) => setFormQuestion(e.target.value)}
                placeholder="ဥပမာ - ခရီးထွက်ရာတွင် မိုင်မည်မျှဝေးပါက ကဆရ်ပြုရမည်နည်း သို့မဟုတ် ရိုဇာထားစဉ် ဆေးထိုးခွင့်ရှိမရှိ ဓမ္မသတ် သိလိုပါသည်..."
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
              />
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>သတိပေးချက် - လင်မယားကွာရှင်းခြင်းနှင့် အမွေဆိုင်ရာကိစ္စများကို ပြင်ပဓမ္မသတ်ရုံးများသို့သာ လူကိုယ်တိုင်သွားရောက် မေးမြန်းရပါမည်။</span>
              </p>
            </div>

            {/* 3. Inquirer Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  မေးမြန်းသူ အမည်
                </label>
                <div className="relative">
                  <input
                    type="text"
                    disabled={isAnonymous}
                    value={isAnonymous ? 'အမည်မဖော်လိုသူ' : formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="ဥပမာ - ကိုမုဟမ္မဒ်"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-500 dark:disabled:text-slate-400"
                  />
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      id="anonCheck"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="w-3.5 h-3.5 rounded accent-emerald-600 cursor-pointer"
                    />
                    <label htmlFor="anonCheck" className="text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      အမည်မဖော်လိုပါ (Anonymous)
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  အဖြေပြန်လည်ပို့ပေးရန် ဖုန်း/WhatsApp
                </label>
                <input
                  type="text"
                  value={formContact}
                  onChange={(e) => setFormContact(e.target.value)}
                  placeholder="09-xxxxxxxxx သို့မဟုတ် WhatsApp"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900"
                />
                <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="contactType"
                      checked={formContactType === 'whatsapp'}
                      onChange={() => setFormContactType('whatsapp')}
                      className="accent-emerald-600"
                    />
                    <span>WhatsApp</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="contactType"
                      checked={formContactType === 'telegram'}
                      onChange={() => setFormContactType('telegram')}
                      className="accent-emerald-600"
                    />
                    <span>Telegram</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="contactType"
                      checked={formContactType === 'phone'}
                      onChange={() => setFormContactType('phone')}
                      className="accent-emerald-600"
                    />
                    <span>ဖုန်းခေါ်ဆိုရန်</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  မြို့နယ် / ဒေသ
                </label>
                <input
                  type="text"
                  value={formCity}
                  onChange={(e) => setFormCity(e.target.value)}
                  placeholder="ဥပမာ - ရန်ကုန်မြို့၊ မန္တလေးမြို့"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>အဟ်လေစွန္နသ်ဝလ်ဂျမာအသ် ဟနဖီလမ်းစဉ်အတိုင်း စိစစ်ဖြေကြားပါသည်</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {cleanWhatsapp && siteConfig.enableWhatsappFloat && (
                  <button
                    type="button"
                    onClick={handleSendViaWhatsApp}
                    disabled={!formQuestion.trim()}
                    className="px-4 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-50"
                    title="မုဖ်သီထံ WhatsApp ဖြင့် တိုက်ရိုက်မေးမည်"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400" />
                    <span>WhatsApp ဖြင့် မေးမည်</span>
                  </button>
                )}

                <button
                  type="submit"
                  disabled={!formQuestion.trim() || isSubmitting}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm transition-all disabled:opacity-50"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{isSubmitting ? 'ပေးပို့နေသည်...' : 'ဖသ်ဝါမေးခွန်း တင်သွင်းမည်'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
      ) : (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl p-5 text-center text-xs sm:text-sm text-amber-900 dark:text-amber-200">
          လက်ရှိတွင် ဖသ်ဝါမေးခွန်းအသစ် တင်သွင်းခြင်းကို Admin မှ ယာယီပိတ်ထားပါသည်။ ဖြေကြားထားပြီးသော ဖသ်ဝါများကို ဆက်လက်ဖတ်ရှုနိုင်ပါသည်။
        </div>
      )}

      {/* 3. ANSWERED FATWAS DISPLAY */}
      <section className="space-y-6">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                ဖြေထားပြီးသော ဓမ္မသတ် ဖသ်ဝါများ
              </h2>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                · {filteredFatwas.length} ခု
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              နမားဇ်၊ ရိုဇာ၊ ဟဂ်ျ၊ ဇကားသ်၊ စီးပွားရောင်းဝယ်ရေးနှင့် အအ်မာလ် ကဏ္ဍအကန့်များအလိုက် ရှာဖွေဖတ်ရှုနိုင်ပါသည်
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => {
                setViewMode('shelves');
                setSelectedCategory('all');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                viewMode === 'shelves' && selectedCategory === 'all'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              အကန့်အလိုက် ကြည့်မည် (Shelves)
            </button>
            {siteConfig.enableTelegramButtons && (
              <a
                href={telegramDbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                title="Telegram Database တွင် ဖသ်ဝါများ ရှာဖွေရန်"
              >
                <Send className="w-3.5 h-3.5 fill-white" />
                <span>Telegram ဓမ္မသတ် Database</span>
              </a>
            )}
          </div>
        </div>

        {/* Search Bar & Category Filter Buttons */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ဖသ်ဝါမေးခွန်းများ၊ ဓမ္မသတ်အဖြေများ၊ ကျမ်းကိုးများ (ဥပမာ - ကဆရ်၊ ရိုဇာပျက်၊ အတိုး၊ ဇကားသ်၊ ဟိန္ဒီယာ)..."
              className="w-full pl-11 pr-24 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                ရှင်းလင်းမည်
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pb-1">
            <button
              onClick={() => {
                setSelectedCategory('all');
                setViewMode('shelves');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                selectedCategory === 'all'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              ကဏ္ဍအားလုံး ({fatwas.length})
            </button>

            {(Object.entries(FATWA_CATEGORIES_CONFIG) as [FatwaCategory, typeof FATWA_CATEGORIES_CONFIG[FatwaCategory]][]).map(
              ([catKey, config]) => {
                const count = fatwas.filter((f) => f.category === catKey).length;
                const isSelected = selectedCategory === catKey;
                return (
                  <button
                    key={catKey}
                    onClick={() => {
                      setSelectedCategory(catKey);
                      setViewMode('single_category');
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 border flex items-center gap-1.5 transition-all ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{config.nameMy.replace(' ဆိုင်ရာ ဓမ္မသတ်များ', '')}</span>
                    <span className={`text-xs tabular-nums ${isSelected ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'}`}>
                      ({count})
                    </span>
                  </button>
                );
              }
            )}
          </div>
        </div>

        {/* 4. FATWAS RENDERING */}
        {filteredFatwas.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 space-y-3">
            <BookOpen className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              ကိုက်ညီသော ဖသ်ဝါ ဓမ္မသတ် မတွေ့ရှိပါ
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              အကယ်၍ သင်သိလိုသော အကြောင်းအရာအတွက် ဓမ္မသတ်အဖြေ မရှိသေးပါက အထက်ပါမေးခွန်းမေးမြန်းလွှာတွင် မေးမြန်းနိုင်ပါသည်။
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm"
            >
              ရှာဖွေမှု အားလုံးပြန်ပြမည်
            </button>
          </div>
        ) : viewMode === 'shelves' && selectedCategory === 'all' ? (
          <div className="space-y-8">
            {(Object.entries(FATWA_CATEGORIES_CONFIG) as [FatwaCategory, typeof FATWA_CATEGORIES_CONFIG[FatwaCategory]][]).map(
              ([catKey, config]) => {
                const catFatwas = categorizedFatwasMap[catKey] || [];
                if (catFatwas.length === 0) return null;

                return (
                  <div
                    key={catKey}
                    className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden space-y-5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          {getCategoryIcon(config.iconName)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                              {config.nameMy}
                            </h3>
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                              · {catFatwas.length} ခု
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {config.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        <button
                          onClick={() => {
                            setSelectedCategory(catKey);
                            setViewMode('single_category');
                          }}
                          className="px-3.5 py-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <span>ဤအကန့်သီးသန့်ကြည့်မည်</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      {catFatwas.map((item) => (
                        <FatwaCard
                          key={item.id}
                          fatwa={item}
                          isExpanded={expandedFatwaId === item.id}
                          isCopied={copiedFatwaId === item.id}
                          onToggleExpand={() =>
                            setExpandedFatwaId(expandedFatwaId === item.id ? null : item.id)
                          }
                          onOpenModal={() => setActiveModalFatwaId(item.id)}
                          onCopy={() => handleCopyAnswer(item)}
                          telegramDbUrl={telegramDbUrl}
                          showTelegram={siteConfig.enableTelegramButtons}
                        />
                      ))}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredFatwas.map((item) => (
              <FatwaCard
                key={item.id}
                fatwa={item}
                isExpanded={expandedFatwaId === item.id}
                isCopied={copiedFatwaId === item.id}
                onToggleExpand={() =>
                  setExpandedFatwaId(expandedFatwaId === item.id ? null : item.id)
                }
                onOpenModal={() => setActiveModalFatwaId(item.id)}
                onCopy={() => handleCopyAnswer(item)}
                telegramDbUrl={telegramDbUrl}
                showTelegram={siteConfig.enableTelegramButtons}
              />
            ))}
          </div>
        )}
      </section>

      {/* 5. RECENTLY ASKED QUESTIONS LOG */}
      {submittedList.length > 0 && (
        <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                မကြာသေးမီက မေးမြန်းထားသော ဖသ်ဝါမေးခွန်းများ
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              တင်သွင်းထားပြီး: {submittedList.length} ခု
            </span>
          </div>

          <div className="space-y-3">
            {submittedList.map((item) => {
              const isAnswered = item.status === 'answered' || !!item.answerText;
              const isExpanded = expandedInquiryId === item.id;

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition-all text-xs ${
                    isAnswered
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/80'
                      : 'bg-slate-50 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {FATWA_CATEGORIES_CONFIG[item.category]?.nameMy || item.category}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                          ရက်စွဲ: {item.submittedAt}
                        </span>
                        <span className="text-slate-300 dark:text-slate-700">·</span>
                        {isAnswered ? (
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>မုဖ်သီ ဖြေကြားပြီး</span>
                          </span>
                        ) : (
                          <span className="text-amber-700 dark:text-amber-400 font-semibold">
                            မုဖ်သီထံ စိစစ်ဆဲ
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                        {item.question}
                      </p>
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        မေးမြန်းသူ: {item.inquirerName} {item.city ? `(${item.city})` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.answerText && (
                        <button
                          onClick={() => setExpandedInquiryId(isExpanded ? null : item.id)}
                          className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl font-semibold flex items-center gap-1 shadow-sm transition-all"
                        >
                          <span>{isExpanded ? 'အဖြေ ဝှက်မည်' : 'ဓမ္မသတ် အဖြေတော် ဖတ်မည်'}</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      )}

                      {cleanWhatsapp && siteConfig.enableWhatsappFloat && (
                        <a
                          href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                            `မေးမြန်းထားသော ဖသ်ဝါမေးခွန်း အခြေအနေစုံစမ်းရန်:\n${item.question}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-2 bg-white dark:bg-slate-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-700 rounded-xl font-semibold border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5 transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>မေးမြန်းမည်</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {isExpanded && item.answerText && (
                    <div className="mt-3.5 pt-3.5 border-t border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 rounded-xl p-4 space-y-2 text-xs sm:text-sm">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                        <span className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 text-xs sm:text-sm">
                          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span>ဒါရုလ်အိဖ်တာအ် တရားဝင် ဓမ္မသတ် အဖြေတော်</span>
                        </span>
                        {item.answeredAt && (
                          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            ရက်စွဲ: {item.answeredAt}
                          </span>
                        )}
                      </div>
                      <p className="whitespace-pre-line leading-relaxed font-burmese text-slate-800 dark:text-slate-200">
                        {item.answerText}
                      </p>
                      <div className="pt-2 text-xs text-slate-600 dark:text-slate-400 space-y-1 border-t border-slate-100 dark:border-slate-800 font-medium">
                        <div><strong>ကျမ်းကိုး:</strong> {item.kitabReference || 'ဟနဖီ ဖိကဟ်ကျမ်းဂန်များ'}</div>
                        <div><strong>ဖြေကြားသူ:</strong> {item.scholarName || 'ဒါရုလ်အိဖ်တာအ် ဓမ္မသတ်အဖွဲ့'}</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Detail Modal */}
      <FatwaDetailModal
        fatwa={activeModalFatwa}
        isOpen={!!activeModalFatwa}
        onClose={() => setActiveModalFatwaId(null)}
        telegramDbUrl={telegramDbUrl}
      />
    </div>
  );
};

// COMPACT / ACCORDION FATWA CARD
interface FatwaCardProps {
  fatwa: FatwaItem;
  isExpanded: boolean;
  isCopied: boolean;
  onToggleExpand: () => void;
  onOpenModal: () => void;
  onCopy: () => void;
  telegramDbUrl: string;
  showTelegram: boolean;
}

const FatwaCard: React.FC<FatwaCardProps> = ({
  fatwa,
  isExpanded,
  isCopied,
  onToggleExpand,
  onOpenModal,
  onCopy,
  telegramDbUrl,
  showTelegram,
}) => {
  return (
    <div className="bg-slate-50/50 dark:bg-slate-950/60 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:border-emerald-400/70 dark:hover:border-emerald-500/60 hover:bg-white dark:hover:bg-slate-900 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4">
      <div>
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pb-2.5 mb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums">
              {fatwa.fatwaNumber}
            </span>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>စိစစ်ပြီး</span>
            </span>
          </div>

          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {fatwa.answeredDate}
          </span>
        </div>

        <h4
          onClick={onOpenModal}
          className="text-base font-bold text-slate-900 dark:text-slate-100 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer leading-[1.6] mb-2"
        >
          {fatwa.question}
        </h4>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3">
          {fatwa.answerSummary}
        </p>

        {isExpanded && (
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line border border-slate-200 dark:border-slate-800">
              {fatwa.answerDetail}
            </div>

            <div className="text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
              <span className="font-bold text-slate-900 dark:text-slate-100">ကျမ်းကိုး: </span>
              <span>{fatwa.kitabReference}</span>
            </div>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={onOpenModal}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>အပြည့်အစုံဖတ်မည်</span>
          </button>

          <button
            onClick={onToggleExpand}
            className="px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold flex items-center gap-1 transition-colors"
          >
            {isExpanded ? (
              <>
                <span>ခေါက်သိမ်းမည်</span>
                <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <span>အမြန်ကြည့်</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onCopy}
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            title="အဖြေ ကူးယူမည်"
          >
            {isCopied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          {showTelegram && (
            <a
              href={telegramDbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/60 rounded-lg transition-colors"
              title="Telegram Database တွင် ကြည့်မည်"
            >
              <Send className="w-4 h-4 fill-current" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
