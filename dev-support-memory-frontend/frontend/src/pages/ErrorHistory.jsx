import { useMemo, useState } from 'react';
import { Code2, Layers, Lightbulb } from 'lucide-react';
import { LANGUAGES } from '../data/mockData';
import { getHistory } from '../services/api';
import { useApi } from '../hooks/useApi';
import ErrorHistoryTable from '../components/ErrorHistoryTable';
import LoadingSpinner from '../components/LoadingSpinner';
import { Badge, Card, DemoBadge, EmptyState, ErrorBanner, Modal, PageHeader, StatusBadge, formatDateTime } from '../components/ui';

export default function ErrorHistory() {
  const { data, isDemo, loading, error, reload } = useApi(getHistory);
  const [language, setLanguage] = useState('all');
  const [status, setStatus] = useState('all');
  const [order, setOrder] = useState('recent');
  const [selected, setSelected] = useState(null);

  const rows = useMemo(() => {
    const filtered = (data ?? []).filter(
      (r) => (language === 'all' || r.language === language) && (status === 'all' || r.status === status),
    );
    return filtered.sort((a, b) => (order === 'recent' ? new Date(b.date) - new Date(a.date) : new Date(a.date) - new Date(b.date)));
  }, [data, language, status, order]);

  const clear = () => {
    setLanguage('all');
    setStatus('all');
  };

  return (
    <>
      <PageHeader
        title="Error history"
        text="Every error you have submitted, with its status and root cause."
        right={<DemoBadge show={isDemo} />}
      />

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <label className="flex items-center gap-2 text-sm text-muted">
            Language
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="field w-auto py-1.5">
              <option value="all">All</option>
              {LANGUAGES.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-muted">
            Status
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="field w-auto py-1.5">
              <option value="all">All</option>
              <option value="resolved">Resolved</option>
              <option value="unresolved">Unresolved</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-muted">
            Sort
            <select value={order} onChange={(e) => setOrder(e.target.value)} className="field w-auto py-1.5">
              <option value="recent">Most recent</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
          {!loading && !error && <span className="ml-auto text-xs text-muted">{rows.length} {rows.length === 1 ? 'error' : 'errors'}</span>}
        </div>

        {loading && <LoadingSpinner label="Loading history" />}
        {error && <div className="p-4"><ErrorBanner message={error} onRetry={reload} /></div>}
        {!loading && !error && rows.length === 0 && (
          <EmptyState
            title="No errors match these filters"
            text="Try a different language or status."
            action={<button type="button" className="btn-ghost" onClick={clear}>Clear filters</button>}
          />
        )}
        {!loading && !error && rows.length > 0 && <ErrorHistoryTable rows={rows} onView={setSelected} />}
      </Card>

      {selected && (
        <Modal title={selected.title} onClose={() => setSelected(null)}>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <StatusBadge status={selected.status} />
            <Badge><Code2 size={12} /> {selected.language}</Badge>
            <Badge><Layers size={12} /> {selected.framework}</Badge>
            <Badge>{selected.category}</Badge>
            <span className="text-xs text-muted">{formatDateTime(selected.date)}</span>
          </div>
          <div className="space-y-5 text-sm">
            <div>
              <h3 className="mb-1 font-semibold">Root cause</h3>
              <p className="text-ink/85">{selected.rootCause}</p>
            </div>
            <div>
              <h3 className="mb-1 flex items-center gap-1.5 font-semibold"><Lightbulb size={14} className="text-memory" /> Solution</h3>
              {selected.solution ? (
                <p className="text-ink/85">{selected.solution}</p>
              ) : (
                <p className="text-muted">No solution has been confirmed for this error yet.</p>
              )}
            </div>
            <p className="text-xs text-muted">Seen {selected.occurrences} {selected.occurrences === 1 ? 'time' : 'times'}.</p>
          </div>
        </Modal>
      )}
    </>
  );
}
