import React from 'react';
import { useEmployee } from '../../context/EmployeeContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export function NotificationToast() {
  const { notification, dismissNotification } = useEmployee();

  if (!notification) return null;

  const bgStyles =
    notification.type === 'success'
      ? 'bg-emerald-900/95 text-white border-emerald-700'
      : notification.type === 'error'
      ? 'bg-rose-900/95 text-white border-rose-700'
      : 'bg-slate-900/95 text-white border-slate-700';

  const IconComponent =
    notification.type === 'success'
      ? CheckCircle2
      : notification.type === 'error'
      ? AlertCircle
      : Info;

  return (
    <div
      id="notification-toast"
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-in fade-in slide-in-from-bottom-5 duration-200"
    >
      <div
        className={`flex items-start gap-3 p-4 rounded-xl shadow-xl border backdrop-blur-xs ${bgStyles}`}
      >
        <IconComponent className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="flex-1 text-sm font-medium leading-snug">
          {notification.message}
        </div>
        <button
          id="btn-dismiss-toast"
          onClick={dismissNotification}
          className="text-slate-300 hover:text-white p-1 -mr-1 -mt-1 rounded-md transition-colors"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
