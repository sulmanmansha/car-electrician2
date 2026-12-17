import { useEffect } from 'react';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';

/**
 * Alert - a small dismissible banner for success / error / info messages.
 * Used inside forms to confirm a submission or surface validation errors.
 */
export default function Alert({ type = 'info', message, onClose }) {
  const styles = {
    success: {
      box: 'alert alert-success',
      icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />,
    },
    error: {
      box: 'alert alert-error',
      icon: <XCircle className="h-5 w-5 shrink-0 text-red-400" />,
    },
    info: {
      box: 'alert alert-info',
      icon: <Info className="h-5 w-5 shrink-0 text-sky-400" />,
    },
  };
  const style = styles[type] || styles.info;

  // Auto-dismiss success messages after 6 seconds
  useEffect(() => {
    if (type === 'success' && onClose) {
      const timer = setTimeout(onClose, 6000);
      return () => clearTimeout(timer);
    }
  }, [type, onClose]);

  return (
    <div role="alert" className={`${style.box} animate-fade-in`}>
      {style.icon}
      <p className="flex-1 leading-relaxed">{message}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss"
          className="shrink-0 p-1 text-muted transition hover:text-accent"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
