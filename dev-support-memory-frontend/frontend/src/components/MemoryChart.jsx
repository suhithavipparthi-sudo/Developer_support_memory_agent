/**
 * Small dependency-free charts.
 *   type="bars"    data: [{ name, count }]                      horizontal bars
 *   type="columns" data: [{ label, retained, recalled }]        grouped weekly columns
 */
export default function MemoryChart({ type = 'bars', data }) {
  if (type === 'columns') return <Columns data={data} />;
  return <Bars data={data} />;
}

function Bars({ data }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.name}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span>{d.name}</span>
            <span className="tabular-nums text-muted">{d.count}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-raised" role="img" aria-label={`${d.name}: ${d.count}`}>
            <div className="h-full rounded-full bg-brand" style={{ width: `${(d.count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Columns({ data }) {
  const max = Math.max(...data.flatMap((d) => [d.retained, d.recalled]), 1);
  return (
    <div>
      <div className="flex h-40 items-end gap-3" role="img" aria-label="Memories retained and recalled per day">
        {data.map((d) => (
          <div key={d.label} className="flex h-full flex-1 items-end justify-center gap-1">
            <div className="w-full max-w-[14px] rounded-t bg-brand" style={{ height: `${(d.retained / max) * 100}%` }} title={`${d.label}: ${d.retained} retained`} />
            <div className="w-full max-w-[14px] rounded-t bg-memory" style={{ height: `${(d.recalled / max) * 100}%` }} title={`${d.label}: ${d.recalled} recalled`} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3">
        {data.map((d) => (
          <span key={d.label} className="flex-1 text-center text-xs text-muted">{d.label}</span>
        ))}
      </div>
      <div className="mt-4 flex gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brand" /> Retained</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-memory" /> Recalled</span>
      </div>
    </div>
  );
}
