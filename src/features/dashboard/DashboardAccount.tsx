import { useState, type FormEvent } from 'react';
import { firebasePracticeMode } from '@/adapters/firebaseAdapter';
import { useLearning } from '@/services/learningStore';
import { Button, Card } from '@/components/ui/Primitives';

const inputClass = 'w-full rounded-xl border border-line bg-surface-base px-3 py-2 text-sm text-ink-primary';

export function DashboardAccount() {
  const { signInFirebase, registerFirebase } = useLearning();
  const [register, setRegister] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email'));
    const password = String(form.get('password'));
    setError('');
    setPending(true);
    try {
      if (register) await registerFirebase(String(form.get('name')), email, password);
      else await signInFirebase(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="grid gap-3 p-4 sm:p-5 lg:grid-cols-2 lg:items-center">
      <div>
        <h2 className="font-bold">{register ? 'Create Student Account' : 'Sign In to Sync Progress with Firestore'}</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          {firebasePracticeMode
            ? 'Practice history syncs privately across devices. It is not certification evidence.'
            : 'Cloud Functions grade checkpoints and enforce rate limits.'}
        </p>
      </div>
      <form onSubmit={submit} className="grid gap-2 sm:grid-cols-2">
        {register && <input name="name" aria-label="Full name" required placeholder="Full name"
          autoComplete="name" className={`${inputClass} sm:col-span-2`} />}
        <input name="email" aria-label="Email" type="email" autoComplete="email" required placeholder="Email" className={inputClass} />
        <input name="password" aria-label="Password" type="password" autoComplete={register ? 'new-password' : 'current-password'}
          required placeholder="Password (min 6 chars)" className={inputClass} />
        {error && <p role="alert" className="text-xs text-rose-700 dark:text-rose-300 sm:col-span-2">{error}</p>}
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
          <Button type="submit" size="sm" disabled={pending}>{register ? 'Create Account' : 'Sign In'}</Button>
          <Button type="button" size="sm" variant="ghost" disabled={pending}
            onClick={() => { setError(''); setRegister(!register); }}>
            {register ? 'Already have an account? Sign In' : 'Need an account? Register'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
