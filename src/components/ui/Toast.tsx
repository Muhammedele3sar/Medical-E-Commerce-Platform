import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useUIStore, ToastMessage } from '../../store/uiStore';
import { clsx } from 'clsx';

export const toast = ({
  title,
  message,
  type = 'info'
}: {
  title: string;
  message?: string;
  type?: 'success' | 'error' | 'warning' | 'info';
}) => {
  useUIStore.getState().addToast({ title, description: message, type });
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useUIStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-5 z-50 flex flex-col gap-2.5 max-w-sm w-full dir-rtl pointer-events-none font-cairo">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ toast: ToastMessage; onClose: () => void }> = ({ toast, onClose }) => {
  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />,
    error: <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />,
    info: <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />,
  };

  const styleConfigs = {
    success: 'bg-slate-900/95 border-emerald-500/40 text-slate-100 shadow-emerald-950/30',
    error: 'bg-slate-900/95 border-rose-500/40 text-slate-100 shadow-rose-950/30',
    warning: 'bg-slate-900/95 border-amber-500/40 text-slate-100 shadow-amber-950/30',
    info: 'bg-slate-900/95 border-sky-500/40 text-slate-100 shadow-sky-950/30',
  };

  return (
    <div
      className={clsx(
        "pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl border backdrop-blur-xl shadow-2xl transition-all animate-slide-up text-right relative overflow-hidden",
        styleConfigs[toast.type]
      )}
    >
      {/* Accent glow bar */}
      <div className={clsx(
        "absolute right-0 top-0 bottom-0 w-1",
        toast.type === 'success' && "bg-emerald-400",
        toast.type === 'error' && "bg-rose-400",
        toast.type === 'warning' && "bg-amber-400",
        toast.type === 'info' && "bg-sky-400"
      )} />

      {icons[toast.type]}

      <div className="flex-1 pr-1">
        <h4 className="text-xs font-bold text-white leading-snug">{toast.title}</h4>
        {toast.description && (
          <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{toast.description}</p>
        )}
      </div>

      <button
        onClick={onClose}
        className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        title="إغلاق"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
