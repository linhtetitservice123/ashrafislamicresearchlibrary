import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  BookOpen,
  PlusCircle,
  Trash2,
  Edit,
  ExternalLink,
  Send,
  Users,
  CheckCircle2,
  Search,
  X,
  AlertTriangle,
  Eye,
  LogOut,
  Sparkles,
  Link2,
  MessageCircle,
  Phone,
  Clock,
  UserPlus,
  Mail,
  Shield,
  UserCheck,
  Sliders,
  Radio,
  BookMarked,
} from 'lucide-react';
import {
  Paper,
  PaperCategory,
  LanguageType,
  UserSubmittedFatwa,
  AdminContact,
  AdminUser,
  SiteConfig,
  FatwaItem,
} from '../types';
import { CATEGORIES_CONFIG, SAMPLE_TEMPLATE_PAPER } from '../data/initialData';
import { OWNER_ADMIN_EMAIL } from '../lib/firebase';
import { AdminSystemControlTab } from './AdminSystemControlTab';
import { AdminPublishedFatwasManager } from './AdminPublishedFatwasManager';

interface AdminPanelProps {
  papers: Paper[];
  onSavePaper: (paper: Paper) => Promise<void> | void;
  onDeletePaper: (paperId: string) => Promise<void> | void;
  onUpdateTelegramLink: (paperId: string, link: string) => Promise<void> | void;
  telegramDbUrl: string;
  onSaveTelegramDbUrl: (newUrl: string) => Promise<void> | void;
  teamMembers: AdminContact[];
  onSaveTeamMember: (member: AdminContact) => Promise<void> | void;
  onDeleteTeamMember: (memberId: string) => Promise<void> | void;
  userFatwas: UserSubmittedFatwa[];
  onUpdateFatwaStatus: (id: string, status: 'pending' | 'answered') => Promise<void> | void;
  onAnswerFatwa?: (
    id: string,
    answerText: string,
    kitabReference?: string,
    scholarName?: string
  ) => Promise<void> | void;
  onDeleteFatwa: (id: string) => Promise<void> | void;
  publishedFatwas: FatwaItem[];
  onSavePublishedFatwa: (fatwa: FatwaItem) => Promise<void>;
  onDeletePublishedFatwa: (fatwaId: string) => Promise<void>;
  siteConfig: SiteConfig;
  onSaveSiteConfig: (config: SiteConfig) => Promise<void>;
  onOpenReader: (paper: Paper) => void;
  onNavigateHome: () => void;
  authUserEmail: string;
  onLogout: () => void;
  adminUsers: AdminUser[];
  onAddAdminUser: (email: string, name?: string) => Promise<void>;
  onRemoveAdminUser: (email: string) => Promise<void>;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  papers,
  onSavePaper,
  onDeletePaper,
  onUpdateTelegramLink,
  telegramDbUrl,
  onSaveTelegramDbUrl,
  teamMembers,
  onSaveTeamMember,
  onDeleteTeamMember,
  userFatwas,
  onUpdateFatwaStatus,
  onAnswerFatwa,
  onDeleteFatwa,
  publishedFatwas,
  onSavePublishedFatwa,
  onDeletePublishedFatwa,
  siteConfig,
  onSaveSiteConfig,
  onOpenReader,
  onNavigateHome,
  authUserEmail,
  onLogout,
  adminUsers,
  onAddAdminUser,
  onRemoveAdminUser,
}) => {
  // Active Admin Sub-tab
  const [activeTab, setActiveTab] = useState<'system' | 'books' | 'telegram' | 'fatwas' | 'team' | 'admins'>('system');
  const [fatwaSubTab, setFatwaSubTab] = useState<'inquiries' | 'published'>('inquiries');

  // Book Management States
  const [bookSearch, setBookSearch] = useState('');
  const [isAddBookModalOpen, setIsAddBookModalOpen] = useState(false);
  const [editingPaper, setEditingPaper] = useState<Paper | null>(null);
  const [deletingPaperId, setDeletingPaperId] = useState<string | null>(null);

  // New/Edit Book Form State
  const [formTitle, setFormTitle] = useState('');
  const [formTitleOriginal, setFormTitleOriginal] = useState('');
  const [formAuthor, setFormAuthor] = useState('');
  const [formAuthorTitle, setFormAuthorTitle] = useState('');
  const [formCategory, setFormCategory] = useState<PaperCategory>('fiqh_fatwa');
  const [formLanguage, setFormLanguage] = useState<LanguageType>('myanmar');
  const [formYear, setFormYear] = useState<number | string>(new Date().getFullYear());
  const [formPages, setFormPages] = useState<number>(30);
  const [formFileFormat, setFormFileFormat] = useState<'PDF' | 'DOCX' | 'EPUB'>('PDF');
  const [formFileSize, setFormFileSize] = useState('3.2 MB');
  const [formTelegramLink, setFormTelegramLink] = useState('');
  const [formAbstract, setFormAbstract] = useState('');
  const [formFullContent, setFormFullContent] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formIsVerified, setFormIsVerified] = useState(true);

  // Quick Inline Telegram Link Editing
  const [editingTelegramPaperId, setEditingTelegramPaperId] = useState<string | null>(null);
  const [inlineTelegramLink, setInlineTelegramLink] = useState('');

  // Telegram Config in Admin
  const [tgChannelInput, setTgChannelInput] = useState(telegramDbUrl);

  // Team Member Management States
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<AdminContact | null>(null);
  const [deletingMemberId, setDeletingMemberId] = useState<string | null>(null);
  const [memberFormNameMy, setMemberFormNameMy] = useState('');
  const [memberFormNameEn, setMemberFormNameEn] = useState('');
  const [memberFormRoleMy, setMemberFormRoleMy] = useState('');
  const [memberFormRoleEn, setMemberFormRoleEn] = useState('');
  const [memberFormPhone, setMemberFormPhone] = useState('');
  const [memberFormWhatsapp, setMemberFormWhatsapp] = useState('');
  const [memberFormEmail, setMemberFormEmail] = useState('');
  const [memberFormActiveHours, setMemberFormActiveHours] = useState('');
  const [memberFormSpecialization, setMemberFormSpecialization] = useState('');

  // Admin Account Assignment States
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [adminFormMessage, setAdminFormMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isAddingAdmin, setIsAddingAdmin] = useState(false);
  const [revokingAdminEmail, setRevokingAdminEmail] = useState<string | null>(null);

  // Fatwa Answering Modal State
  const [answeringFatwa, setAnsweringFatwa] = useState<UserSubmittedFatwa | null>(null);
  const [answerTextInput, setAnswerTextInput] = useState('');
  const [kitabReferenceInput, setKitabReferenceInput] = useState('');
  const [scholarNameInput, setScholarNameInput] = useState('ဒါရုလ်အိဖ်တာအ် ဓမ္မသတ်အဖွဲ့ (ဟနဖီမဇ်ဟဗ်)');

  // Notification Banner
  const [adminToast, setAdminToast] = useState<string | null>(null);
  const showAdminToast = (msg: string) => {
    setAdminToast(msg);
    setTimeout(() => setAdminToast(null), 3500);
  };

  useEffect(() => {
    setTgChannelInput(telegramDbUrl);
  }, [telegramDbUrl]);

  // Open Form to Add New Book
  const handleOpenAddBook = () => {
    setEditingPaper(null);
    setFormTitle('');
    setFormTitleOriginal('');
    setFormAuthor('');
    setFormAuthorTitle('');
    setFormCategory('fiqh_fatwa');
    setFormLanguage('myanmar');
    setFormYear(new Date().getFullYear());
    setFormPages(35);
    setFormFileFormat('PDF');
    setFormFileSize('2.5 MB');
    setFormTelegramLink('');
    setFormAbstract('');
    setFormFullContent('');
    setFormTags('သုတေသန, ဖိကဟ်');
    setFormIsVerified(true);
    setIsAddBookModalOpen(true);
  };

  // Open Form to Edit Existing Book
  const handleOpenEditBook = (paper: Paper) => {
    setEditingPaper(paper);
    setFormTitle(paper.title);
    setFormTitleOriginal(paper.titleOriginalScript || '');
    setFormAuthor(paper.author);
    setFormAuthorTitle(paper.authorTitle || '');
    setFormCategory(paper.category);
    setFormLanguage(paper.language);
    setFormYear(paper.publicationYear);
    setFormPages(paper.pages);
    setFormFileFormat(paper.fileFormat);
    setFormFileSize(paper.fileSize);
    setFormTelegramLink(paper.telegramLink || '');
    setFormAbstract(paper.abstract);
    setFormFullContent(paper.fullContent);
    setFormTags((paper.tags || []).join(', '));
    setFormIsVerified(paper.isVerifiedByAcademy);
    setIsAddBookModalOpen(true);
  };

  // Save Book (Add or Edit)
  const handleSaveBookForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formAuthor.trim() || !formAbstract.trim()) {
      showAdminToast('ကျေးဇူးပြု၍ စာအုပ်အမည်၊ စာရေးသူနှင့် အကျဉ်းချုပ်ကို ဖြည့်သွင်းပေးပါ');
      return;
    }

    const tagsArray = formTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const paperToSave: Paper = {
      id: editingPaper ? editingPaper.id : `paper-${Date.now()}`,
      title: formTitle.trim(),
      titleOriginalScript: formTitleOriginal.trim() || formTitle.trim(),
      author: formAuthor.trim(),
      authorTitle: formAuthorTitle.trim() || 'အစ္စလာမ့် သုတေသီ / စာရေးဆရာ',
      category: formCategory,
      language: formLanguage,
      publicationYear: formYear || new Date().getFullYear(),
      abstract: formAbstract.trim(),
      fullContent:
        formFullContent.trim() ||
        `${formTitle.trim()}\n\nရေးသားသူ: ${formAuthor.trim()}\n\n${formAbstract.trim()}`,
      tags: tagsArray.length > 0 ? tagsArray : ['အစ္စလာမ့်သုတေသန'],
      pages: Number(formPages) || 20,
      downloadCount: editingPaper ? editingPaper.downloadCount : 0,
      readCount: editingPaper ? editingPaper.readCount : 1,
      uploadedAt: editingPaper ? editingPaper.uploadedAt : new Date().toISOString().split('T')[0],
      fileFormat: formFileFormat,
      fileSize: formFileSize || '2.0 MB',
      isVerifiedByAcademy: formIsVerified,
      referenceNumber: editingPaper
        ? editingPaper.referenceNumber
        : `IRA-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      telegramLink: formTelegramLink.trim() || undefined,
    };

    onSavePaper(paperToSave);
    setIsAddBookModalOpen(false);
    showAdminToast(
      editingPaper
        ? `"${paperToSave.title}" အား အောင်မြင်စွာ ပြင်ဆင်ပြီးပါပြီ ✓`
        : `"${paperToSave.title}" အား ဝဘ်ဆိုက်စာကြည့်တိုက်ထဲသို့ အောင်မြင်စွာ တင်သွင်းပြီးပါပြီ ✓`
    );
  };

  // Delete Book
  const handleConfirmDeleteBook = () => {
    if (deletingPaperId) {
      onDeletePaper(deletingPaperId);
      setDeletingPaperId(null);
      showAdminToast('စာအုပ်အား ဝဘ်ဆိုက်စာရင်းမှ ဖျက်ပစ်ပြီးပါပြီ ✓');
    }
  };

  // Quick Seed 1 Sample Paper
  const handleLoadSamplePaper = () => {
    onSavePaper(SAMPLE_TEMPLATE_PAPER);
    showAdminToast('နမူနာ အစမ်းစာတမ်း ၁ အုပ်အား ထည့်သွင်းပြီးပါပြီ ✓');
  };

  // Save Inline Telegram Link
  const handleSaveInlineTelegram = (paperId: string) => {
    onUpdateTelegramLink(paperId, inlineTelegramLink.trim());
    setEditingTelegramPaperId(null);
    setInlineTelegramLink('');
    showAdminToast('Telegram Channel Post လင့်ခ်အား သိမ်းဆည်းပြီးပါပြီ ✓');
  };

  // Save Channel URL
  const handleSaveChannelUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tgChannelInput.trim()) return;
    onSaveTelegramDbUrl(tgChannelInput.trim());
    showAdminToast('ပင်မ Telegram Channel လင့်ခ်အား ပြင်ဆင်ပြီးပါပြီ ✓');
  };

  // Open Form to Add New Team Member
  const handleOpenAddTeamMember = () => {
    setEditingMember(null);
    setMemberFormNameMy('');
    setMemberFormNameEn('');
    setMemberFormRoleMy('အထွေထွေ အုပ်ချုပ်ရေးမှူး');
    setMemberFormRoleEn('General Admin');
    setMemberFormPhone('09-');
    setMemberFormWhatsapp('+959');
    setMemberFormEmail('contact@islamicresearch.org');
    setMemberFormActiveHours('မနက် ၉:၀၀ မှ ညနေ ၅:၀၀ ထိ');
    setMemberFormSpecialization('သာသနာရေးရာ ဆက်သွယ်စုံစမ်းမှု');
    setIsTeamModalOpen(true);
  };

  // Open Form to Edit Existing Team Member
  const handleOpenEditTeamMember = (member: AdminContact) => {
    setEditingMember(member);
    setMemberFormNameMy(member.nameMy);
    setMemberFormNameEn(member.name || '');
    setMemberFormRoleMy(member.roleMy);
    setMemberFormRoleEn(member.role || '');
    setMemberFormPhone(member.phoneNumber);
    setMemberFormWhatsapp(member.whatsappNumber);
    setMemberFormEmail(member.email || '');
    setMemberFormActiveHours(member.activeHours || 'မနက် ၉:၀၀ မှ ည ၉:၀၀ ထိ');
    setMemberFormSpecialization(member.specialization || '');
    setIsTeamModalOpen(true);
  };

  // Save Team Member Form (Add or Edit)
  const handleSaveTeamMemberForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberFormNameMy.trim() || !memberFormPhone.trim()) {
      showAdminToast('ကျေးဇူးပြု၍ အမည်နှင့် ဖုန်းနံပါတ်ကို မဖြစ်မနေ ဖြည့်သွင်းပေးပါ');
      return;
    }

    const memberToSave: AdminContact = {
      id: editingMember ? editingMember.id : `member-${Date.now()}`,
      name: memberFormNameEn.trim() || memberFormNameMy.trim(),
      nameMy: memberFormNameMy.trim(),
      role: memberFormRoleEn.trim() || 'Administrator',
      roleMy: memberFormRoleMy.trim() || 'တာဝန်ခံ Admin',
      phoneNumber: memberFormPhone.trim(),
      displayPhone: memberFormPhone.trim(),
      whatsappNumber: memberFormWhatsapp.trim() || memberFormPhone.trim(),
      displayWhatsapp: memberFormWhatsapp.trim() || memberFormPhone.trim(),
      email: memberFormEmail.trim() || 'info@islamicresearch.org',
      activeHours: memberFormActiveHours.trim() || 'မနက် ၉:၀၀ မှ ညနေ ၆:၀၀ ထိ',
      specialization: memberFormSpecialization.trim() || 'အဖွဲ့အစည်း စီမံခန့်ခွဲမှု',
      avatarSeed: editingMember ? editingMember.avatarSeed : undefined,
    };

    onSaveTeamMember(memberToSave);
    setIsTeamModalOpen(false);
    showAdminToast(
      editingMember
        ? `"${memberToSave.nameMy}" ၏ အချက်အလက်များအား အောင်မြင်စွာ ပြင်ဆင်ပြီးပါပြီ ✓`
        : `"${memberToSave.nameMy}" အား အဖွဲ့ဝင်စာရင်းထဲသို့ အောင်မြင်စွာ ထည့်သွင်းပြီးပါပြီ ✓`
    );
  };

  // Delete Team Member
  const handleConfirmDeleteTeamMember = () => {
    if (deletingMemberId) {
      onDeleteTeamMember(deletingMemberId);
      setDeletingMemberId(null);
      showAdminToast('အဖွဲ့ဝင်အား စာရင်းမှ ဖျက်ပစ်ပြီးပါပြီ ✓');
    }
  };

  // Add new Admin Gmail Account
  const handleAddAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = newAdminEmail.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalized)) {
      setAdminFormMessage({ text: 'ကျေးဇူးပြု၍ မှန်ကန်သော Gmail လိပ်စာကို ထည့်သွင်းပါ။', isError: true });
      return;
    }

    if (normalized === OWNER_ADMIN_EMAIL) {
      setAdminFormMessage({ text: 'ဤ Gmail အကောင့်သည် ပင်မပိုင်ရှင် Admin ဖြစ်ပြီးသား ဖြစ်ပါသည်။', isError: true });
      return;
    }

    if (adminUsers.some((a) => a.email.toLowerCase() === normalized)) {
      setAdminFormMessage({ text: 'ဤ Gmail အကောင့်ကို Admin အဖြစ် ခန့်အပ်ထားပြီး ဖြစ်ပါသည်။', isError: true });
      return;
    }

    setIsAddingAdmin(true);
    setAdminFormMessage(null);
    try {
      await onAddAdminUser(normalized, newAdminName.trim());
      setNewAdminEmail('');
      setNewAdminName('');
      setAdminFormMessage({
        text: `"${normalized}" အား Admin အဖြစ် အောင်မြင်စွာ ခန့်အပ်ပြီးပါပြီ ✓`,
        isError: false,
      });
      showAdminToast(`"${normalized}" အား Admin ခန့်အပ်ပြီးပါပြီ ✓`);
    } catch (err) {
      console.error(err);
      setAdminFormMessage({
        text: 'Admin ခန့်အပ်ရာတွင် အမှားအယွင်း ဖြစ်ပေါ်နေပါသည်။ ထပ်မံကြိုးစားပါ။',
        isError: true,
      });
    } finally {
      setIsAddingAdmin(false);
    }
  };

  // Revoke Admin Gmail Account
  const handleConfirmRevokeAdmin = async () => {
    if (!revokingAdminEmail) return;
    try {
      await onRemoveAdminUser(revokingAdminEmail);
      showAdminToast(`"${revokingAdminEmail}" ထံမှ Admin အခွင့်အရေးကို ရုပ်သိမ်းပြီးပါပြီ ✓`);
    } catch (err) {
      console.error(err);
    } finally {
      setRevokingAdminEmail(null);
    }
  };

  // Open Fatwa Answer Modal
  const handleOpenAnswerModal = (fatwa: UserSubmittedFatwa) => {
    setAnsweringFatwa(fatwa);
    setAnswerTextInput(fatwa.answerText || '');
    setKitabReferenceInput(fatwa.kitabReference || 'ရဒ်ဒုလ်မုဟ်တာရ် (ဖတာဝါ ရှာမီ)၊ ဖတာဝါ ဟိန္ဒီယာ');
    setScholarNameInput(fatwa.scholarName || 'ဒါရုလ်အိဖ်တာအ် ဓမ္မသတ်အဖွဲ့ (ဟနဖီမဇ်ဟဗ်)');
  };

  // Submit Answer to Fatwa
  const handleSaveAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answeringFatwa || !answerTextInput.trim()) {
      showAdminToast('ကျေးဇူးပြု၍ ဖသ်ဝါ ဓမ္မသတ် အဖြေတော်ကို ဖြည့်သွင်းပါ');
      return;
    }

    if (onAnswerFatwa) {
      onAnswerFatwa(
        answeringFatwa.id,
        answerTextInput.trim(),
        kitabReferenceInput.trim(),
        scholarNameInput.trim()
      );
    } else {
      onUpdateFatwaStatus(answeringFatwa.id, 'answered');
    }

    showAdminToast('ဖသ်ဝါ ဓမ္မသတ် အဖြေတော်အား အောင်မြင်စွာ သိမ်းဆည်း/ထုတ်ပြန်ပြီးပါပြီ ✓');
    setAnsweringFatwa(null);
  };

  const filteredPapers = papers.filter(
    (p) =>
      p.title.toLowerCase().includes(bookSearch.toLowerCase()) ||
      p.author.toLowerCase().includes(bookSearch.toLowerCase()) ||
      p.referenceNumber.toLowerCase().includes(bookSearch.toLowerCase())
  );

  // ----------------------------------------------------
  // AUTHENTICATED ADMIN DASHBOARD
  // ----------------------------------------------------
  const secondaryAdmins = adminUsers.filter(
    (a) => a.email.toLowerCase() !== OWNER_ADMIN_EMAIL
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 font-burmese space-y-6">
      {/* Toast Notification */}
      {adminToast && (
        <div className="fixed top-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-50 bg-[#0B1917] text-emerald-50 px-4 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center gap-2 text-xs sm:text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="break-words">{adminToast}</span>
        </div>
      )}

      {/* Top Admin Header Bar */}
      <div className="bg-gradient-to-r from-[#0B1917] via-[#102622] to-[#0F172A] text-white rounded-3xl p-5 sm:p-8 shadow-xl border border-emerald-950 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4 min-w-0 w-full lg:w-auto">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center shadow-lg shrink-0">
            <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-300" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-2xl font-bold font-cinzel tracking-wider text-white">
                ADMIN CONTROL CENTER
              </h1>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 inline-flex items-center gap-1.5 max-w-full">
                <span className="truncate">{authUserEmail}</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              ဝဘ်ဆိုက်တစ်ခုလုံး၏ စာအုပ်များ၊ Telegram ချိတ်ဆက်မှု၊ ဖသ်ဝါများ၊ အဖွဲ့ဝင်များနှင့် Admin အကောင့်များကို စီမံခန့်ခွဲခြင်း
            </p>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap w-full lg:w-auto justify-end">
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/15 text-slate-100 hover:text-white rounded-xl text-xs sm:text-sm font-semibold border border-white/15 transition-all"
            title="စာဖတ်သူများမြင်တွေ့ရမည့် နေရာသို့ သွားကြည့်ရန်"
          >
            <Eye className="w-4 h-4 shrink-0" />
            <span>ဝဘ်ဆိုက် ကြည့်မည်</span>
          </button>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-4 py-2 bg-rose-950/70 hover:bg-rose-900 text-rose-100 rounded-xl text-xs sm:text-sm font-semibold border border-rose-500/30 transition-all shadow-sm"
            title="Google အကောင့်မှ ထွက်မည်"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>အကောင့်မှ ထွက်မည်</span>
          </button>
        </div>
      </div>

      {/* Admin Stats Overview Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3 min-w-0">
          <div className="p-2.5 sm:p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-800/60 shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-600 dark:text-slate-400 truncate">တင်ထားသော စာအုပ်များ</div>
            <div className="text-lg sm:text-xl font-bold font-cinzel text-slate-900 dark:text-slate-100 tabular-nums">
              {papers.length} <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">Books</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3 min-w-0">
          <div className="p-2.5 sm:p-3 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-300 border border-sky-100 dark:border-sky-800/60 shrink-0">
            <Send className="w-5 h-5 fill-current" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-600 dark:text-slate-400 truncate">Telegram ချိတ်ဆက်ပြီး</div>
            <div className="text-lg sm:text-xl font-bold font-cinzel text-slate-900 dark:text-slate-100 tabular-nums">
              {papers.filter((p) => p.telegramLink).length}{' '}
              <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">Posts</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3 min-w-0">
          <div className="p-2.5 sm:p-3 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-100 dark:border-teal-800/60 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-600 dark:text-slate-400 truncate">ဖသ်ဝါမေးခွန်းများ</div>
            <div className="text-lg sm:text-xl font-bold font-cinzel text-slate-900 dark:text-slate-100 tabular-nums">
              {userFatwas.length}{' '}
              <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">Inquiries</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3 min-w-0">
          <div className="p-2.5 sm:p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800/60 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-600 dark:text-slate-400 truncate">အဖွဲ့ဝင် / ဖုန်းနံပါတ်</div>
            <div className="text-lg sm:text-xl font-bold font-cinzel text-slate-900 dark:text-slate-100 tabular-nums">
              {teamMembers.length}{' '}
              <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">Members</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs (Clean Responsive 6-Tab Grid) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 bg-white dark:bg-slate-900 rounded-2xl p-2 border border-slate-200 dark:border-slate-800 shadow-sm">
        <button
          onClick={() => setActiveTab('system')}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'system'
              ? 'bg-[#0B1917] dark:bg-emerald-700 text-white shadow-sm border border-emerald-800/60 dark:border-emerald-500/40'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sliders className="w-4 h-4 shrink-0" />
          <span className="truncate">စနစ်ထိန်းချုပ်မှု</span>
        </button>

        <button
          onClick={() => setActiveTab('books')}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all tabular-nums ${
            activeTab === 'books'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span className="truncate">စာအုပ် ({papers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('telegram')}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'telegram'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Send className="w-4 h-4 fill-current shrink-0" />
          <span className="truncate">Telegram</span>
        </button>

        <button
          onClick={() => setActiveTab('fatwas')}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all tabular-nums ${
            activeTab === 'fatwas'
              ? 'bg-teal-700 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span className="truncate">ဖသ်ဝါ ({userFatwas.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('team')}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all tabular-nums ${
            activeTab === 'team'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span className="truncate">အဖွဲ့ဝင် ({teamMembers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('admins')}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all tabular-nums ${
            activeTab === 'admins'
              ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-sm border border-transparent dark:border-slate-500'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <UserCheck className="w-4 h-4 shrink-0" />
          <span className="truncate">Admin ({secondaryAdmins.length + 1})</span>
        </button>
      </div>

      {/* ---------------------------------------------------- */}
      {/* TAB 0: WHOLE-SYSTEM REAL-TIME CONTROL                */}
      {/* ---------------------------------------------------- */}
      {activeTab === 'system' && (
        <AdminSystemControlTab
          siteConfig={siteConfig}
          authUserEmail={authUserEmail}
          onSaveSiteConfig={onSaveSiteConfig}
          onToast={showAdminToast}
        />
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 1: BOOKS & PAPERS MANAGEMENT                      */}
      {/* ---------------------------------------------------- */}
      {activeTab === 'books' && (
        <div className="space-y-5">
          {/* Action Bar: Add Book, Search, Filter */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={bookSearch}
                onChange={(e) => setBookSearch(e.target.value)}
                placeholder="စာအုပ်အမည်၊ စာရေးသူ၊ မှတ်ပုံတင်အမှတ်ဖြင့် ရှာဖွေပါ..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleOpenAddBook}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-sm transition-all text-xs sm:text-sm"
              >
                <PlusCircle className="w-4 h-4" />
                <span>စာအုပ်အသစ် တင်မည် (Upload)</span>
              </button>

              {papers.length === 0 && (
                <button
                  onClick={handleLoadSamplePaper}
                  className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-300 font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-xs transition-all"
                  title="အစမ်းသဘော နမူနာစာတမ်း ၁ အုပ် ထည့်ကြည့်ရန်"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>နမူနာ ၁ အုပ် ထည့်ကြည့်ရန်</span>
                </button>
              )}
            </div>
          </div>

          {/* Books List Table / Cards */}
          {filteredPapers.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-700">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
                <BookOpen className="w-8 h-8" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                {bookSearch ? 'ရှာဖွေမှုနှင့် ကိုက်ညီသော စာအုပ် မရှိပါ' : 'တင်ထားသော စာအုပ်စာတမ်းများ မရှိသေးပါ'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-6">
                Demo စာအုပ်များကို အောင်မြင်စွာ ဖျက်ပစ်ပြီးဖြစ်ပါသည်။ ယခုအခါ Admin အနေဖြင့် မိမိတင်လိုသော အစ္စလာမ့်စာတမ်းများကို စတင်တင်သွင်းနိုင်ပါပြီ။
              </p>
              <button
                onClick={handleOpenAddBook}
                className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-sm transition-all text-xs sm:text-sm inline-flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                <span>ပထမဆုံး စာအုပ် စတင်တင်သွင်းမည်</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredPapers.map((paper) => {
                const categoryConfig = CATEGORIES_CONFIG[paper.category];
                return (
                  <div
                    key={paper.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 tabular-nums">
                          {paper.referenceNumber}
                        </span>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {categoryConfig?.nameMy || paper.category}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          {paper.publicationYear} · {paper.pages} မျက်နှာ · {paper.fileSize}
                        </span>
                        {paper.telegramLink ? (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 flex items-center gap-1">
                            <Send className="w-3 h-3 fill-current" />
                            <span>Telegram Post ချိတ်ပြီး</span>
                          </span>
                        ) : (
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                            ပင်မ Channel သို့ ညွှန်ထားသည်
                          </span>
                        )}
                      </div>

                      <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                        {paper.title}
                      </h4>

                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        ရေးသားသူ: <strong className="text-slate-900 dark:text-slate-100">{paper.author}</strong> {paper.authorTitle && `(${paper.authorTitle})`}
                      </p>

                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {paper.abstract}
                      </p>

                      {/* Inline Telegram Link Quick Editor */}
                      {editingTelegramPaperId === paper.id ? (
                        <div className="pt-2 flex items-center gap-2">
                          <input
                            type="url"
                            value={inlineTelegramLink}
                            onChange={(e) => setInlineTelegramLink(e.target.value)}
                            placeholder="https://t.me/channel_name/123..."
                            className="flex-1 px-3 py-1.5 text-xs font-mono bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-slate-900 dark:text-sky-100 placeholder-slate-400 dark:placeholder-slate-500 rounded-lg outline-none focus:border-sky-500"
                          />
                          <button
                            onClick={() => handleSaveInlineTelegram(paper.id)}
                            className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-lg"
                          >
                            သိမ်းမည်
                          </button>
                          <button
                            onClick={() => setEditingTelegramPaperId(null)}
                            className="px-2 py-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                          >
                            မလုပ်တော့ပါ
                          </button>
                        </div>
                      ) : (
                        paper.telegramLink && (
                          <div className="pt-1 text-xs text-sky-600 dark:text-sky-400 flex items-center gap-1 font-mono">
                            <Link2 className="w-3 h-3 shrink-0" />
                            <a
                              href={paper.telegramLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline truncate max-w-sm"
                            >
                              {paper.telegramLink}
                            </a>
                          </div>
                        )
                      )}
                    </div>

                    {/* Book Actions */}
                    <div className="flex items-center gap-2 self-end md:self-center shrink-0 flex-wrap">
                      <button
                        onClick={() => {
                          setEditingTelegramPaperId(paper.id);
                          setInlineTelegramLink(paper.telegramLink || '');
                        }}
                        className="px-3 py-1.5 bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 text-xs font-semibold rounded-xl border border-sky-200 dark:border-sky-800 flex items-center gap-1 transition-colors"
                        title="ဤစာအုပ်အတွက် Telegram Channel Post လင့်ခ် ထည့်/ပြင်ရန်"
                      >
                        <Send className="w-3.5 h-3.5 fill-current" />
                        <span>TG Link</span>
                      </button>

                      <button
                        onClick={() => onOpenReader(paper)}
                        className="p-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
                        title="ဖတ်ရှုကြည့်မည် (Preview Reader)"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleOpenEditBook(paper)}
                        className="p-2 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 rounded-xl border border-amber-200 dark:border-amber-800 transition-colors"
                        title="အချက်အလက်များ ပြင်ဆင်မည် (Edit)"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setDeletingPaperId(paper.id)}
                        className="p-2 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 rounded-xl border border-rose-200 dark:border-rose-800 transition-colors"
                        title="စာအုပ်အား ဖျက်ပစ်မည် (Delete)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 2: TELEGRAM CHANNEL & LINK CONTROL                */}
      {/* ---------------------------------------------------- */}
      {activeTab === 'telegram' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-300 border border-sky-100 dark:border-sky-800/60 flex items-center justify-center">
                <Send className="w-6 h-6 fill-current" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  ပင်မ Telegram Channel လင့်ခ် စီမံခန့်ခွဲမှု
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  စာဖတ်သူများ ဝဘ်ဆိုက်ရှိ Telegram ခလုတ်ကို နှိပ်လိုက်သည်နှင့် ဤ Channel ဆီသို့ တိုက်ရိုက်ရောက်ရှိသွားပါမည်
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveChannelUrl} className="space-y-4 max-w-2xl">
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-2">
                  တရားဝင် Telegram Channel / Database URL Link:
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="url"
                    required
                    value={tgChannelInput}
                    onChange={(e) => setTgChannelInput(e.target.value)}
                    placeholder="https://t.me/Your_Telegram_Channel"
                    className="flex-1 min-w-0 px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs sm:text-sm text-sky-900 dark:text-sky-300 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-sky-500"
                  />
                  <button
                    type="submit"
                    className="px-5 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-sm text-xs sm:text-sm whitespace-nowrap active:scale-95"
                  >
                    လင့်ခ် သိမ်းမည်
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <a
                  href={tgChannelInput || telegramDbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 rounded-xl text-xs font-semibold border border-sky-200 dark:border-sky-800"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Channel လင့်ခ် စမ်းသပ်ဖွင့်ကြည့်မည်</span>
                </a>
              </div>
            </form>

            <div className="p-4 bg-sky-50/70 dark:bg-sky-950/30 rounded-2xl border border-sky-200 dark:border-sky-800/60 text-xs text-sky-900 dark:text-sky-200 space-y-2">
              <p className="font-bold">Telegram နှင့် Web အပြန်အလှန် ချိတ်ဆက်ပုံ စနစ်:</p>
              <ul className="list-disc list-inside space-y-1 leading-relaxed text-sky-800 dark:text-sky-300">
                <li>စာအုပ်တစ်အုပ်ချင်းစီအလိုက် သီးသန့် Telegram Post link ရှိပါက ထိုပို့စ်ဆီသို့ တိုက်ရိုက် ဖွင့်ပေးမည် ဖြစ်ပါသည်။</li>
                <li>သီးသန့် Post link မထည့်ထားသော စာအုပ်များအတွက် အထက်ပါ ပင်မ Channel လင့်ခ်ဆီသို့ အလိုအလျောက် ညွှန်ပြပေးမည် ဖြစ်ပါသည်။</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 3: FATWA QUESTIONS & PUBLISHED ARCHIVE           */}
      {/* ---------------------------------------------------- */}
      {activeTab === 'fatwas' && (
        <div className="space-y-5">
          {/* Sub-Tab Switcher */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-2 border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFatwaSubTab('inquiries')}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all tabular-nums ${
                fatwaSubTab === 'inquiries'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="truncate">ပြည်သူ့မေးခွန်းများ ({userFatwas.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setFatwaSubTab('published')}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all tabular-nums ${
                fatwaSubTab === 'published'
                  ? 'bg-[#0B1917] dark:bg-emerald-700 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <BookMarked className="w-4 h-4 shrink-0" />
              <span className="truncate">ထုတ်ပြန်ပြီး ဖသ်ဝါစာကြည့်တိုက် ({publishedFatwas.length})</span>
            </button>
          </div>

          {fatwaSubTab === 'published' ? (
            <AdminPublishedFatwasManager
              publishedFatwas={publishedFatwas}
              onSavePublishedFatwa={onSavePublishedFatwa}
              onDeletePublishedFatwa={onDeletePublishedFatwa}
              onToast={showAdminToast}
            />
          ) : (
          <>
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                ပြည်သူလူထု မေးမြန်းထားသော ဖသ်ဝါ ဓမ္မသတ် မေးခွန်းများ
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                မေးမြန်းသူများ၏ မေးခွန်းများကို ကြည့်ရှု၍ အဖြေပေးခြင်း၊ တရားဝင်စာကြည့်တိုက်သို့ ထုတ်ပြန်ခြင်းနှင့် ဖျက်ပစ်ခြင်း (Real-Time Sync)
              </p>
            </div>
          </div>

          {userFatwas.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-700">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                မေးမြန်းထားသော မေးခွန်းများ မရှိသေးပါ
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                ပြည်သူများ ဖသ်ဝါကဏ္ဍမှတစ်ဆင့် မေးခွန်းများ ပေးပို့လာပါက ဤနေရာတွင် Real-Time ချက်ချင်း ပြသပေးမည် ဖြစ်ပါသည်။
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {userFatwas.map((item) => {
                const isAnswered = item.status === 'answered';
                return (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                            isAnswered
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                          }`}
                        >
                          {isAnswered ? 'ဖြေကြားပြီး ✓' : 'ဖြေကြားရန် စောင့်ဆိုင်းဆဲ'}
                        </span>
                        <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded border border-slate-200 dark:border-slate-700">
                          {item.category}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          {item.submittedAt}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => handleOpenAnswerModal(item)}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#0B1917] dark:bg-emerald-800 hover:bg-emerald-950 dark:hover:bg-emerald-700 text-emerald-50 border border-emerald-700 dark:border-emerald-600 shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
                          title="ဤမေးခွန်းအတွက် ဓမ္မသတ် အဖြေတော် တိုက်ရိုက်ရေးသားဖြေကြားမည်"
                        >
                          <Edit className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-200" />
                          <span>{item.answerText ? 'အဖြေ ပြန်လည်ပြင်ဆင်မည်' : 'အဖြေ ဖြေကြားမည်'}</span>
                        </button>

                        <button
                          onClick={() =>
                            onUpdateFatwaStatus(
                              item.id,
                              isAnswered ? 'pending' : 'answered'
                            )
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                            isAnswered
                              ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                          }`}
                        >
                          {isAnswered ? 'စောင့်ဆိုင်းဆဲသို့ ပြန်ထားမည်' : 'အဖြေပြီးအဖြစ် သတ်မှတ်မည် ✓'}
                        </button>

                        <button
                          onClick={() => onDeleteFatwa(item.id)}
                          className="p-1.5 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 rounded-xl transition-colors"
                          title="မေးခွန်းအား ဖျက်ပစ်မည်"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      မေးမြန်းသူ: <strong className="text-slate-900 dark:text-slate-100">{item.inquirerName}</strong> ({item.city || 'မြန်မာ'}) ·{' '}
                      {item.contactType.toUpperCase()}: <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">{item.contactNumber}</span>
                    </div>

                    <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                      <div className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">မေးမြန်းထားသော မေးခွန်း:</div>
                      {item.question}
                    </div>

                    {/* Official Answer Display */}
                    {item.answerText ? (
                      <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/35 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 text-xs sm:text-sm text-emerald-950 dark:text-emerald-100 space-y-2">
                        <div className="flex items-center justify-between pb-2 border-b border-emerald-200 dark:border-emerald-800/60">
                          <span className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5 text-xs sm:text-sm">
                            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <span>ဒါရုလ်အိဖ်တာအ် တရားဝင် ဓမ္မသတ် အဖြေတော် (Ruling)</span>
                          </span>
                          {item.answeredAt && (
                            <span className="text-xs text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
                              ဖြေကြားသည့်ရက်: {item.answeredAt}
                            </span>
                          )}
                        </div>
                        <p className="whitespace-pre-line leading-relaxed font-burmese text-emerald-950 dark:text-emerald-100">
                          {item.answerText}
                        </p>
                        <div className="pt-2 text-xs text-emerald-800 dark:text-emerald-300 space-y-1 border-t border-emerald-200/60 dark:border-emerald-800/50">
                          <div><strong>အထောက်အထား ကျမ်းကိုး:</strong> {item.kitabReference || 'ဟနဖီ ဖိကဟ်ကျမ်းဂန်များ'}</div>
                          <div><strong>ဖြေကြားသူ:</strong> {item.scholarName || 'ဒါရုလ်အိဖ်တာအ် ဓမ္မသတ်အဖွဲ့'}</div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-amber-50/70 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2">
                        <span>ဤမေးခွန်းအတွက် ဓမ္မသတ် အဖြေတော် မရေးသားရသေးပါ။</span>
                        <button
                          onClick={() => handleOpenAnswerModal(item)}
                          className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors shrink-0"
                        >
                          အခုပဲ အဖြေရေးမည်
                        </button>
                      </div>
                    )}

                    {/* WhatsApp Action & Promote to Published Archive */}
                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      {item.answerText && (
                        <button
                          type="button"
                          onClick={async () => {
                            const pubItem: FatwaItem = {
                              id: `pub-from-${item.id}`,
                              fatwaNumber: `IRA-FTW-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
                              category: item.category,
                              question: item.question,
                              questionerName: item.isAnonymous ? 'အမည်မဖော်လိုသူ' : item.inquirerName,
                              location: item.city || 'မြန်မာ',
                              askedDate: item.submittedAt,
                              answeredDate: item.answeredAt || new Date().toISOString().split('T')[0],
                              answerSummary: item.answerText!.slice(0, 220),
                              answerDetail: item.answerText!,
                              kitabReference: item.kitabReference || 'ဟနဖီ ဖိကဟ်ကျမ်းဂန်များ',
                              scholarName: item.scholarName || 'ဒါရုလ်အိဖ်တာအ် ဓမ္မသတ်အဖွဲ့',
                              scholarTitle: 'အစ္စလာမ့် သုတေသန အကယ်ဒမီ',
                              isVerified: true,
                              viewsCount: 1,
                              tags: [item.category, 'ဖသ်ဝါ'],
                            };
                            try {
                              await onSavePublishedFatwa(pubItem);
                              showAdminToast('ဖသ်ဝါစာကြည့်တိုက်သို့ ထုတ်ပြန်ပြီး အားလုံးထံ Real-Time Sync လုပ်ပြီးပါပြီ ✓');
                            } catch (err) {
                              console.error(err);
                              showAdminToast('ထုတ်ပြန်ရာတွင် အမှားအယွင်း ဖြစ်ပေါ်နေပါသည်။');
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                        >
                          <Radio className="w-3.5 h-3.5" />
                          <span>ဖသ်ဝါစာကြည့်တိုက်သို့ ထုတ်ပြန်မည်</span>
                        </button>
                      )}

                      {item.contactNumber && (
                        <a
                          href={`https://wa.me/${item.contactNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                            item.answerText
                              ? `*အစ္စလာမ် ဓမ္မသတ် ဖသ်ဝါ အဖြေလွှာ*\nဒါရုလ်အိဖ်တာအ် (${siteConfig.siteNameEn})\n\n` +
                                `👤 *မေးမြန်းသူ:* ${item.inquirerName}\n` +
                                `❓ *မေးခွန်း:*\n${item.question}\n\n` +
                                `📜 *ဓမ္မသတ် အဖြေတော်:*\n${item.answerText}\n\n` +
                                `📚 *ကျမ်းကိုး:* ${item.kitabReference || 'ဟနဖီ ဖိကဟ်ကျမ်းဂန်များ'}\n` +
                                `✍️ *ဖြေကြားသူ:* ${item.scholarName || 'ဒါရုလ်အိဖ်တာအ် ဓမ္မသတ်အဖွဲ့'}\n` +
                                `ရက်စွဲ: ${item.answeredAt || item.submittedAt}\n\n` +
                                `_အဟ်လေစွန္နသ်ဝလ်ဂျမာအသ် ဟနဖီလမ်းစဉ်အတိုင်း ဖြေကြားထားပါသည်_`
                              : `မင်္ဂလာပါ ${item.inquirerName} ခင်ဗျာ။ ${siteConfig.siteNameMy} သို့ မေးမြန်းထားသော ဖသ်ဝါမေးခွန်းနှင့် ပတ်သက်၍ ဆက်သွယ်မေးမြန်းအပ်ပါသည်။`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#25D366] hover:bg-[#20BA5A] text-white rounded-xl text-xs font-bold shadow-sm transition-all active:scale-95"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>
                            {item.answerText
                              ? 'မေးမြန်းသူထံ WhatsApp ဖြင့် အဖြေတော် ချက်ချင်းပို့မည်'
                              : 'မေးမြန်းသူထံ WhatsApp ဖြင့် စကားပြောမည်'}
                          </span>
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          </>
          )}
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 4: TEAM MEMBERS & PHONE NUMBERS MANAGEMENT        */}
      {/* ---------------------------------------------------- */}
      {activeTab === 'team' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span>အဖွဲ့အစည်း တာဝန်ခံများနှင့် ဖုန်းနံပါတ်များ စီမံခန့်ခွဲမှု</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                ဝဘ်ဆိုက်ရှိ "ဆက်သွယ်ရန်" စာမျက်နှာနှင့် Footer တွင် ပြသပေးမည့် အဖွဲ့ဝင်အမည်များ၊ ရာထူးနှင့် ဖုန်း/WhatsApp နံပါတ်များကို စိတ်ကြိုက်ပြင်ဆင်နိုင်ပါသည်
              </p>
            </div>

            <button
              onClick={handleOpenAddTeamMember}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm text-xs sm:text-sm flex items-center gap-2 transition-all active:scale-95 shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              <span>အဖွဲ့ဝင်အသစ် ထည့်မည်</span>
            </button>
          </div>

          {teamMembers.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-700 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                ထည့်သွင်းထားသော အဖွဲ့ဝင်နှင့် ဖုန်းနံပါတ်များ မရှိသေးပါ
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                Demo အချက်အလက်များ အားလုံးကို အောင်မြင်စွာ ပယ်ဖျက်ပြီးဖြစ်ပါသည်။ ယခုအခါ Admin အနေဖြင့် မိမိတို့ အဖွဲ့အစည်းဝင်များ၏ အမည်နှင့် ဖုန်းနံပါတ်များကို စိတ်ကြိုက်ထည့်သွင်းနိုင်ပါပြီ။
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={handleOpenAddTeamMember}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm text-xs sm:text-sm inline-flex items-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>ပထမဆုံး အဖွဲ့ဝင် စတင်ထည့်သွင်းမည်</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider block">
                          {member.roleMy}
                        </span>
                        <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                          {member.nameMy}
                        </h4>
                        {member.name && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">{member.name}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEditTeamMember(member)}
                          className="p-2 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 rounded-xl border border-amber-200 dark:border-amber-800 transition-colors"
                          title="အချက်အလက် ပြင်ဆင်မည်"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeletingMemberId(member.id)}
                          className="p-2 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 rounded-xl border border-rose-200 dark:border-rose-800 transition-colors"
                          title="အဖွဲ့ဝင်အား ဖျက်ပစ်မည်"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        <span>ဖုန်းနံပါတ်: <strong className="font-mono text-slate-900 dark:text-slate-100 tabular-nums">{member.phoneNumber}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>WhatsApp: <strong className="font-mono text-slate-900 dark:text-slate-100 tabular-nums">{member.whatsappNumber}</strong></span>
                      </div>
                      {member.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                          <span>အီးမေးလ်: {member.email}</span>
                        </div>
                      )}
                      {member.activeHours && (
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                          <span>ဆက်သွယ်ချိန်: {member.activeHours}</span>
                        </div>
                      )}
                      {member.specialization && (
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                          <span>တာဝန်: {member.specialization}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-1 flex items-center gap-2">
                    <a
                      href={`tel:${member.phoneNumber}`}
                      className="flex-1 py-2 px-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                      <span>ဖုန်းခေါ်ကြည့်ရန်</span>
                    </a>
                    <a
                      href={`https://wa.me/${member.whatsappNumber.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 px-3 bg-[#0B1917] dark:bg-emerald-800 hover:bg-emerald-950 dark:hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-200" />
                      <span>WhatsApp စမ်းသပ်</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* TAB 5: ADMIN ACCOUNTS MANAGEMENT (GMAIL ASSIGNMENT)   */}
      {/* ---------------------------------------------------- */}
      {activeTab === 'admins' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Add New Admin Gmail Form */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="w-11 h-11 rounded-2xl bg-[#0B1917] dark:bg-emerald-950 text-emerald-300 border border-emerald-800/40 flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                  Admin အသစ် ခန့်အပ်ရန်
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  အခြား Gmail အကောင့်တစ်ခုသို့ Admin Control Panel ဝင်ရောက်ခွင့် ပေးအပ်ပါ
                </p>
              </div>
            </div>

            {adminFormMessage && (
              <div
                className={`p-3.5 rounded-xl border flex items-start gap-2 text-xs font-semibold ${
                  adminFormMessage.isError
                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                    : 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                }`}
              >
                {adminFormMessage.isError ? (
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                )}
                <span className="break-words">{adminFormMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleAddAdminSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  ခန့်အပ်လိုသော Gmail လိပ်စာ *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-emerald-700 dark:text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-600 dark:focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  အမည် / တာဝန်မှတ်ချက် (Optional)
                </label>
                <input
                  type="text"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="ဥပမာ - စာကြည့်တိုက် တာဝန်ခံ / မုဖ်သီ"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={isAddingAdmin}
                className="w-full py-3 px-5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold rounded-xl shadow-sm text-xs sm:text-sm transition-all flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>{isAddingAdmin ? 'ခန့်အပ်နေပါသည်...' : 'Admin အဖြစ် ခန့်အပ်မည်'}</span>
              </button>
            </form>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              ခန့်အပ်လိုက်သော Gmail အကောင့်ဖြင့် ဝဘ်ဆိုက်သို့ Login ဝင်ရောက်လိုက်သည်နှင့် Admin Control Panel ကို အလိုအလျောက် တိုက်ရိုက်မြင်တွေ့ရမည် ဖြစ်ပါသည်။ အခြားသာမန်အကောင့်များ ဝင်ရောက်ပါက Admin Panel ကို မြင်တွေ့ရမည် မဟုတ်ပါ။
            </div>
          </div>

          {/* Right: Authorized Admin List */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <Shield className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                  Admin အခွင့်အရေး ရရှိထားသော Gmail အကောင့်များ
                </h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 tabular-nums">
                စုစုပေါင်း {secondaryAdmins.length + 1} ဦး
              </span>
            </div>

            <div className="space-y-3">
              {/* Primary Owner Admin Card (Always Protected) */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-50 to-emerald-50/50 dark:from-slate-800/80 dark:to-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-[#0B1917] dark:bg-emerald-900 text-emerald-200">
                      ပင်မပိုင်ရှင် Admin (Owner)
                    </span>
                    {authUserEmail.toLowerCase() === OWNER_ADMIN_EMAIL && (
                      <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                        သင်၏လက်ရှိအကောင့်
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 break-all">
                    {OWNER_ADMIN_EMAIL}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    မူလပင်မ Admin အကောင့်ဖြစ်ပြီး အမြဲတမ်း ကာကွယ်ထားပါသည်။
                  </p>
                </div>

                <span className="self-start sm:self-center px-3 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-emerald-800 dark:text-emerald-300 shrink-0">
                  Protected
                </span>
              </div>

              {/* Secondary Authorized Admin Cards */}
              {secondaryAdmins.length === 0 ? (
                <div className="p-8 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
                  အခြား Gmail အကောင့်များကို Admin အဖြစ် ထပ်မံခန့်အပ်ထားခြင်း မရှိသေးပါ။ ဘယ်ဘက်ရှိ ဖောင်မှတစ်ဆင့် ထည့်သွင်းနိုင်ပါသည်။
                </div>
              ) : (
                secondaryAdmins.map((admin) => {
                  const isCurrentUser = admin.email.toLowerCase() === authUserEmail.toLowerCase();
                  return (
                    <div
                      key={admin.email}
                      className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            ခန့်အပ်ထားသော Admin
                          </span>
                          {isCurrentUser && (
                            <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                              သင်၏လက်ရှိအကောင့်
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 break-all">
                          {admin.email}
                        </div>
                        {admin.name && (
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {admin.name}
                          </div>
                        )}
                        <div className="text-xs text-slate-600 dark:text-slate-400 break-all tabular-nums">
                          ခန့်အပ်သူ: {admin.addedBy} · ရက်စွဲ: {admin.addedAt}
                        </div>
                      </div>

                      <button
                        onClick={() => setRevokingAdminEmail(admin.email)}
                        className="self-start sm:self-center px-3.5 py-2 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 rounded-xl border border-rose-200 dark:border-rose-800 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
                        title="ဤအကောင့်မှ Admin အခွင့်အရေး ရုပ်သိမ်းမည်"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Admin ရုပ်သိမ်းမည်</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: ADD / EDIT BOOK MODAL                          */}
      {/* ---------------------------------------------------- */}
      {isAddBookModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden animate-fade-in font-burmese">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-[#0B1917] via-[#102622] to-[#0F172A] text-white flex items-center justify-between border-b border-emerald-950">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-emerald-300">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold">
                    {editingPaper ? 'စာအုပ်စာတမ်း အချက်အလက် ပြင်ဆင်ခြင်း' : 'စာအုပ်စာတမ်း အသစ် တင်သွင်းခြင်း'}
                  </h3>
                  <p className="text-xs text-slate-300">Islamic Research Archive Publication</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddBookModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveBookForm} className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    စာအုပ် / စာတမ်း ခေါင်းစဉ် (Book Title) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="ဥပမာ - အစ္စလာမ့်ဘဏ်လုပ်ငန်းနှင့် ဖိကဟ်ပညတ်ချက်များ..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    မူရင်းဘာသာ ခေါင်းစဉ် (Original Arabic/Urdu Script)
                  </label>
                  <input
                    type="text"
                    value={formTitleOriginal}
                    onChange={(e) => setFormTitleOriginal(e.target.value)}
                    placeholder="ဥပမာ - بحوث فقهية معاصرة..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-600 dark:focus:border-emerald-500 font-arabic"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    ရေးသားသူ ပညာရှင် (Author) *
                  </label>
                  <input
                    type="text"
                    required
                    value={formAuthor}
                    onChange={(e) => setFormAuthor(e.target.value)}
                    placeholder="ဥပမာ - မုဖ်သီ အုမရ် ဖာရူးက်..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    စာရေးသူ ရာထူး/ဘွဲ့ (Author Designation)
                  </label>
                  <input
                    type="text"
                    value={formAuthorTitle}
                    onChange={(e) => setFormAuthorTitle(e.target.value)}
                    placeholder="ဥပမာ - ဥက္ကဋ္ဌ၊ ဖိကဟ်သုတေသနဘုတ်အဖွဲ့..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    ကဏ္ဍ (Category) *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as PaperCategory)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  >
                    {Object.entries(CATEGORIES_CONFIG).map(([key, config]) => (
                      <option key={key} value={key}>
                        {config.nameMy} ({config.nameEn})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    ဘာသာစကား (Language) *
                  </label>
                  <select
                    value={formLanguage}
                    onChange={(e) => setFormLanguage(e.target.value as LanguageType)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  >
                    <option value="myanmar">မြန်မာဘာသာ (Myanmar Pyu Unicode)</option>
                    <option value="arabic">العربية (Arabic)</option>
                    <option value="urdu">اردو (Urdu)</option>
                    <option value="english">English</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    ထုတ်ဝေသည့်ခုနှစ် (Publication Year)
                  </label>
                  <input
                    type="text"
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    placeholder="2024"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    စာမျက်နှာ အရေအတွက် (Pages)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formPages}
                    onChange={(e) => setFormPages(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    ဖိုင်အရွယ်အစား (File Size)
                  </label>
                  <input
                    type="text"
                    value={formFileSize}
                    onChange={(e) => setFormFileSize(e.target.value)}
                    placeholder="3.2 MB"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-sky-700 dark:text-sky-400 mb-1 flex items-center gap-1.5">
                    <Send className="w-3.5 h-3.5 fill-current" />
                    <span>Telegram Channel Post Link (ဤစာအုပ်အား Telegram တွင်တင်ထားသော လင့်ခ်)</span>
                  </label>
                  <input
                    type="url"
                    value={formTelegramLink}
                    onChange={(e) => setFormTelegramLink(e.target.value)}
                    placeholder="https://t.me/IslamicResearchAcademy_DB/123..."
                    className="w-full px-3.5 py-2.5 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-xl font-mono text-xs sm:text-sm text-sky-900 dark:text-sky-200 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-sky-500"
                  />
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    ဤနေရာတွင် ထည့်သွင်းထားပါက စာဖတ်သူ ခလုတ်နှိပ်လိုက်သည်နှင့် Telegram Channel ရှိ ထိုပို့စ်ဆီသို့ တန်းရောက်သွားပါမည်။
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    စာတမ်း အကျဉ်းချုပ် (Abstract) *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={formAbstract}
                    onChange={(e) => setFormAbstract(e.target.value)}
                    placeholder="စာအုပ်ပါ အဓိက အကြောင်းအရာ အကျဉ်းချုပ်..."
                    className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    စာအုပ် အပြည့်အစုံ စာသား (Full Reading Content)
                  </label>
                  <textarea
                    rows={6}
                    value={formFullContent}
                    onChange={(e) => setFormFullContent(e.target.value)}
                    placeholder="ဝဘ်ဆိုက်ပေါ်တွင် တိုက်ရိုက်ဖတ်ရှုနိုင်မည့် စာအုပ် စာပိုဒ်များ၊ အခန်းများကို ဤနေရာတွင် ထည့်သွင်းပါ..."
                    className="w-full p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    သော့ချက် စကားလုံးများ (Tags - ကော်မာခြား၍ ရေးပါ)
                  </label>
                  <input
                    type="text"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    placeholder="ဖိကဟ်, ဟဒီးစ်, ဓမ္မသတ်..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddBookModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  မလုပ်တော့ပါ
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-sm text-xs sm:text-sm transition-all"
                >
                  {editingPaper ? 'အချက်အလက် သိမ်းဆည်းမည် ✓' : 'စာအုပ်သစ် တင်သွင်းမည် ✓'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: ADD / EDIT TEAM MEMBER MODAL                   */}
      {/* ---------------------------------------------------- */}
      {isTeamModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden animate-fade-in font-burmese">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-[#0B1917] via-[#102622] to-[#0F172A] text-white flex items-center justify-between border-b border-emerald-950">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/25 flex items-center justify-center text-indigo-300">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold">
                    {editingMember ? 'အဖွဲ့ဝင်အချက်အလက် ပြင်ဆင်ခြင်း' : 'အဖွဲ့ဝင်အသစ် ထည့်သွင်းခြင်း'}
                  </h3>
                  <p className="text-xs text-slate-300">အဖွဲ့အစည်းနှင့် ဆက်သွယ်ရေး စီမံခန့်ခွဲမှု</p>
                </div>
              </div>
              <button
                onClick={() => setIsTeamModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveTeamMemberForm} className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    အဖွဲ့ဝင် အမည် (မြန်မာဘာသာ) *
                  </label>
                  <input
                    type="text"
                    required
                    value={memberFormNameMy}
                    onChange={(e) => setMemberFormNameMy(e.target.value)}
                    placeholder="ဥပမာ - မော်လာနာ / ဦးဇော်မင်း..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-600 dark:focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                      အမည် (English)
                    </label>
                    <input
                      type="text"
                      value={memberFormNameEn}
                      onChange={(e) => setMemberFormNameEn(e.target.value)}
                      placeholder="e.g. Maulana Zaw Min"
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-600 dark:focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                      ရာထူး / တာဝန် *
                    </label>
                    <input
                      type="text"
                      required
                      value={memberFormRoleMy}
                      onChange={(e) => setMemberFormRoleMy(e.target.value)}
                      placeholder="ဥပမာ - အထွေထွေတာဝန်ခံ Admin"
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-600 dark:focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                      ဖုန်းနံပါတ် (Phone Number) *
                    </label>
                    <input
                      type="text"
                      required
                      value={memberFormPhone}
                      onChange={(e) => setMemberFormPhone(e.target.value)}
                      placeholder="09-xxxxxxxxx"
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-600 dark:focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-1 flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp နံပါတ် *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={memberFormWhatsapp}
                      onChange={(e) => setMemberFormWhatsapp(e.target.value)}
                      placeholder="+959xxxxxxxxx"
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                      အီးမေးလ် (Email)
                    </label>
                    <input
                      type="email"
                      value={memberFormEmail}
                      onChange={(e) => setMemberFormEmail(e.target.value)}
                      placeholder="admin@islamicresearch.org"
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-600 dark:focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                      ဆက်သွယ်နိုင်သော အချိန် (Active Hours)
                    </label>
                    <input
                      type="text"
                      value={memberFormActiveHours}
                      onChange={(e) => setMemberFormActiveHours(e.target.value)}
                      placeholder="မနက် ၉:၀၀ မှ ညနေ ၅:၀၀ ထိ"
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-600 dark:focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
                    တာဝန်ယူမှု နယ်ပယ် (Specialization / Duty)
                  </label>
                  <input
                    type="text"
                    value={memberFormSpecialization}
                    onChange={(e) => setMemberFormSpecialization(e.target.value)}
                    placeholder="ဥပမာ - စာတမ်းစိစစ်ရေး၊ ဖသ်ဝါမေးမြန်းမှု၊ စာအုပ်ဒေတာဘေ့စ်"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none focus:border-indigo-600 dark:focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsTeamModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  မလုပ်တော့ပါ
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm text-xs sm:text-sm transition-all"
                >
                  {editingMember ? 'အချက်အလက် သိမ်းဆည်းမည် ✓' : 'အဖွဲ့ဝင်သစ် ထည့်သွင်းမည် ✓'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: ANSWER FATWA MODAL (မေးခွန်းအဖြေ ဖြေကြားခြင်း) */}
      {/* ---------------------------------------------------- */}
      {answeringFatwa && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-scale-up font-burmese my-8">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#0B1917] via-[#102622] to-[#0F172A] px-6 py-5 text-white flex items-center justify-between border-b border-emerald-950">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-emerald-300">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    ဖသ်ဝါ ဓမ္မသတ် အဖြေလွှာ ရေးသားဖြေကြားခြင်း
                  </h3>
                  <p className="text-xs text-emerald-300">
                    ဒါရုလ်အိဖ်တာအ် · အဟ်လေစွန္နသ်ဝလ်ဂျမာအသ် ဟနဖီလမ်းစဉ်
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAnsweringFatwa(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Original Question Box */}
            <div className="p-5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  ကဏ္ဍ: {answeringFatwa.category}
                </span>
                <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  မေးမြန်းရက်: {answeringFatwa.submittedAt}
                </span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                မေးမြန်းသူ: <strong className="text-slate-900 dark:text-slate-100">{answeringFatwa.inquirerName}</strong> ({answeringFatwa.city || 'မြန်မာ'}) ·{' '}
                {answeringFatwa.contactType.toUpperCase()}: <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">{answeringFatwa.contactNumber}</span>
              </div>
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 font-semibold leading-relaxed">
                {answeringFatwa.question}
              </div>
            </div>

            {/* Answer Form */}
            <form onSubmit={handleSaveAnswerSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                  ၁။ ဒါရုလ်အိဖ်တာအ် ဓမ္မသတ် အဖြေတော် (Ruling & Explanation) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={6}
                  value={answerTextInput}
                  onChange={(e) => setAnswerTextInput(e.target.value)}
                  placeholder="ဥပမာ - မေးမြန်းထားသော ကိစ္စနှင့် ပတ်သက်၍ အဟ်လေစွန္နသ်ဝလ်ဂျမာအသ် ဟနဖီဖိကဟ် ဓမ္မသတ်အရ အောက်ပါအတိုင်း ဆုံးဖြတ်ဖြေကြားအပ်ပါသည်..."
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 leading-relaxed transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                    ၂။ အထောက်အထား ကျမ်းကိုးများ (Kitab References)
                  </label>
                  <input
                    type="text"
                    value={kitabReferenceInput}
                    onChange={(e) => setKitabReferenceInput(e.target.value)}
                    placeholder="ဥပမာ - ရဒ်ဒုလ်မုဟ်တာရ် အတွဲ ၁၊ ဖတာဝါ ဟိန္ဒီယာ..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                    ၃။ ဖြေကြားသူ မုဖ်သီ / ဓမ္မသတ်အဖွဲ့ အမည်
                  </label>
                  <input
                    type="text"
                    value={scholarNameInput}
                    onChange={(e) => setScholarNameInput(e.target.value)}
                    placeholder="ဥပမာ - ဒါရုလ်အိဖ်တာအ် ဓမ္မသတ်အဖွဲ့"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Submit Action Buttons */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setAnsweringFatwa(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  မလုပ်တော့ပါ
                </button>

                <div className="flex items-center gap-2">
                  {answeringFatwa.contactNumber && (
                    <a
                      href={`https://wa.me/${answeringFatwa.contactNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                        `*အစ္စလာမ် ဓမ္မသတ် ဖသ်ဝါ အဖြေလွှာ*\nဒါရုလ်အိဖ်တာအ် (Islamic Research Academy)\n\n` +
                        `👤 *မေးမြန်းသူ:* ${answeringFatwa.inquirerName}\n` +
                        `❓ *မေးခွန်း:*\n${answeringFatwa.question}\n\n` +
                        `📜 *ဓမ္မသတ် အဖြေတော်:*\n${answerTextInput || 'အဖြေအား ဝဘ်ဆိုက်တွင် ကြည့်ရှုနိုင်ပါသည်'}\n\n` +
                        `📚 *ကျမ်းကိုး:* ${kitabReferenceInput || 'ဟနဖီ ဖိကဟ်ကျမ်းဂန်များ'}\n` +
                        `✍️ *ဖြေကြားသူ:* ${scholarNameInput || 'ဒါရုလ်အိဖ်တာအ် ဓမ္မသတ်အဖွဲ့'}\n` +
                        `ရက်စွဲ: ${new Date().toISOString().split('T')[0]}\n\n` +
                        `_အဟ်လေစွန္နသ်ဝလ်ဂျမာအသ် ဟနဖီလမ်းစဉ်အတိုင်း ဖြေကြားထားပါသည်_`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 bg-[#25D366] hover:bg-[#20BA5A] text-white text-xs font-bold rounded-xl shadow transition-all flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp သို့ ပို့မည်</span>
                    </a>
                  )}

                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-sm text-xs sm:text-sm transition-all flex items-center gap-2 active:scale-95"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                    <span>အဖြေ သိမ်းဆည်း/ထုတ်ပြန်မည် ✓</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: DELETE BOOK CONFIRMATION MODAL                 */}
      {/* ---------------------------------------------------- */}
      {deletingPaperId && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 text-center space-y-4 shadow-2xl border border-rose-200 dark:border-rose-800 animate-scale-up font-burmese">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <Trash2 className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              ဤစာအုပ်အား အပြီးအပိုင် ဖျက်ပစ်ရန် သေချာပါသလား?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              စာအုပ်ကို ဖျက်ပစ်လိုက်ပါက ဝဘ်ဆိုက်နှင့် စာကြည့်တိုက်စာရင်းမှ အပြီးအပိုင် ပျောက်ကွယ်သွားမည် ဖြစ်ပါသည်။
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeletingPaperId(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                မဖျက်တော့ပါ
              </button>
              <button
                onClick={handleConfirmDeleteBook}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm"
              >
                သေချာပါသည်၊ ဖျက်မည်
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: DELETE TEAM MEMBER CONFIRMATION MODAL          */}
      {/* ---------------------------------------------------- */}
      {deletingMemberId && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 text-center space-y-4 shadow-2xl border border-rose-200 dark:border-rose-800 animate-scale-up font-burmese">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <Trash2 className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              ဤအဖွဲ့ဝင်အား စာရင်းမှ ဖယ်ရှားရန် သေချာပါသလား?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              အဖွဲ့ဝင်အချက်အလက်ကို ဖျက်ပစ်လိုက်ပါက ဝဘ်ဆိုက်နှင့် ဆက်သွယ်ရေးစာမျက်နှာများမှ ပျောက်ကွယ်သွားမည် ဖြစ်ပါသည်။
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeletingMemberId(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                မဖျက်တော့ပါ
              </button>
              <button
                onClick={handleConfirmDeleteTeamMember}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm"
              >
                သေချာပါသည်၊ ဖျက်မည်
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* MODAL: REVOKE ADMIN CONFIRMATION MODAL                */}
      {/* ---------------------------------------------------- */}
      {revokingAdminEmail && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 text-center space-y-4 shadow-2xl border border-rose-200 dark:border-rose-800 animate-scale-up font-burmese">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Admin အခွင့်အရေး ရုပ်သိမ်းရန် သေချာပါသလား?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed break-all">
              <strong className="font-mono text-slate-900 dark:text-slate-100">{revokingAdminEmail}</strong> သည် Admin Control Panel သို့ ဝင်ရောက်ခွင့် မရှိတော့ပါ။
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setRevokingAdminEmail(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                မရုပ်သိမ်းတော့ပါ
              </button>
              <button
                onClick={handleConfirmRevokeAdmin}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm"
              >
                သေချာပါသည်၊ ရုပ်သိမ်းမည်
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
