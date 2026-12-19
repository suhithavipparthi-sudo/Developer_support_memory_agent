import { BrainCircuit, CheckCircle2, Database, FlaskConical, Lightbulb, Repeat2, Sparkles, Radio } from 'lucide-react';
import { getMemoryInsights } from '../services/api';
import { useApi } from '../hooks/useApi';
import StatCard from '../components/StatCard';
import MemoryChart from '../components/MemoryChart';
import LoadingSpinner from '../components/LoadingSpinner';
import { Badge, Card, CardHeader, ErrorBanner, PageHeader, formatDateTime } from '../components/ui';

const EVENT = {
  retained: { icon: Database, tone: 'bg-brand/10 text-brand', label: 'Retained' },
  recalled: { icon: BrainCircuit, tone: 'bg-memory/10 text-memory', label: 'Recalled' },
  successful: { icon: CheckCircle2, tone: 'bg-ok/10 text-ok', label: 'Solution succeeded' },
  reflected: { icon: Sparkles, tone: 'bg-raised text-ink', label: 'Reflected' },
};

export default function MemoryInsights() {
  const { data: m, isDemo, loading, error, reload } = useApi(getMemoryInsights);

  if (loading) return <LoadingSpinner label="Loading memory insights" />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;

  return (
    <>
      <PageHeader title="Memory insights" text="What the agent has retained, recalled and learned from your debugging sessions." />

      {isDemo ? (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-dashed border-muted/50 bg-raised/50 p-4">
          <FlaskConical size={18} className="mt-0.5 shrink-0 text-muted" />
          <div className="text-sm">
            <p className="font-medium">Sample data</p>
            <p className="text-muted">
              Every number, chart and event on this page is invented for the demo. It is not read from Hindsight. It switches to live data once the backend is connected and VITE_USE_MOCK is set to false.
            </p>
          </div>
        </div>
      ) : (
        <div className="mb-6 flex items-center gap-2 text-sm text-ok">
          <Radio size={15} /> Live data from the backend
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Memories retained" value={m.stats.retained} icon={Database} tone="brand" />
        <StatCard label="Previous errors recalled" value={m.stats.recalled} icon={BrainCircuit} tone="memory" />
        <StatCard label="Successful solutions" value={m.stats.successfulSolutions} icon={CheckCircle2} tone="ok" />
        <StatCard label="Reflections" value={m.stats.reflections} icon={Sparkles} tone="brand" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Memory activity this week" subtitle="Memories retained and recalled per day" />
          <div className="p-5"><MemoryChart type="columns" data={m.weeklyActivity} /></div>
        </Card>
        <Card>
          <CardHeader title="Most common error categories" />
          <div className="p-5"><MemoryChart type="bars" data={m.categories} /></div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Recurring error patterns" subtitle="Patterns found across several errors" />
          <ul className="divide-y divide-line">
            {m.patterns.map((p) => (
              <li key={p.id} className="flex items-start gap-4 px-5 py-4">
                <div className="mt-0.5 rounded-lg bg-memory/10 p-2 text-memory"><Repeat2 size={16} /></div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{p.title}</p>
                  <p className="mt-0.5 text-sm text-muted">{p.detail}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {p.languages.map((l) => <Badge key={l}>{l}</Badge>)}
                  </div>
                </div>
                <Badge tone="bad">{p.occurrences}×</Badge>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Errors by language" />
          <div className="p-5"><MemoryChart type="bars" data={m.languageSplit} /></div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Successful troubleshooting solutions" subtitle="Fixes that were confirmed and reused" />
          <ul className="divide-y divide-line">
            {m.successfulSolutions.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <Lightbulb size={16} className="shrink-0 text-ok" />
                  <p className="truncate">{s.title}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge>{s.language}</Badge>
                  <span className="text-xs text-muted">{s.matches} matches</span>
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Recently learned preferences" />
          <dl className="divide-y divide-line">
            {m.preferences.map((p) => (
              <div key={p.id} className="px-5 py-3">
                <dt className="text-xs text-muted">{p.label}</dt>
                <dd className="mt-0.5 text-sm">{p.value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader title="Memory activity timeline" />
          <ol className="p-5">
            {m.timeline.map((e, i) => {
              const cfg = EVENT[e.type] ?? EVENT.retained;
              const Icon = cfg.icon;
              return (
                <li key={e.id} className="relative flex gap-4 pb-5 last:pb-0">
                  {i < m.timeline.length - 1 && <span className="absolute left-4 top-9 h-[calc(100%-2rem)] w-px bg-line" aria-hidden="true" />}
                  <div className={`z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full ${cfg.tone}`}><Icon size={15} /></div>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-sm">{e.text}</p>
                    <p className="mt-0.5 text-xs text-muted">{cfg.label} · {formatDateTime(e.time)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>
    </>
  );
}
