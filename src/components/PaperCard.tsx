import React from 'react';
import {
  BookOpen,
  Download,
  Eye,
  FileText,
  Bookmark,
  BookmarkCheck,
  CheckCircle,
  MessageCircle,
  Send,
  ExternalLink,
  Link2,
} from 'lucide-react';
import { Paper } from '../types';
import { CATEGORIES_CONFIG } from '../data/initialData';

interface PaperCardProps {
  paper: Paper;
  isBookmarked: boolean;
  onToggleBookmark: (paperId: string) => void;
  onOpenReader: (paper: Paper) => void;
  onOpenAdminInquiry: (paper: Paper) => void;
  onOpenTelegram: (paper: Paper) => void;
  onOpenTelegramPostLink?: (paper: Paper) => void;
  telegramDbUrl?: string;
}

export const PaperCard: React.FC<PaperCardProps> = ({
  paper,
  isBookmarked,
  onToggleBookmark,
  onOpenReader,
  onOpenAdminInquiry,
  onOpenTelegram,
  onOpenTelegramPostLink,
  telegramDbUrl,
}) => {
  const targetTelegramUrl = paper.telegramLink || telegramDbUrl || 'https://t.me/IslamicResearchAcademy_DB';
  const categoryMeta = CATEGORIES_CONFIG[paper.category] || {
    nameMy: paper.category,
    nameEn: paper.category,
  };

  const getLanguageDetails = () => {
    switch (paper.language) {
      case 'urdu':
        return {
          label: 'اردو · Urdu',
          accentText: 'text-amber-700',
          titleFont: 'font-urdu text-xl text-slate-900',
          fontName: 'Jameel Noori Nastaleeq',
        };
      case 'arabic':
        return {
          label: 'العربية · Arabic',
          accentText: 'text-emerald-700',
          titleFont: 'font-arabic text-xl font-bold text-slate-900',
          fontName: 'Al Qalam Font',
        };
      case 'english':
        return {
          label: 'English',
          accentText: 'text-slate-600',
          titleFont: 'font-scholarly text-lg font-semibold text-slate-900',
          fontName: 'Scholarly Serif',
        };
      case 'myanmar':
      default:
        return {
          label: 'မြန်မာဘာသာ',
          accentText: 'text-emerald-700',
          titleFont: 'font-burmese text-lg font-bold text-slate-900',
          fontName: 'Myanmar Pyu',
        };
    }
  };

  const langDetails = getLanguageDetails();

  const handleCardClick = () => {
    onOpenTelegram(paper);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group w-full min-w-0 bg-white rounded-2xl border border-slate-200 hover:border-emerald-500/60 hover:shadow-xl transition-all duration-200 flex flex-col justify-between overflow-hidden relative cursor-pointer"
      title="ဤစာအုပ်အား နှိပ်လိုက်ပါက Telegram Database စာအုပ်ဖိုင်သို့ တိုက်ရိုက်ရောက်ရှိပါမည်"
    >
      {/* Top sleek emerald-to-sky accent strip */}
      <div className="h-1 w-full bg-gradient-to-r from-emerald-600 via-teal-500 to-sky-500"></div>

      <div className="p-5 flex-1 flex flex-col min-w-0">
        {/* Clean Editorial Metadata Row (Zero-Pill discipline) */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs min-w-0">
            <span className="font-burmese font-semibold text-emerald-700">
              {categoryMeta.nameMy}
            </span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span
              className={`font-medium ${langDetails.accentText}`}
              title={`Script Font: ${langDetails.fontName}`}
            >
              {langDetails.label}
            </span>
            {paper.isVerifiedByAcademy && (
              <>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium font-burmese">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  အတည်ပြုပြီး
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleBookmark(paper.id);
              }}
              className={`p-1.5 rounded-lg transition-colors ${
                isBookmarked
                  ? 'text-emerald-700 bg-emerald-50'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
              }`}
              title={isBookmarked ? 'သိမ်းဆည်းထားပြီး' : 'စာတမ်းသိမ်းဆည်းရန်'}
              aria-label="Bookmark"
            >
              {isBookmarked ? (
                <BookmarkCheck className="w-4 h-4 fill-emerald-600 text-emerald-600" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Paper Title */}
        <h3
          className={`group-hover:text-emerald-700 transition-colors line-clamp-2 mb-2 leading-[1.6] ${langDetails.titleFont}`}
        >
          {paper.title}
        </h3>

        {/* Direct Telegram subtle indicator */}
        <div className="mb-2.5 inline-flex items-center gap-1.5 text-[11px] text-sky-700 font-medium font-burmese w-fit">
          <Send className="w-3 h-3 text-sky-600" />
          <span>{paper.telegramLink ? 'TG Post ချိတ်ဆက်ပြီး · တန်းဖွင့်ရန်နှိပ်ပါ' : 'Telegram Database သို့ တန်းသွားရန် နှိပ်ပါ'}</span>
        </div>

        {/* Original Script if available */}
        {paper.titleOriginalScript && paper.titleOriginalScript !== paper.title && (
          <div
            className={`text-xs text-slate-500 mb-2 line-clamp-1 ${
              paper.language === 'arabic'
                ? 'font-arabic'
                : paper.language === 'urdu'
                ? 'font-urdu'
                : 'font-scholarly'
            }`}
          >
            {paper.titleOriginalScript}
          </div>
        )}

        {/* Author / Scholar */}
        <div className="flex items-center gap-2 mb-2.5 text-xs sm:text-sm text-slate-700">
          <span className="font-semibold font-burmese">{paper.author}</span>
          {paper.authorTitle && (
            <span className="text-[11px] text-slate-500 truncate">
              ({paper.authorTitle})
            </span>
          )}
        </div>

        {/* Abstract */}
        <p className="text-xs sm:text-sm text-slate-600 font-burmese leading-relaxed line-clamp-3 mb-4 flex-1">
          {paper.abstract}
        </p>

        {/* Quiet Inline Tags */}
        {paper.tags && paper.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-3 text-[11px] text-slate-500 font-burmese">
            {paper.tags.slice(0, 3).map((tag, idx) => (
              <span key={idx}>#{tag}</span>
            ))}
            {paper.tags.length > 3 && (
              <span className="text-slate-400">+{paper.tags.length - 3}</span>
            )}
          </div>
        )}

        {/* Metadata Footer */}
        <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between tabular-nums">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              {paper.pages} မျက်နှာ
            </span>
            <span className="flex items-center gap-1">
              <Download className="w-3.5 h-3.5 text-slate-400" />
              {paper.fileSize}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1" title="ဖတ်ရှုသူအရေအတွက်">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              {paper.readCount.toLocaleString()}
            </span>
            <span className="text-slate-300">·</span>
            <span>{paper.publicationYear}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons Bar */}
      <div
        className="bg-slate-50/80 px-4 py-3 border-t border-slate-100 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <a
          href={targetTelegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="flex-1 min-w-[160px] flex items-center justify-center gap-1.5 py-2.5 px-3 bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white rounded-xl text-xs sm:text-sm font-burmese font-semibold shadow-sm transition-all group/btn whitespace-nowrap"
          title={
            paper.telegramLink
              ? 'Telegram Channel ရှိ ဤစာအုပ်ပို့စ်သို့ တိုက်ရိုက်ရောက်ရှိပါမည်'
              : 'Telegram Channel သို့ တိုက်ရိုက်ရောက်ရှိပါမည်'
          }
        >
          <Send className="w-4 h-4 fill-white text-white shrink-0" />
          <span className="truncate">{paper.telegramLink ? 'Telegram Post သို့' : 'Telegram Channel သို့'}</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
        </a>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenReader(paper);
          }}
          className="p-2.5 bg-white hover:bg-slate-100 text-slate-700 hover:text-emerald-700 rounded-xl border border-slate-200 transition-colors"
          title="ဝဘ်ဆိုက်ပေါ်တွင် အမြန်ဖတ်ရှုရန် (Web Preview)"
          aria-label="Web Preview"
        >
          <BookOpen className="w-4 h-4" />
        </button>

        {onOpenTelegramPostLink && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenTelegramPostLink(paper);
            }}
            className="p-2.5 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-xl border border-sky-200 transition-colors"
            title="Telegram Post & Web တိုက်ရိုက်လင့်ခ် ထုတ်ယူရန်"
            aria-label="Telegram Post & Web Link"
          >
            <Link2 className="w-4 h-4" />
          </button>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenAdminInquiry(paper);
          }}
          className="p-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl transition-colors"
          title="ဤစာတမ်းနှင့်ပတ်သက်၍ Admin အား WhatsApp ဖြင့် မေးရန်"
          aria-label="WhatsApp Inquiry"
        >
          <MessageCircle className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
