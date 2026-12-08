import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  BookOpen,
  Copy,
  Check,
  Share2,
  Send,
  Calendar,
  User,
  MapPin,
  ExternalLink,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { FatwaItem } from '../types';
import { FATWA_CATEGORIES_CONFIG, MANDATORY_FATWA_NOTICES } from '../data/fatwaData';

interface FatwaDetailModalProps {
  fatwa: FatwaItem | null;
  isOpen: boolean;
  onClose: () => void;
  telegramDbUrl: string;
}

export const FatwaDetailModal: React.FC<FatwaDetailModalProps> = ({
  fatwa,
  isOpen,
  onClose,
  telegramDbUrl,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !fatwa) return null;

  const categoryConfig = FATWA_CATEGORIES_CONFIG[fatwa.category];

  const handleCopy = () => {
    const textToCopy = `[${fatwa.fatwaNumber}] - ${categoryConfig.nameMy}\n\nမေးခွန်း:\n${fatwa.question}\n\nဓမ္မသတ်အဖြေ:\n${fatwa.answerDetail}\n\nကျမ်းကိုးအထောက်အထား:\n${fatwa.kitabReference}\n\nဖြေကြားသူ: ${fatwa.scholarName} (${fatwa.scholarTitle})\nအစ္စလာမ့် သုတေသန အကယ်ဒမီ (IRA)`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${fatwa.fatwaNumber} - ${categoryConfig.nameMy}`,
        text: `${fatwa.question}\n\n${fatwa.answerSummary}`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl my-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden font-burmese text-slate-900 dark:text-slate-100 flex flex-col max-h-[92vh]">
        {/* Header Bar */}
        <div className="bg-[#0B1917] text-slate-100 px-5 sm:px-6 py-4 flex items-center justify-between border-b border-emerald-950 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-bold text-emerald-300 tabular-nums">
                  {fatwa.fatwaNumber}
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-slate-300 font-medium">
                  {categoryConfig?.nameMy}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-bold text-white mt-0.5">
                အစ္စလာမ့် ဓမ္မသတ် ဖသ်ဝါ အတည်ပြုချက်
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-300 hover:text-white rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
            title="ပိတ်မည်"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50 dark:bg-slate-950">
          {/* Hanafi Mazhab Warning Notice Banner */}
          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 rounded-2xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-200 leading-relaxed font-medium">
              {MANDATORY_FATWA_NOTICES.hanafiWarningNotice}
            </div>
          </div>

          {/* Question Box */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                {fatwa.questionerName && (
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>မေးမြန်းသူ: {fatwa.questionerName}</span>
                  </span>
                )}
                {fatwa.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{fatwa.location}</span>
                  </span>
                )}
              </div>
              <span className="flex items-center gap-1 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>ရက်စွဲ: {fatwa.askedDate}</span>
              </span>
            </div>

            <div className="flex items-start gap-3">
              <span className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold shrink-0 mt-0.5">
                မေးခွန်း
              </span>
              <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                {fatwa.question}
              </p>
            </div>
          </div>

          {/* Answer Box */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-emerald-200 dark:border-emerald-800/80 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-bold shrink-0">
                  ဓမ္မသတ်အဖြေ
                </span>
                <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>အကယ်ဒမီ ဓမ္မသတ်အဖွဲ့ စိစစ်အတည်ပြုပြီး</span>
                </span>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                အဖြေထုတ်ပြန်သည့်ရက်: {fatwa.answeredDate}
              </span>
            </div>

            {/* Answer Detail */}
            <div className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line font-normal">
              {fatwa.answerDetail}
            </div>

            {/* Arabic Reference Quotation if present */}
            {fatwa.arabicReference && (
              <div className="bg-[#0B1917] text-slate-100 p-4 rounded-xl border border-emerald-950 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-emerald-300 pb-1.5 border-b border-white/10 font-sans">
                  <span>الأدلة الشرعية من كتب الفقه الحنفي (Arabic Kitab Text)</span>
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <p className="font-arabic text-base sm:text-lg text-right leading-loose pt-1 text-slate-50">
                  {fatwa.arabicReference}
                </p>
              </div>
            )}

            {/* Kitab Citation Reference */}
            <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  ကျမ်းကိုး အထောက်အထား (Kitab Reference):
                </span>
                <span className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-medium">
                  {fatwa.kitabReference}
                </span>
              </div>
            </div>

            {/* Mufti Details */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200">ဖြေကြားအတည်ပြုသူ: </span>
                <span>{fatwa.scholarName} ({fatwa.scholarTitle})</span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                ဖတ်ရှုပြီးကြိမ်: {fatwa.viewsCount.toLocaleString()} ကြိမ်
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-100 dark:bg-slate-900 px-5 sm:px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3.5 py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
              <span>{copied ? 'ကူးယူပြီးပါပြီ' : 'ဓမ္မသတ်အဖြေ ကူးယူမည်'}</span>
            </button>

            <button
              onClick={handleShare}
              className="px-3.5 py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Share2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>မျှဝေမည်</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={telegramDbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Send className="w-3.5 h-3.5 fill-white" />
              <span>Telegram Database တွင် ကြည့်မည်</span>
              <ExternalLink className="w-3 h-3 ml-0.5" />
            </a>

            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition-colors"
            >
              ပိတ်မည်
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
