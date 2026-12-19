import { Eye } from 'lucide-react';
import { Badge, StatusBadge, formatDate } from './ui';

export default function ErrorHistoryTable({ rows, onView, compact = false }) {
  return (
    <>
      {/* Table: tablet and up */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs text-muted">
              <th className="px-5 py-2.5 font-medium">Error</th>
              <th className="px-3 py-2.5 font-medium">Language</th>
              <th className="px-3 py-2.5 font-medium">Date</th>
              <th className="px-3 py-2.5 font-medium">Status</th>
              {!compact && <th className="px-3 py-2.5 font-medium">Root cause</th>}
              <th className="px-5 py-2.5 text-right font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id} className="transition-colors hover:bg-raised/60">
                <td className="max-w-[320px] px-5 py-3">
                  <p className="truncate font-medium" title={r.title}>{r.title}</p>
                </td>
                <td className="px-3 py-3"><Badge>{r.language}</Badge></td>
                <td className="whitespace-nowrap px-3 py-3 text-muted">{formatDate(r.date)}</td>
                <td className="px-3 py-3"><StatusBadge status={r.status} /></td>
                {!compact && <td className="max-w-[300px] px-3 py-3 text-muted"><p className="line-clamp-2">{r.rootCause}</p></td>}
                <td className="px-5 py-3 text-right">
                  <button type="button" className="btn-quiet" onClick={() => onView(r)} aria-label={`View details for ${r.title}`}>
                    <Eye size={14} /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards: mobile */}
      <ul className="divide-y divide-line md:hidden">
        {rows.map((r) => (
          <li key={r.id} className="space-y-2 px-4 py-3.5">
            <p className="font-medium leading-snug">{r.title}</p>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{r.language}</Badge>
              <StatusBadge status={r.status} />
              <span className="text-xs text-muted">{formatDate(r.date)}</span>
            </div>
            {!compact && <p className="text-sm text-muted">{r.rootCause}</p>}
            <button type="button" className="btn-ghost py-1.5 text-xs" onClick={() => onView(r)}>
              <Eye size={14} /> View details
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
