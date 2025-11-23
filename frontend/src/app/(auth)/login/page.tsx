'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useAuth } from '@/stores/auth-context';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const { login, register, token } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [isSubmitting, setSubmitting] = useState(false);

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'tester',
    timezone: '',
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({
          email: formState.email,
          password: formState.password,
        });
      } else {
        if (formState.password !== formState.confirmPassword) {
          toast.error('Passwords do not match');
          return;
        }
        await register({
          name: formState.name,
          email: formState.email,
          password: formState.password,
          password_confirmation: formState.confirmPassword,
          role: formState.role as 'admin' | 'client' | 'tester',
          timezone: formState.timezone,
        });
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Unable to authenticate'
      );
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (token) {
      router.replace('/dashboard');
    }
  }, [token, router]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[--color-background] px-6 py-12">
      <div className="absolute inset-0 bg-gradient-to-br from-[--color-primary-soft] via-transparent to-[--color-success-soft] opacity-80" />
      <div className="relative z-10 grid w-full max-w-5xl gap-10 lg:grid-cols-2">
        <section className="flex flex-col justify-between rounded-[--radius-lg] border border-[--color-border] bg-[--color-surface]/90 p-8 shadow-[--shadow-md] backdrop-blur">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-3 rounded-full border border-[--color-border] bg-[--color-surface-elevated] px-4 py-2 text-xs uppercase tracking-[0.3em] text-[--color-muted]">
              <span>Agentic QA Platform</span>
            </div>
            <h1 className="text-3xl font-semibold text-[--color-ink]">
              Everything you need to run world-class crowdtesting programs.
            </h1>
            <p className="text-sm text-[--color-muted]">
              Align distributed testers, clients, and program managers with a
              cohesive dashboard—complete with OAuth security, granular roles,
              and real-time signals.
            </p>
            <ul className="space-y-3 text-sm text-[--color-ink]">
              <li>• Role-driven workflows for admins, clients, and testers</li>
              <li>• Accessible UI with keyboard-first navigation</li>
              <li>• Responsive layouts tested across mobile & desktop</li>
              <li>• Stripe-ready payout tracking with encrypted metadata</li>
            </ul>
          </div>
          <p className="mt-10 text-xs uppercase tracking-[0.2em] text-[--color-muted]">
            Inspired by Testlio · Powered by Laravel + Next.js · Deploy on Vercel
          </p>
        </section>

        <section className="rounded-[--radius-lg] border border-[--color-border] bg-[--color-surface] p-8 shadow-[--shadow-md]">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-[--color-ink]">
                {mode === 'login' ? 'Welcome back' : 'Create an account'}
              </h2>
              <p className="text-sm text-[--color-muted]">
                Use your workspace credentials to continue.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login' ? 'New? Register' : 'Have an account? Sign in'}
            </Button>
          </div>

          <form
            className="space-y-4"
            onSubmit={handleSubmit}
            noValidate
            aria-live="polite"
          >
            {mode === 'register' && (
              <Input
                label="Full name"
                value={formState.name}
                onChange={(event) =>
                  setFormState((state) => ({
                    ...state,
                    name: event.target.value,
                  }))
                }
                required
              />
            )}
            <Input
              label="Email"
              type="email"
              value={formState.email}
              onChange={(event) =>
                setFormState((state) => ({
                  ...state,
                  email: event.target.value,
                }))
              }
              required
            />
            <Input
              label="Password"
              type="password"
              value={formState.password}
              onChange={(event) =>
                setFormState((state) => ({
                  ...state,
                  password: event.target.value,
                }))
              }
              required
            />
            {mode === 'register' && (
              <>
                <Input
                  label="Confirm password"
                  type="password"
                  value={formState.confirmPassword}
                  onChange={(event) =>
                    setFormState((state) => ({
                      ...state,
                      confirmPassword: event.target.value,
                    }))
                  }
                  required
                />
                <Select
                  label="Role"
                  value={formState.role}
                  onChange={(event) =>
                    setFormState((state) => ({
                      ...state,
                      role: event.target.value,
                    }))
                  }
                >
                  <option value="tester">Tester</option>
                  <option value="client">Client</option>
                  <option value="admin">Admin</option>
                </Select>
                <Input
                  label="Time zone"
                  placeholder="UTC+2"
                  value={formState.timezone}
                  onChange={(event) =>
                    setFormState((state) => ({
                      ...state,
                      timezone: event.target.value,
                    }))
                  }
                />
              </>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting}
            >
              {mode === 'login'
                ? isSubmitting
                  ? 'Signing in…'
                  : 'Sign in'
                : isSubmitting
                ? 'Creating account…'
                : 'Join the workspace'}
            </Button>
          </form>

          <p className="mt-6 text-xs text-[--color-muted]">
            By continuing you agree to the{' '}
            <Link href="#" className="text-[--color-primary] underline">
              terms of service
            </Link>{' '}
            and{' '}
            <Link href="#" className="text-[--color-primary] underline">
              privacy policy
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
