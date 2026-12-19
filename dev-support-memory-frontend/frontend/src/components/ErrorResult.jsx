import { BrainCircuit, CheckCircle2, ThumbsDown, ThumbsUp } from 'lucide-react';
import { Badge, Card, CardHeader, CopyButton, DemoBadge, MemoryTag, formatDate } from './ui';

function Block({ title, children }) {
  return (
    <div>
      <h3 className="mb-1.5 text-sm font-semibold">{title}</h3>
      <div className="text-sm leading-relaxed text-ink/85">{children}</div>
    </div>
  );
}

export default function ErrorResult({ result, isDemo, onFeedback, feedbackState }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title="Analysis"
          subtitle="Generated for the error you submitted"
          action={
            <div className="flex items-center gap-2">
              {result.usedMemory && <MemoryTag>Used past experience</MemoryTag>}
              <DemoBadge show={isDemo} />
            </div>
          }
        />
        <div className="space-y-5 p-5">
          <Block title="Error summary">{result.summary}</Block>
          <Block title="Possible root cause">{result.rootCause}</Block>
          <Block title="Explanation">{result.explanation}</Block>

          <div>
            <h3 className="mb-2 text-sm font-semibold">Recommended solution</h3>
            <ol className="space-y-2">
              {result.steps.map((step, i) => (
                <li key={step} className="flex gap-3 text-sm leading-relaxed text-ink/85">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/10 text-xs font-medium text-brand">{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {result.code && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <h3 className="text-sm font-semibold">Code example</h3>
                <CopyButton text={result.code.snippet} label="Copy code" />
              </div>
              <p className="mb-2 text-xs text-muted">{result.code.caption}</p>
              <pre className="code-block"><code>{result.code.snippet}</code></pre>
            </div>
          )}
        </div>
      </Card>

      <Card className="border-memory/30">
        <CardHeader
          title="From your memory"
          subtitle="Earlier experiences that match this error"
          action={<MemoryTag>Recalled</MemoryTag>}
        />
        <div className="space-y-5 p-5">
          <div>
            <h3 className="mb-2 text-sm font-semibold">Similar errors found</h3>
            {result.similarErrors.length === 0 ? (
              <p className="text-sm text-muted">No similar errors have been stored yet. This one will be retained once you give feedback.</p>
            ) : (
              <ul className="divide-y divide-line rounded-lg border border-line">
                {result.similarErrors.map((e) => (
                  <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm">{e.title}</p>
                      <p className="text-xs text-muted">{formatDate(e.date)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={e.status === 'resolved' ? 'ok' : 'bad'}>{e.status === 'resolved' ? 'Resolved' : 'Unresolved'}</Badge>
                      <Badge tone="memory">{Math.round(e.similarity * 100)}% match</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold">Previous successful solutions</h3>
            {result.previousSolutions.length === 0 ? (
              <p className="text-sm text-muted">No earlier fix has worked for a similar error yet.</p>
            ) : (
              <ul className="space-y-2">
                {result.previousSolutions.map((s) => (
                  <li key={s.id} className="flex gap-3 rounded-lg border border-line bg-canvas p-3.5">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-ok" />
                    <div className="min-w-0 text-sm">
                      <p className="text-ink/90">{s.solution}</p>
                      <p className="mt-1 text-xs text-muted">Worked on {formatDate(s.date)} for “{s.title}”</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BrainCircuit size={18} className="text-memory" />
            <div>
              <p className="text-sm font-medium">Did this solve it?</p>
              <p className="text-xs text-muted">Your answer is saved so future suggestions improve.</p>
            </div>
          </div>
          {feedbackState === 'resolved' && <Badge tone="ok">Marked as resolved</Badge>}
          {feedbackState === 'not_resolved' && <Badge tone="bad">Marked as not resolved</Badge>}
          {feedbackState === 'sending' && <span className="text-sm text-muted">Saving</span>}
          {feedbackState === 'error' && <span className="text-sm text-bad">Could not save feedback. Try again.</span>}
          {(!feedbackState || feedbackState === 'error') && (
            <div className="flex gap-2">
              <button type="button" className="btn-ghost" onClick={() => onFeedback('resolved')}>
                <ThumbsUp size={15} /> It worked
              </button>
              <button type="button" className="btn-ghost" onClick={() => onFeedback('not_resolved')}>
                <ThumbsDown size={15} /> Still failing
              </button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
