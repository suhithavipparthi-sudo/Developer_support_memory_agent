import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { KB_CATEGORIES, LANGUAGES } from '../data/mockData';
import { getKnowledgeBase } from '../services/api';
import { useApi } from '../hooks/useApi';
import LoadingSpinner from '../components/LoadingSpinner';
import { Badge, Card, CopyButton, DemoBadge, EmptyState, ErrorBanner, PageHeader } from '../components/ui';

export default function KnowledgeBase() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const [category, setCategory] = useState('all');
  const [language, setLanguage] = useState('all');
  const { data, isDemo, loading, error, reload } = useApi(getKnowledgeBase);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter(
      (i) =>
        (category === 'all' || i.category === category) &&
        (language === 'all' || i.language === language) &&
        (!q || [i.title, i.rootCause, i.solution, i.category].some((t) => t.toLowerCase().includes(q))),
    );
  }, [data, query, category, language]);

  const setQuery = (value) => {
    const next = new URLSearchParams(params);
    if (value) next.set('q', value);
    else next.delete('q');
    setParams(next, { replace: true });
  };

  const clear = () => {
    setParams({}, { replace: true });
    setCategory('all');
    setLanguage('all');
  };

  return (
    <>
      <PageHeader title="Knowledge base" text="Issues you have already resolved, with the fix that worked." right={<DemoBadge show={isDemo} />} />

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="field pl-9"
            placeholder="Search by error, cause or fix"
            aria-label="Search the knowledge base"
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="field w-auto" aria-label="Filter by category">
          <option value="all">All categories</option>
          {KB_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className="field w-auto" aria-label="Filter by language">
          <option value="all">All languages</option>
          {LANGUAGES.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </div>

      {loading && <LoadingSpinner label="Loading knowledge base" />}
      {error && <ErrorBanner message={error} onRetry={reload} />}
      {!loading && !error && items.length === 0 && (
        <Card>
          <EmptyState
            title="Nothing matches your search"
            text="Try fewer words or remove a filter."
            action={<button type="button" className="btn-ghost" onClick={clear}>Clear search and filters</button>}
          />
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {items.map((i) => (
          <Card key={i.id} className="flex flex-col p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone="brand">{i.category}</Badge>
              <Badge>{i.language}</Badge>
              <span className="ml-auto text-xs text-muted">Used {i.timesUsed} times</span>
            </div>
            <h2 className="font-semibold leading-snug">{i.title}</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted">Root cause</dt>
                <dd className="mt-0.5 text-ink/85">{i.rootCause}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Solution that worked</dt>
                <dd className="mt-0.5 text-ink/85">{i.solution}</dd>
              </div>
            </dl>
            <div className="mt-3 -ml-2.5 pt-1">
              <CopyButton text={i.solution} label="Copy solution" />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
