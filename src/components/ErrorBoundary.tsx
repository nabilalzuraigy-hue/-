import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(err: unknown) {
    console.error('App error boundary:', err);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0F14] text-slate-100 flex items-center justify-center p-6" dir="rtl">
          <div className="max-w-md w-full bg-[#131A22] border border-slate-800 rounded-xl p-6 text-center space-y-4">
            <h2 className="text-xl font-bold text-amber-400">حدث خطأ غير متوقع في دكتور هايس</h2>
            <p className="text-sm text-slate-300">
              بيانات الباصات والفحوصات محفوظة بأمان. اضغط تحديث للعودة للشاشة الرئيسية.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 transition-colors"
            >
              تحديث التطبيق
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
