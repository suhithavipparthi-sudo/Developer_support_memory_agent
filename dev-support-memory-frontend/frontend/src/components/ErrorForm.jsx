import { useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { LANGUAGES } from '../data/mockData';
import { Card, CardHeader, Field } from './ui';

const EMPTY = { language: 'JavaScript', framework: '', message: '', log: '' };

const EXAMPLE = {
  language: 'JavaScript',
  framework: 'React',
  message: "TypeError: Cannot read properties of undefined (reading 'map')",
  log: "at UserList (UserList.jsx:14:22)\nat renderWithHooks (react-dom.development.js:16305:18)\nThe above error occurred in the <UserList> component.",
};

export default function ErrorForm({ onSubmit, loading, defaultLanguage }) {
  const [form, setForm] = useState({ ...EMPTY, language: defaultLanguage || EMPTY.language });
  const [touched, setTouched] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const invalid = !form.message.trim();

  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (invalid || loading) return;
    onSubmit({ ...form, message: form.message.trim(), framework: form.framework.trim() });
  };

  return (
    <Card>
      <CardHeader title="Describe the error" subtitle="The more of the log you include, the better the match with past errors." />
      <form onSubmit={submit} className="space-y-4 p-5" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Programming language" htmlFor="language">
            <select id="language" value={form.language} onChange={set('language')} className="field">
              {LANGUAGES.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </Field>
          <Field label="Framework or technology" htmlFor="framework">
            <input id="framework" value={form.framework} onChange={set('framework')} className="field" placeholder="For example React, Spring Boot, FastAPI" />
          </Field>
        </div>

        <Field label="Error message" htmlFor="message">
          <textarea
            id="message"
            rows={3}
            value={form.message}
            onChange={set('message')}
            className={`field font-mono text-[13px] ${touched && invalid ? 'border-bad' : ''}`}
            placeholder="Paste the error message"
            aria-invalid={touched && invalid}
            aria-describedby={touched && invalid ? 'message-error' : undefined}
          />
          {touched && invalid && (
            <p id="message-error" className="mt-1 text-xs text-bad">
              Enter the error message to continue.
            </p>
          )}
        </Field>

        <Field label="Error log or code snippet" htmlFor="log" hint="Optional. Stack traces and the failing code help the most.">
          <textarea id="log" rows={7} value={form.log} onChange={set('log')} className="field font-mono text-[13px]" placeholder="Paste the stack trace or the code around the failing line" />
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button type="button" className="btn-quiet" onClick={() => setForm(EXAMPLE)} disabled={loading}>
            Fill with an example
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            {loading ? 'Analyzing' : 'Submit error'}
          </button>
        </div>
      </form>
    </Card>
  );
}
