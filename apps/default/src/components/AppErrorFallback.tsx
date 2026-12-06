import { AlertTriangle, RefreshCw } from 'lucide-react';

interface AppErrorFallbackProps {
  error: Error;
  resetErrorBoundary: () => void;
}

export function AppErrorFallback({ error, resetErrorBoundary }: AppErrorFallbackProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-2xl border border-rose-500/25 bg-black/40 backdrop-blur-xl p-8 shadow-2xl shadow-black/40">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-rose-300" />
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.14em] text-rose-300/80 font-semibold">System Alert</p>
            <h1 className="text-xl font-bold text-white">Application Error</h1>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-5">
          A temporary fault interrupted the session. Your workspace data is safe.
          Refresh the interface to continue.
        </p>

        <details className="mb-6 rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <summary className="cursor-pointer text-xs text-slate-400 font-semibold">Technical details</summary>
          <pre className="mt-2 text-[11px] text-rose-200/80 whitespace-pre-wrap break-words">
            {error.message}
          </pre>
        </details>

        <button
          type="button"
          onClick={resetErrorBoundary}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white bg-rose-500/85 hover:bg-rose-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300/60"
        >
          <RefreshCw className="w-4 h-4" />
          Reload interface
        </button>
      </div>
    </div>
  );
}
