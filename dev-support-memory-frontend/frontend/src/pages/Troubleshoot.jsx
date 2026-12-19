import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { getErrorMessage, sendFeedback, submitError } from '../services/api';
import { useApp } from '../context/AppContext';
import ErrorForm from '../components/ErrorForm';
import ErrorResult from '../components/ErrorResult';
import ChatInterface from '../components/ChatInterface';
import LoadingSpinner from '../components/LoadingSpinner';
import { Card, ErrorBanner, PageHeader } from '../components/ui';

export default function Troubleshoot() {
  const { settings } = useApp();
  const [phase, setPhase] = useState('idle'); // idle | loading | done | error
  const [submitted, setSubmitted] = useState(null);
  const [result, setResult] = useState(null);
  const [isDemo, setIsDemo] = useState(false);
  const [error, setError] = useState('');
  const [feedbackState, setFeedbackState] = useState(null);
  const [formKey, setFormKey] = useState(0);

  const run = async (input) => {
    setSubmitted(input);
    setPhase('loading');
    setError('');
    setFeedbackState(null);
    try {
      const res = await submitError(input);
      setResult(res.data);
      setIsDemo(res.isDemo);
      setPhase('done');
    } catch (err) {
      setError(getErrorMessage(err));
      setPhase('error');
    }
  };

  const onFeedback = async (outcome) => {
    setFeedbackState('sending');
    try {
      await sendFeedback({ analysisId: result.id, outcome });
      setFeedbackState(outcome);
    } catch {
      setFeedbackState('error');
    }
  };

  const reset = () => {
    setPhase('idle');
    setResult(null);
    setSubmitted(null);
    setFeedbackState(null);
    setFormKey((k) => k + 1);
  };

  return (
    <>
      <PageHeader
        title="Troubleshoot an error"
        text="Describe the error. The agent checks what it remembers from earlier sessions before it answers."
        right={
          phase !== 'idle' && (
            <button type="button" className="btn-ghost" onClick={reset} disabled={phase === 'loading'}>
              <RotateCcw size={15} /> New error
            </button>
          )
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="space-y-4 xl:sticky xl:top-20">
          <ErrorForm key={formKey} onSubmit={run} loading={phase === 'loading'} defaultLanguage={settings.languages[0]} />
        </div>

        <div className="space-y-4">
          {phase === 'idle' && (
            <Card className="border-dashed p-8 text-center">
              <p className="font-medium">Your analysis will appear here</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted">
                You will get a summary, the likely root cause, steps to fix it, and any similar errors the agent has seen before.
              </p>
            </Card>
          )}

          {phase === 'loading' && (
            <Card>
              <LoadingSpinner label="Checking memory and analyzing the error" className="py-16" />
            </Card>
          )}

          {phase === 'error' && <ErrorBanner message={error} onRetry={() => run(submitted)} />}

          {phase === 'done' && result && (
            <>
              <ErrorResult result={result} isDemo={isDemo} onFeedback={onFeedback} feedbackState={feedbackState} />
              <ChatInterface analysisId={result.id} errorTitle={submitted?.message?.split('\n')[0]} />
            </>
          )}
        </div>
      </div>
    </>
  );
}
