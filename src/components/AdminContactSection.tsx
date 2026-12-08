import React, { useState } from 'react';
import {
  MessageCircle,
  Phone,
  PhoneCall,
  Mail,
  Clock,
  Copy,
  Check,
  Sparkles,
  MapPin,
  ShieldCheck,
  UserCheck,
  CheckCircle2,
} from 'lucide-react';
import { AdminContact } from '../types';

interface AdminContactSectionProps {
  contacts?: AdminContact[];
  initialTopic?: string;
  onClose?: () => void;
  isModal?: boolean;
}

export const AdminContactSection: React.FC<AdminContactSectionProps> = ({
  contacts = [],
  initialTopic = '',
  isModal = false,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedAdminId, setSelectedAdminId] = useState<string>(contacts[0]?.id || '');
  const [customMessage, setCustomMessage] = useState(
    initialTopic ? `မင်္ဂလာပါဆရာ၊ Islamic Research Academy မှ "${initialTopic}" နှင့်ပတ်သက်၍ မေးမြန်းလိုပါသည်။` : ''
  );
  const [userName, setUserName] = useState('');

  const selectedAdmin = contacts.find((c) => c.id === selectedAdminId) || contacts[0];

  const copyToClipboard = (text: string, id: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
      }
    } catch (e) {
      console.error(e);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const getCleanWhatsappNumber = (phone: string) => {
    return phone.replace(/[^0-9]/g, '');
  };

  const handleOpenWhatsapp = (admin: AdminContact, message?: string) => {
    const cleanNumber = getCleanWhatsappNumber(admin.whatsappNumber || admin.phoneNumber);
    const msg = message || `မင်္ဂလာပါ အစ္စလာမ့် သုတေသန အကယ်ဒမီ (Islamic Research Academy) မှ ဆွေးနွေးမေးမြန်းလိုပါသည်။`;
    const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleSendCustomMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmin) {
      return;
    }
    const prefix = userName ? `အမည်: ${userName}\n` : '';
    const fullMsg = `[Islamic Research Academy စုံစမ်းမေးမြန်းမှု]\n${prefix}မက်ဆေ့ခ်ျ: ${customMessage || 'သာသနာရေးရာ စာတမ်းများနှင့်ပတ်သက်၍ ဆွေးနွေးလိုပါသည်'}`;
    handleOpenWhatsapp(selectedAdmin, fullMsg);
  };

  return (
    <div className={`font-burmese ${isModal ? 'p-4 sm:p-6' : 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8'}`}>
      {/* Academy Contact Title Banner */}
      <div className="bg-gradient-to-br from-[#0B1917] via-[#102622] to-[#0F172A] rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-950/80 dark:border-emerald-900/60 mb-8 relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs text-emerald-300 font-medium mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>တရားဝင် ဆက်သွယ်ရေးနှင့် အကူအညီဌာန</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2 leading-snug">
            Admin နှင့် ပညာရှင်များထံ တိုက်ရိုက်ဆက်သွယ်ရန်
          </h2>
          <p className="text-sm text-slate-200 leading-relaxed">
            သာသနာရေးရာ စာတမ်းများ၊ ဖသ်ဝါဓမ္မသတ် မေးမြန်းစုံစမ်းချက်များနှင့် ပညာရပ်ဆိုင်ရာ မေးမြန်းမှုများကို
            သက်ဆိုင်ရာ တာဝန်ခံ အဖွဲ့ဝင်များထံ WhatsApp နှင့် ဖုန်းနံပါတ်များဖြင့် တိုက်ရိုက်ဆက်သွယ်နိုင်ပါသည်။
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Admin Contact Cards (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>တာဝန်ခံ Admin အဖွဲ့ဝင်များ၏ WhatsApp & ဖုန်းနံပါတ်များ</span>
          </h3>

          {contacts.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                <UserCheck className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                တာဝန်ခံ အဖွဲ့ဝင်များအား Admin Panel တွင် ထည့်သွင်းစီမံနိုင်ပါသည်
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                Admin အနေဖြင့် မိမိတို့ အဖွဲ့အစည်း၏ အဖွဲ့ဝင်အမည်များနှင့် ဖုန်းနံပါတ်များကို Admin Panel ရှိ "အဖွဲ့ဝင်နှင့် ဖုန်းနံပါတ်များ" ကဏ္ဍတွင် စိတ်ကြိုက်ထည့်သွင်းပြင်ဆင်နိုင်ပါသည်။
              </p>
              <div className="pt-2 text-xs text-emerald-700 dark:text-emerald-400">
                အရေးပေါ်စုံစမ်းလိုပါက ဝဘ်ဆိုက်ရှိ "ဖသ်ဝါနှင့် ဓမ္မသတ်" ကဏ္ဍမှတစ်ဆင့်လည်း မေးမြန်းနိုင်ပါသည်။
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {contacts.map((admin) => (
                <div
                  key={admin.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all hover:border-emerald-400/60 dark:hover:border-emerald-500/60"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                    <div>
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tracking-wide block mb-0.5">
                        {admin.roleMy}
                      </span>
                      <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">{admin.nameMy}</h4>
                      {admin.name && <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">{admin.name}</p>}
                    </div>

                    <span className="self-start text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>ဆက်သွယ်နိုင်သည်</span>
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-300 mb-4 space-y-1.5 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                    {admin.specialization && (
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>တာဝန်ယူမှု: {admin.specialization}</span>
                      </div>
                    )}
                    {admin.activeHours && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>ဆက်သွယ်ချိန်: {admin.activeHours}</span>
                      </div>
                    )}
                  </div>

                  {/* WhatsApp & Call Action Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenWhatsapp(admin)}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold shadow-sm transition-all"
                      >
                        <MessageCircle className="w-4 h-4 text-emerald-100" />
                        <span>WhatsApp ဆက်သွယ်မည်</span>
                      </button>
                      <button
                        onClick={() => copyToClipboard(admin.displayWhatsapp || admin.whatsappNumber, `${admin.id}-wa`)}
                        className="p-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
                        title="WhatsApp နံပါတ် ကူးယူရန်"
                      >
                        {copiedId === `${admin.id}-wa` ? (
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={`tel:${admin.phoneNumber}`}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold shadow-sm transition-all tabular-nums"
                      >
                        <Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="truncate">ဖုန်းခေါ်မည် ({admin.displayPhone || admin.phoneNumber})</span>
                      </a>
                      <button
                        onClick={() => copyToClipboard(admin.phoneNumber, `${admin.id}-ph`)}
                        className="p-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors"
                        title="ဖုန်းနံပါတ် ကူးယူရန်"
                      >
                        {copiedId === `${admin.id}-ph` ? (
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Quick WhatsApp Message Composer (5 cols) */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <div className="flex items-center gap-2.5 text-slate-900 dark:text-slate-100 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                <MessageCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">WhatsApp အမြန်မေးမြန်းမှု</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Direct WhatsApp Message Composer</p>
              </div>
            </div>

            <form onSubmit={handleSendCustomMessage} className="space-y-4">
              {contacts.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    မေးမြန်းလိုသော Admin ရွေးချယ်ပါ
                  </label>
                  <select
                    value={selectedAdminId}
                    onChange={(e) => setSelectedAdminId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                  >
                    {contacts.map((admin) => (
                      <option key={admin.id} value={admin.id}>
                        {admin.nameMy} ({admin.displayWhatsapp || admin.whatsappNumber})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  သင်၏ အမည် (Your Name)
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="ဥပမာ - မောင်မောင် (ရန်ကုန်)"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  မေးမြန်းလိုသည့် အကြောင်းအရာ
                </label>
                <div className="grid grid-cols-2 gap-1.5 mb-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomMessage('မင်္ဂလာပါဆရာ၊ စာတမ်းတင်သွင်းမှု စိစစ်ရေးနှင့်ပတ်သက်၍ မေးမြန်းလိုပါသည်။');
                    }}
                    className="p-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    စာတမ်းတင်သွင်းမှု
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomMessage('မင်္ဂလာပါဆရာ၊ သာသနာရေးရာ ဖသ်ဝါဓမ္မသတ်နှင့် ပတ်သက်၍ အကြံဉာဏ်တောင်းခံလိုပါသည်။');
                    }}
                    className="p-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    ဖသ်ဝါမေးမြန်းချက်
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomMessage('မင်္ဂလာပါဆရာ၊ Islamic Research Academy အကြောင်း သိရှိလိုပါသည်။');
                    }}
                    className="p-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    အကယ်ဒမီအကြောင်း
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomMessage('မင်္ဂလာပါဆရာ၊ Islamic Research Academy နှင့်ပတ်သက်၍ စုံစမ်းလိုပါသည်။');
                    }}
                    className="p-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    အထွေထွေ
                  </button>
                </div>

                <textarea
                  rows={4}
                  required
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="မေးမြန်းလိုသည့် အကြောင်းအရာကို ရေးသားပါ..."
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={contacts.length === 0}
                className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-xl text-sm font-semibold shadow-sm transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp တွင် မက်ဆေ့ခ်ျဖွင့်မည်</span>
              </button>

              <div className="text-xs text-slate-500 dark:text-slate-400 text-center">
                ခလုတ်နှိပ်လိုက်ပါက သင်၏ WhatsApp တွင် မက်ဆေ့ခ်ျ အဆင်သင့် ပွင့်လာပါမည်။
              </div>
            </form>

            {/* Academy Office Card */}
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-2">
              <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> အကယ်ဒမီ ဗဟိုရုံးစိုက်ရာ
              </div>
              <p>အမှတ် (၁၂၈)၊ မဟာဗန္ဓုလလမ်းမကြီး၊ ကျောက်တံတားမြို့နယ်၊ ရန်ကုန်မြို့။</p>
              <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                <Mail className="w-3.5 h-3.5" />
                <span>contact@islamicresearch.org</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
