import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  BookOpen,
  MessageCircle,
  Copy,
  Check,
  Type,
  Calendar,
  User,
  ShieldCheck,
  FileText,
  Send,
  Link2,
} from 'lucide-react';
import { Paper } from '../types';
import { CATEGORIES_CONFIG, DEFAULT_TELEGRAM_DB_URL } from '../data/initialData';

interface PaperReaderModalProps {
  paper: Paper | null;
  onClose: () => void;
  onOpenAdminInquiry: (paper: Paper) => void;
  onPaperDownloaded?: (paperId: string) => void;
  onOpenTelegramPostLink?: (paper: Paper) => void;
  telegramDbUrl?: string;
  isDarkMode?: boolean;
}

export const PaperReaderModal: React.FC<PaperReaderModalProps> = ({
  paper,
  onClose,
  onOpenAdminInquiry,
  onPaperDownloaded,
  onOpenTelegramPostLink,
  telegramDbUrl,
  isDarkMode = false,
}) => {
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [readingTheme, setReadingTheme] = useState<'white' | 'slate' | 'sepia' | 'dark'>(
    isDarkMode ? 'dark' : 'white'
  );
  const [copiedCitation, setCopiedCitation] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    setReadingTheme(isDarkMode ? 'dark' : 'white');
  }, [isDarkMode]);

  if (!paper) return null;

  const categoryMeta = CATEGORIES_CONFIG[paper.category];

  const handleCopyCitation = () => {
    try {
      const citation = `${paper.author} (${paper.publicationYear}). "${paper.title}". Islamic Research Academy, Ref: ${paper.referenceNumber}.`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(citation);
      }
    } catch (e) {
      console.error(e);
    }
    setCopiedCitation(true);
    setTimeout(() => setCopiedCitation(false), 2500);
  };

  const handleSimulatedDownload = () => {
    if (onPaperDownloaded) {
      onPaperDownloaded(paper.id);
    }
    setDownloadSuccess(true);
    const blob = new Blob([paper.fullContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${paper.referenceNumber}_${paper.title.substring(0, 25)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setTimeout(() => setDownloadSuccess(false), 3500);
  };

  const getBodyFontClass = () => {
    switch (paper.language) {
      case 'urdu':
        return 'font-urdu leading-loose';
      case 'arabic':
        return 'font-arabic leading-relaxed text-right';
      case 'english':
        return 'font-scholarly leading-relaxed';
      case 'myanmar':
      default:
        return 'font-burmese leading-[1.9]';
    }
  };

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'sm':
        return 'text-sm sm:text-base';
      case 'lg':
        return 'text-lg sm:text-xl';
      case 'base':
      default:
        return 'text-base sm:text-lg';
    }
  };

  const getThemeClasses = () => {
    switch (readingTheme) {
      case 'slate':
        return {
          bg: 'bg-slate-50 text-slate-900',
          header: 'bg-white border-b border-slate-200',
          footer: 'bg-white border-t border-slate-200',
          abstract: 'bg-white border border-slate-200 text-slate-700',
          muted: 'text-slate-500',
          border: 'border-slate-200',
        };
      case 'sepia':
        return {
          bg: 'bg-[#FBF8F3] text-stone-900',
          header: 'bg-[#F3EEE6] border-b border-stone-200',
          footer: 'bg-[#F3EEE6] border-t border-stone-200',
          abstract: 'bg-white/80 border border-stone-200 text-stone-700',
          muted: 'text-stone-500',
          border: 'border-stone-200',
        };
      case 'dark':
        return {
          bg: 'bg-slate-900 text-slate-100',
          header: 'bg-slate-950 border-b border-slate-800',
          footer: 'bg-slate-950 border-t border-slate-800',
          abstract: 'bg-slate-800/70 border border-slate-700 text-slate-200',
          muted: 'text-slate-400',
          border: 'border-slate-800',
        };
      case 'white':
      default:
        return {
          bg: 'bg-white text-slate-900',
          header: 'bg-slate-50 border-b border-slate-200',
          footer: 'bg-slate-50 border-t border-slate-200',
          abstract: 'bg-emerald-50/60 border border-emerald-200/80 text-slate-700',
          muted: 'text-slate-500',
          border: 'border-slate-200',
        };
    }
  };

  const themeClasses = getThemeClasses();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/65 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 md:p-6 animate-fade-in">
      <div className={`relative w-full max-w-4xl rounded-2xl shadow-2xl border flex flex-col max-h-[92vh] overflow-hidden transition-colors ${themeClasses.border} ${themeClasses.bg}`}>
        {/* Modal Header */}
        <div className={`px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 ${themeClasses.header}`}>
          <div className="flex items-center gap-2.5 truncate">
            <div className="p-1.5 bg-emerald-500/15 rounded-lg text-emerald-500">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="truncate">
              <span className="text-xs font-mono font-bold text-emerald-500 tabular-nums">
                {paper.referenceNumber}
              </span>
              <span className="mx-2 text-slate-400">·</span>
              <span className={`text-xs font-burmese ${themeClasses.muted}`}>
                {categoryMeta?.nameMy || 'စာတမ်းမော်ကွန်း'}
              </span>
            </div>
          </div>

          {/* Quick Reader Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Font Size Selector */}
            <div
              className={`flex items-center rounded-lg p-0.5 border ${
                readingTheme === 'dark'
                  ? 'bg-slate-800 border-slate-700'
                  : 'bg-slate-200/60 border-slate-300/60'
              }`}
            >
              <button
                onClick={() => setFontSize('sm')}
                className={`px-2 py-0.5 text-xs font-bold rounded ${
                  fontSize === 'sm'
                    ? 'bg-emerald-600 text-white'
                    : readingTheme === 'dark'
                    ? 'text-slate-200 hover:bg-slate-700'
                    : 'text-slate-700'
                }`}
                title="Small Font"
              >
                A-
              </button>
              <button
                onClick={() => setFontSize('base')}
                className={`px-2 py-0.5 text-xs font-bold rounded ${
                  fontSize === 'base'
                    ? 'bg-emerald-600 text-white'
                    : readingTheme === 'dark'
                    ? 'text-slate-200 hover:bg-slate-700'
                    : 'text-slate-700'
                }`}
                title="Normal Font"
              >
                A
              </button>
              <button
                onClick={() => setFontSize('lg')}
                className={`px-2 py-0.5 text-xs font-bold rounded ${
                  fontSize === 'lg'
                    ? 'bg-emerald-600 text-white'
                    : readingTheme === 'dark'
                    ? 'text-slate-200 hover:bg-slate-700'
                    : 'text-slate-700'
                }`}
                title="Large Font"
              >
                A+
              </button>
            </div>

            {/* Reading Background Color Switcher */}
            <div
              className={`hidden sm:flex items-center gap-1.5 rounded-lg p-1 border ${
                readingTheme === 'dark'
                  ? 'bg-slate-800 border-slate-700'
                  : 'bg-slate-200/60 border-slate-300/60'
              }`}
            >
              <button
                onClick={() => setReadingTheme('white')}
                className={`w-5 h-5 rounded-full bg-white border ${readingTheme === 'white' ? 'ring-2 ring-emerald-600' : 'border-slate-300'}`}
                title="Clean White"
              />
              <button
                onClick={() => setReadingTheme('slate')}
                className={`w-5 h-5 rounded-full bg-slate-100 border ${readingTheme === 'slate' ? 'ring-2 ring-emerald-600' : 'border-slate-300'}`}
                title="Soft Slate"
              />
              <button
                onClick={() => setReadingTheme('sepia')}
                className={`w-5 h-5 rounded-full bg-[#FBF8F3] border ${readingTheme === 'sepia' ? 'ring-2 ring-emerald-600' : 'border-stone-300'}`}
                title="Warm Paper"
              />
              <button
                onClick={() => setReadingTheme('dark')}
                className={`w-5 h-5 rounded-full bg-slate-900 border ${readingTheme === 'dark' ? 'ring-2 ring-emerald-500' : 'border-slate-500'}`}
                title="Dark Slate"
              />
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className={`p-1.5 rounded-lg transition-colors ${
                readingTheme === 'dark'
                  ? 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  : 'text-slate-500 hover:bg-slate-200/60 hover:text-slate-900'
              }`}
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="overflow-y-auto px-5 sm:px-8 md:px-12 py-7 flex-1">
          {/* Paper Title Banner */}
          <div className={`mb-7 pb-6 border-b text-center ${themeClasses.border}`}>
            <div className="font-arabic text-sm text-emerald-600 mb-2 tracking-widest">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>

            <h1
              className={`text-2xl sm:text-3xl font-bold mb-3 leading-[1.55] ${
                paper.language === 'urdu'
                  ? 'font-urdu'
                  : paper.language === 'arabic'
                  ? 'font-arabic'
                  : paper.language === 'english'
                  ? 'font-scholarly'
                  : 'font-burmese'
              }`}
            >
              {paper.title}
            </h1>

            {paper.titleOriginalScript && paper.titleOriginalScript !== paper.title && (
              <h2 className={`text-base sm:text-lg mb-4 font-arabic ${themeClasses.muted}`}>
                {paper.titleOriginalScript}
              </h2>
            )}

            {/* Author info & Metadata */}
            <div className={`flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-burmese mb-3 ${themeClasses.muted}`}>
              <span className="font-semibold flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-emerald-600" />
                {paper.author}
              </span>
              <span>·</span>
              <span>{paper.authorTitle}</span>
              <span>·</span>
              <span className="flex items-center gap-1 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                {paper.publicationYear}
              </span>
            </div>

            <div className={`inline-flex items-center gap-1.5 text-xs ${themeClasses.muted}`}>
              <Type className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                စာမူအသုံးပြုပုံစံ:{' '}
                {paper.language === 'urdu'
                  ? 'Jameel Noori Nastaleeq (Urdu)'
                  : paper.language === 'arabic'
                  ? 'Al Qalam Arabic Font'
                  : paper.language === 'english'
                  ? 'Scholarly English Typography'
                  : 'Myanmar Pyu Unicode'}
              </span>
            </div>
          </div>

          {/* Abstract Highlight Box */}
          <div className={`rounded-2xl p-5 mb-8 font-burmese ${themeClasses.abstract}`}>
            <h4 className={`text-xs tracking-wide font-bold mb-2 flex items-center gap-1.5 ${readingTheme === 'dark' ? 'text-emerald-400' : 'text-emerald-700'}`}>
              <ShieldCheck className="w-4 h-4" /> စာတမ်းအကျဉ်းချုပ် (Abstract)
            </h4>
            <p className="text-sm leading-relaxed">
              {paper.abstract}
            </p>
          </div>

          {/* Main Full Text Content */}
          <article className={`space-y-4 whitespace-pre-line max-w-prose mx-auto ${getBodyFontClass()} ${getFontSizeClass()}`}>
            {paper.fullContent}
          </article>

          {/* Citation & Rights Box */}
          <div className={`mt-10 pt-6 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs ${themeClasses.border} ${themeClasses.muted}`}>
            <div>
              <div className="font-semibold mb-1">Academy Citation Ref:</div>
              <code className={`bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20 font-mono tabular-nums ${readingTheme === 'dark' ? 'text-emerald-300' : 'text-emerald-700'}`}>
                {paper.referenceNumber}
              </code>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCitation}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 font-medium font-burmese transition-colors ${readingTheme === 'dark' ? 'text-emerald-300' : 'text-emerald-700'}`}
              >
                {copiedCitation ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>ကိုးကားကူးယူပြီး</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>ကိုးကားကူးမည် (Citation)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer with Actions */}
        <div className={`px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 ${themeClasses.footer}`}>
          <div className={`text-xs font-burmese flex items-center gap-2 tabular-nums ${themeClasses.muted}`}>
            <FileText className="w-4 h-4 text-emerald-500" />
            <span>စာမျက်နှာ {paper.pages} မျက်နှာ ({paper.fileSize})</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenTelegramPostLink && (
              <button
                onClick={() => onOpenTelegramPostLink(paper)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium font-burmese border shadow-sm transition-all ${
                  readingTheme === 'dark'
                    ? 'bg-sky-950/60 hover:bg-sky-900/70 text-sky-300 border-sky-800'
                    : 'bg-sky-50 hover:bg-sky-100 text-sky-700 border-sky-200'
                }`}
                title="Telegram Post & Web တိုက်ရိုက်လင့်ခ် ထုတ်ယူရန်"
              >
                <Link2 className="w-4 h-4 text-sky-500" />
                <span className="hidden sm:inline">Telegram Link ထုတ်ရန်</span>
              </button>
            )}

            <a
              href={paper.telegramLink || telegramDbUrl || DEFAULT_TELEGRAM_DB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs sm:text-sm font-medium font-burmese shadow-sm transition-all"
            >
              <Send className="w-4 h-4 fill-white" />
              <span>{paper.telegramLink ? 'Telegram Post ဖွင့်မည်' : 'Telegram Channel သို့ သွားမည်'}</span>
            </a>

            <button
              onClick={() => onOpenAdminInquiry(paper)}
              className="flex items-center gap-2 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs sm:text-sm font-medium font-burmese shadow-sm transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Admin မေးမည်</span>
            </button>

            <button
              onClick={handleSimulatedDownload}
              className="flex items-center gap-2 px-3.5 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs sm:text-sm font-medium font-burmese border border-transparent dark:border-slate-700 shadow-sm transition-all"
            >
              <Download className="w-4 h-4" />
              <span>{downloadSuccess ? 'ဒေါင်းလုဒ်ပြီးပါပြီ ✓' : `ဒေါင်းလုဒ် (${paper.fileFormat})`}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
