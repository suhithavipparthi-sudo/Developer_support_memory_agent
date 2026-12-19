import { Card } from './ui';

const ICON_TONES = {
  brand: 'bg-brand/10 text-brand',
  ok: 'bg-ok/10 text-ok',
  bad: 'bg-bad/10 text-bad',
  memory: 'bg-memory/10 text-memory',
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'brand' }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted">{label}</p>
          <p className="mt-1.5 text-2xl font-semibold tabular-nums">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
        </div>
        {Icon && (
          <div className={`rounded-lg p-2 ${ICON_TONES[tone]}`}>
            <Icon size={18} />
          </div>
        )}
      </div>
    </Card>
  );
}
