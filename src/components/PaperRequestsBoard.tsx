import React, { useState } from 'react';
import {
  FileQuestion,
  Plus,
  Clock,
  CheckCircle2,
  Hourglass,
  MessageCircle,
  Search,
  BookOpen,
  Filter,
} from 'lucide-react';
import { Paper, PaperRequest, RequestStatus } from '../types';
import { CATEGORIES_CONFIG } from '../data/initialData';

interface PaperRequestsBoardProps {
  requests: PaperRequest[];
  onOpenNewRequestModal: () => void;
  onOpenAdminInquiryWithTopic: (topic: string) => void;
  onViewFulfilledPaper?: (paperId: string) => void;
  papers: Paper[];
}

export const PaperRequestsBoard: React.FC<PaperRequestsBoardProps> = ({
  requests,
  onOpenNewRequestModal,
  onOpenAdminInquiryWithTopic,
  onViewFulfilledPaper,
  papers,
}) => {
  const [filterStatus, setFilterStatus] = useState<RequestStatus | 'all'>('all');
  const [searchTopic, setSearchTopic] = useState('');

  const safeRequests = Array.isArray(requests) ? requests : [];
  const filteredRequests = safeRequests.filter((req) => {
    if (!req) return false;
    const matchesStatus = filterStatus === 'all' || req.status === filterStatus;
    const q = (searchTopic || '').toLowerCase().trim();
    const matchesSearch =
      !q ||
      (req.topic || '').toLowerCase().includes(q) ||
      (req.description || '').toLowerCase().includes(q) ||
      (req.requesterName || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case 'fulfilled':
        return {
          label: 'ရှာဖွေတင်ပေးပြီး (Fulfilled)',
          badgeClass: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
          icon: CheckCircle2,
        };
      case 'in_research':
        return {
          label: 'သုတေသနပြုစုဆဲ (In Research)',
          badgeClass: 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
          icon: Hourglass,
        };
      case 'pending':
      default:
        return {
          label: 'လက်ခံထားသည် (Pending Review)',
          badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
          icon: Clock,
        };
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-burmese">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-1">
            <FileQuestion className="w-4 h-4" /> စာတမ်းတောင်းဆိုမှု ဘုတ်ပြား (Paper Requests Board)
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            စာဖတ်သူများ လိုအပ်သော စာတမ်း/ကျမ်း တောင်းဆိုချက်များ
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            သင်ဖတ်ရှုလိုသော စာတမ်း၊ ဓမ္မသတ်ဖသ်ဝါ သို့မဟုတ် သုတေသနကျမ်းကို တောင်းဆိုတင်ပြထားနိုင်ပါသည်။
          </p>
        </div>

        <button
          onClick={onOpenNewRequestModal}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-semibold shadow-sm transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>စာတမ်းသစ် တောင်းဆိုမည်</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchTopic}
            onChange={(e) => setSearchTopic(e.target.value)}
            placeholder="တောင်းဆိုချက် ခေါင်းစဉ် ရှာရန်..."
            className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors tabular-nums ${
              filterStatus === 'all'
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            အားလုံး ({requests.length})
          </button>
          <button
            onClick={() => setFilterStatus('pending')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors tabular-nums ${
              filterStatus === 'pending'
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            လက်ခံထားဆဲ ({requests.filter((r) => r.status === 'pending').length})
          </button>
          <button
            onClick={() => setFilterStatus('in_research')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors tabular-nums ${
              filterStatus === 'in_research'
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            ရှာဖွေဆဲ ({requests.filter((r) => r.status === 'in_research').length})
          </button>
          <button
            onClick={() => setFilterStatus('fulfilled')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors tabular-nums ${
              filterStatus === 'fulfilled'
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            ပြီးစီးပြီး ({requests.filter((r) => r.status === 'fulfilled').length})
          </button>
        </div>
      </div>

      {/* Requests Grid */}
      {filteredRequests.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center text-slate-500 dark:text-slate-400">
          <FileQuestion className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-base font-semibold text-slate-800 dark:text-slate-200">တောင်းဆိုချက် ရှာမတွေ့ပါ</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">
            ရှာဖွေမှုစကားလုံး ပြောင်းလဲပါ သို့မဟုတ် သင်လိုချင်သော စာတမ်းအကြောင်းအရာသစ်ကို တင်သွင်းပါ
          </p>
          <button
            onClick={onOpenNewRequestModal}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-medium shadow-sm"
          >
            တောင်းဆိုချက်သစ် ရေးသားမည်
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRequests.map((req) => {
            const statusInfo = getStatusBadge(req.status);
            const StatusIcon = statusInfo.icon;
            const categoryMeta = CATEGORIES_CONFIG[req.category];

            return (
              <div
                key={req.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Status & Category */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-xs px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {categoryMeta?.nameMy || req.category}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-md font-medium border ${statusInfo.badgeClass}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      <span>{statusInfo.label}</span>
                    </span>
                  </div>

                  {/* Title */}
                  <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2 leading-snug">
                    {req.topic}
                  </h4>

                  {/* Description */}
                  {req.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3 line-clamp-3 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      {req.description}
                    </p>
                  )}

                  {/* Admin Notes */}
                  {req.adminNotes && (
                    <div className="text-xs bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 mb-3">
                      <span className="font-bold">Admin အကြောင်းပြန်ချက်: </span>
                      <span>{req.adminNotes}</span>
                    </div>
                  )}
                </div>

                {/* Footer of card */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div className="text-slate-500 dark:text-slate-400 truncate tabular-nums">
                    <span className="font-medium text-slate-800 dark:text-slate-200">{req.requesterName}</span>
                    <span className="mx-1.5 text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-xs">{req.submittedAt}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* If fulfilled and has paper, button to view */}
                    {req.fulfilledPaperId && onViewFulfilledPaper && (
                      <button
                        onClick={() => onViewFulfilledPaper(req.fulfilledPaperId!)}
                        className="flex items-center gap-1 px-2.5 py-1 bg-emerald-700 text-white rounded-lg text-xs font-medium hover:bg-emerald-800"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>စာတမ်းဖတ်မည်</span>
                      </button>
                    )}

                    {/* Direct inquiry to admin about this specific request */}
                    <button
                      onClick={() => onOpenAdminInquiryWithTopic(req.topic)}
                      className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs font-medium hover:bg-emerald-100 dark:hover:bg-emerald-900/60"
                      title="ဤတောင်းဆိုချက်အကြောင်း Admin ထံ WhatsApp ဖြင့် မေးမြန်းရန်"
                    >
                      <MessageCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      <span>WhatsApp မေးမည်</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
