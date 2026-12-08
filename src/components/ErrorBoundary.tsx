import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw, BookOpen } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    try {
      localStorage.removeItem('ira_papers');
      localStorage.removeItem('ira_requests');
      localStorage.removeItem('ira_bookmarks');
    } catch (e) {
      console.error(e);
    }
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-4 font-burmese">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <BookOpen className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                Islamic Research Academy
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                အစ္စလာမ့် သုတေသန အကယ်ဒမီ
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/70 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              စာမျက်နှာ ဖွင့်လှစ်ရာတွင် ယာယီအမှားအယွင်း ဖြစ်ပေါ်ခဲ့ပါသည်။ အောက်ပါခလုတ်ကို နှိပ်၍ စာမျက်နှာကို ပြန်လည်စတင်နိုင်ပါပြီ။
            </div>

            <button
              onClick={this.handleReset}
              className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold shadow-sm transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>စာမျက်နှာ ပြန်လည်စတင်မည် (Restart)</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
