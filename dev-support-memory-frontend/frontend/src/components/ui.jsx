import { useEffect, useState } from 'react';
import { AlertTriangle, BrainCircuit, Check, Copy, FlaskConical, Inbox, RefreshCw, X } from 'lucide-react';

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export function Card({ className = '', children }) {
  return <section className={`rounded-xl border border-line bg-surface ${className}`}>{children}</section>;
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-3.5">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

const TONES = {
  neutral: 'border-line bg-raised text-muted',
  brand: 'border-brand/30 bg-brand/10 text-brand',
  memory: 'border-memory/30 bg-memory/10 text-memory',
  ok: 'border-ok/30 bg-ok/10 text-ok',
  bad: 'border-bad/30 bg-bad/10 text-bad',
};

export function Badge({ tone = 'neutral', children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-xs font-medium ${TONES[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  return status === 'resolved' ? <Badge tone="ok">Resolved</Badge> : <Badge tone="bad">Unresolved</Badge>;
}

/** Marks content that comes from mockData.js, not from the backend. */
export function DemoBadge({ show = true }) {
  if (!show) return null;
  return (
    <span
      title="This is sample data from the frontend, not live Hindsight data."
      className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-dashed border-muted/50 px-1.5 py-0.5 text-xs text-muted"
    >
      <FlaskConical size={12} /> Demo data
    </span>
  );
}

/** Marks content recalled from previous experiences. */
export function MemoryTag({ children = 'Recalled from memory' }) {
  return (
    <Badge tone="memory">
      <BrainCircuit size={12} /> {children}
    </Badge>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-3 rounded-full border border-line bg-raised p-3 text-muted">
        <Inbox size={20} />
      </div>
      <p className="font-medium">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-bad/30 bg-bad/10 p-4">
      <AlertTriangle size={18} className="mt-0.5 shrink-0 text-bad" />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-bad">Request failed</p>
        <p className="mt-0.5 text-sm text-ink/80">{message}</p>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-ghost shrink-0">
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}

export function CopyButton({ text, label = 'Copy', className = '' }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button type="button" onClick={copy} className={`btn-quiet ${className}`} aria-label={copied ? 'Copied' : label}>
      {copied ? <Check size={14} className="text-ok" /> : <Copy size={14} />}
      <span className="text-xs">{copied ? 'Copied' : label}</span>
    </button>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-line bg-surface shadow-2xl sm:rounded-2xl"
      >
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-line bg-surface px-5 py-4">
          <h2 className="text-base font-semibold leading-snug">{title}</h2>
          <button type="button" onClick={onClose} className="btn-quiet shrink-0" aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, htmlFor, hint, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function PageHeader({ title, text, right }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold">{title}</h1>
        {text && <p className="mt-1 max-w-2xl text-sm text-muted">{text}</p>}
      </div>
      {right}
    </div>
  );
}
