import React from 'react';
import { X } from 'lucide-react';
import { AdminContactSection } from './AdminContactSection';
import { AdminContact } from '../types';

interface AdminContactsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTopic?: string;
  contacts?: AdminContact[];
}

export const AdminContactsModal: React.FC<AdminContactsModalProps> = ({
  isOpen,
  onClose,
  initialTopic = '',
  contacts = [],
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/65 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 md:p-6 animate-fade-in">
      <div className="relative w-full max-w-5xl bg-slate-50 dark:bg-slate-950 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[92vh] overflow-hidden">
        {/* Modal Close Floating Top Right */}
        <div className="absolute top-4 right-4 z-20">
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/90 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-md border border-slate-200 dark:border-slate-700 transition-all"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          <AdminContactSection
            contacts={contacts}
            initialTopic={initialTopic}
            onClose={onClose}
            isModal={true}
          />
        </div>
      </div>
    </div>
  );
};
