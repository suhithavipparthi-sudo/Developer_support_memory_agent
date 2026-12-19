import { Link } from 'react-router-dom';
import { ArrowRight, BrainCircuit, CheckCircle2, Layers, Repeat, Stethoscope, Activity } from 'lucide-react';
import { getDashboard, getHistory, getMemoryInsights } from '../services/api';
import { useApi } from '../hooks/useApi';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import MemoryChart from '../components/MemoryChart';
import { Badge, Card, CardHeader, DemoBadge, EmptyState, ErrorBanner, PageHeader, StatusBadge, formatDate } from '../components/ui';

export default function Dashboard() {
  const stats = useApi(getDashboard);
  const history = useApi(getHistory);
  const insights = useApi(getMemoryInsights);

  const loading = stats.loading || history.loading || insights.loading;
  const error = stats.error || history.error || insights.error;
  const isDemo = stats.isDemo || history.isDemo || insights.isDemo;
  const reload = () => {
    stats.reload();
    history.reload();
    insights.reload();
  };

  if (loading) return <LoadingSpinner label="Loading dashboard" />;
  if (error) return <ErrorBanner message={error} onRetry={reload} />;

  const rows = history.data ?? [];
  const recent = [...rows].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const frequent = [...rows].sort((a, b) => b.occurrences - a.occurrences).slice(0, 5);
  const resolved = rows.filter((r) => r.status === 'resolved').slice(0, 4);
  const s = stats.data;
  const m = insights.data;

  return (
    <>
      <PageHeader
        title="Dashboard"
        text="What you have debugged recently and what the agent remembers about it."
        right={
          <div className="flex items-center gap-2">
            <DemoBadge show={isDemo} />
            <Link to="/troubleshoot" className="btn-primary">
              <Stethoscope size={16} /> Troubleshoot an error
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total errors analyzed" value={s.totalAnalyzed} hint={s.deltas.totalAnalyzed} icon={Layers} tone="brand" />
        <StatCard label="Successfully resolved" value={s.resolved} hint={s.deltas.resolved} icon={CheckCircle2} tone="ok" />
        <StatCard label="Recurring errors" value={s.recurring} hint={s.deltas.recurring} icon={Repeat} tone="bad" />
        <StatCard label="Solutions remembered" value={s.solutionsRemembered} hint={s.deltas.solutionsRemembered} icon={BrainCircuit} tone="memory" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Recent troubleshooting activity"
            action={<Link to="/history" className="btn-quiet text-xs">View all <ArrowRight size={13} /></Link>}
          />
          {recent.length === 0 ? (
            <EmptyState title="No activity yet" text="Submit your first error to start building memory." action={<Link to="/troubleshoot" className="btn-primary">Troubleshoot an error</Link>} />
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{r.title}</p>
                    <p className="text-xs text-muted">{r.language} · {r.framework} · {formatDate(r.date)}</p>
                  </div>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Frequently encountered errors" subtitle="Times each error has come back" />
          <ul className="space-y-3.5 p-5">
            {frequent.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3">
                <p className="truncate text-sm" title={r.title}>{r.title}</p>
                <Badge tone={r.occurrences > 2 ? 'bad' : 'neutral'}>{r.occurrences}×</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title="Recently resolved issues" action={<Link to="/knowledge" className="btn-quiet text-xs">Knowledge base <ArrowRight size={13} /></Link>} />
          {resolved.length === 0 ? (
            <EmptyState title="Nothing resolved yet" text="Resolved errors and their fixes show up here." />
          ) : (
            <ul className="divide-y divide-line">
              {resolved.map((r) => (
                <li key={r.id} className="px-5 py-3">
                  <p className="font-medium">{r.title}</p>
                  <p className="mt-0.5 text-sm text-muted">{r.solution}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Memory insights"
            subtitle="Most common categories"
            action={<Link to="/insights" className="btn-quiet text-xs">Details <ArrowRight size={13} /></Link>}
          />
          <div className="p-5">
            <MemoryChart type="bars" data={m.categories.slice(0, 4)} />
            <p className="mt-4 flex items-center gap-2 text-xs text-muted">
              <Activity size={13} className="text-memory" /> {m.stats.recalled} recalls across {m.stats.retained} retained memories
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
