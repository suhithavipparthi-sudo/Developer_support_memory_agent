import { useState } from 'react';
import { Check, Moon, Sun } from 'lucide-react';
import { FRAMEWORKS, LANGUAGES } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { Card, CardHeader, Field, PageHeader } from '../components/ui';

function Toggle({ id, checked, onChange, label, hint }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-brand' : 'bg-raised border border-line'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
        active ? 'border-brand/40 bg-brand/10 text-brand' : 'border-line text-muted hover:bg-raised hover:text-ink'
      }`}
    >
      {active && <Check size={13} />} {children}
    </button>
  );
}

const toggleIn = (list, value) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

export default function Settings() {
  const { settings, saveSettings, theme, setTheme } = useApp();
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  };

  const submit = (e) => {
    e.preventDefault();
    saveSettings(form);
    setSaved(true);
  };

  return (
    <>
      <PageHeader title="Settings" text="Your profile and the stack the agent should assume when it answers." />
      <form onSubmit={submit} className="max-w-3xl space-y-6">
        <Card>
          <CardHeader title="Developer profile" />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Name" htmlFor="name">
              <input id="name" className="field" value={form.name} onChange={(e) => set('name', e.target.value)} required />
            </Field>
            <Field label="Role" htmlFor="role">
              <input id="role" className="field" value={form.role} onChange={(e) => set('role', e.target.value)} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Email" htmlFor="email">
                <input id="email" type="email" className="field" value={form.email} onChange={(e) => set('email', e.target.value)} />
              </Field>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Preferred stack" subtitle="Used to pick the default language and tailor answers." />
          <div className="space-y-5 p-5">
            <div>
              <p className="mb-2 text-sm font-medium">Programming languages</p>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((l) => (
                  <Chip key={l} active={form.languages.includes(l)} onClick={() => set('languages', toggleIn(form.languages, l))}>{l}</Chip>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Frameworks</p>
              <div className="flex flex-wrap gap-2">
                {FRAMEWORKS.map((f) => (
                  <Chip key={f} active={form.frameworks.includes(f)} onClick={() => set('frameworks', toggleIn(form.frameworks, f))}>{f}</Chip>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Theme" subtitle="Applies immediately." />
          <div className="flex gap-3 p-5">
            {[['dark', Moon, 'Dark'], ['light', Sun, 'Light']].map(([value, Icon, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                aria-pressed={theme === value}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm transition-colors ${
                  theme === value ? 'border-brand/50 bg-brand/10 text-brand' : 'border-line text-muted hover:bg-raised'
                }`}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Account preferences" />
          <div className="space-y-5 p-5">
            <Field label="Answer style" htmlFor="style">
              <select id="style" className="field" value={form.answerStyle} onChange={(e) => set('answerStyle', e.target.value)}>
                <option value="steps-with-code">Short steps with a code example</option>
                <option value="detailed">Detailed explanation first</option>
                <option value="concise">Concise answer only</option>
              </select>
            </Field>
            <Toggle id="remember" label="Remember my troubleshooting history" hint="Lets the agent recall earlier errors and fixes." checked={form.rememberHistory} onChange={(v) => set('rememberHistory', v)} />
            <Toggle id="notify" label="Notify me when a similar error is recalled" checked={form.notifyResolved} onChange={(v) => set('notifyResolved', v)} />
            <Toggle id="digest" label="Weekly summary email" checked={form.weeklyDigest} onChange={(v) => set('weeklyDigest', v)} />
          </div>
        </Card>

        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary">Save changes</button>
          {saved && <span role="status" className="flex items-center gap-1.5 text-sm text-ok"><Check size={15} /> Saved</span>}
          <span className="text-xs text-muted">Stored in this browser only.</span>
        </div>
      </form>
    </>
  );
}
