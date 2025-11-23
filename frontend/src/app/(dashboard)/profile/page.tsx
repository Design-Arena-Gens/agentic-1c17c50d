'use client';

import { useState } from 'react';
import { useAuth } from '@/stores/auth-context';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import toast from 'react-hot-toast';
import { ENV } from '@/constants/env';

type ProfileFormState = {
  name: string;
  title: string;
  bio: string;
  timezone: string;
  avatarUrl: string;
};

export default function ProfilePage() {
  const { user, token, setUser, authorizedFetcher } = useAuth();
  const [form, setForm] = useState<ProfileFormState>({
    name: user?.name ?? '',
    title: user?.title ?? '',
    bio: user?.bio ?? '',
    timezone: user?.timezone ?? '',
    avatarUrl: user?.avatarUrl ?? '',
  });
  const [isSaving, setIsSaving] = useState(false);

  if (!user || !token) return null;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        name: form.name,
        title: form.title,
        bio: form.bio,
        timezone: form.timezone,
        avatar_url: form.avatarUrl || null,
      };
      const response = await authorizedFetcher(
        `${ENV.API_BASE_URL}/users/${user.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }
      );
      setUser(response);
      toast.success('Profile updated');
    } catch (error) {
      console.error(error);
      toast.error('Unable to update profile right now.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader className="items-start justify-between gap-6">
          <div className="flex items-center gap-3">
            <Avatar
              name={user.name}
              src={form.avatarUrl || undefined}
              size={64}
            />
            <div>
              <CardTitle>{user.name}</CardTitle>
              <CardDescription>
                {user.title ?? 'Add a professional headline to boost visibility.'}
              </CardDescription>
              <div className="mt-2 flex gap-2">
                <Badge tone="neutral">{user.role}</Badge>
                <Badge tone="info">{user.email}</Badge>
              </div>
            </div>
          </div>
          <div className="space-y-2 text-sm text-[--color-muted]">
            <p>
              Member since{' '}
              {new Date(user.createdAt ?? Date.now()).toLocaleDateString()}
            </p>
            <p>
              Last updated{' '}
              {new Date(user.updatedAt ?? Date.now()).toLocaleDateString()}
            </p>
          </div>
        </CardHeader>
      </Card>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card className="space-y-6">
          <CardHeader>
            <div>
              <CardTitle>Professional details</CardTitle>
              <CardDescription>
                Share your strengths so clients and program managers can match you
                with the right cycles.
              </CardDescription>
            </div>
          </CardHeader>
          <div className="grid gap-4 px-6 pb-6">
            <Input
              label="Full name"
              value={form.name}
              onChange={(event) =>
                setForm((state) => ({ ...state, name: event.target.value }))
              }
              required
            />
            <Input
              label="Headline"
              placeholder="e.g., Senior Mobile QA Lead"
              value={form.title}
              onChange={(event) =>
                setForm((state) => ({ ...state, title: event.target.value }))
              }
            />
            <label className="flex flex-col gap-1.5 text-sm text-[--color-ink]">
              <span className="font-semibold text-[--color-muted]">
                Professional bio
              </span>
              <textarea
                value={form.bio}
                onChange={(event) =>
                  setForm((state) => ({ ...state, bio: event.target.value }))
                }
                rows={5}
                className="rounded-[--radius-sm] border border-[--color-border] bg-[--color-surface] px-3 py-2 text-sm text-[--color-ink] focus-visible:border-[--color-primary] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[--color-primary-soft]"
                placeholder="Showcase expertise, domains, and achievements."
              />
              <span className="text-xs text-[--color-muted]">
                Highlight your niche tools, devices, or languages.
              </span>
            </label>
            <Input
              label="Time zone"
              placeholder="e.g., UTC+2"
              value={form.timezone}
              onChange={(event) =>
                setForm((state) => ({
                  ...state,
                  timezone: event.target.value,
                }))
              }
            />
            <Input
              label="Avatar URL"
              placeholder="https://"
              value={form.avatarUrl}
              onChange={(event) =>
                setForm((state) => ({
                  ...state,
                  avatarUrl: event.target.value,
                }))
              }
            />
          </div>
          <div className="flex items-center justify-between border-t border-[--color-border] bg-[--color-surface-elevated] px-6 py-4">
            <span className="text-xs text-[--color-muted]">
              Changes apply instantly across dashboards and invites.
            </span>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving…' : 'Save profile'}
            </Button>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification preferences</CardTitle>
              <CardDescription>
                Real-time alerts keep you aligned with triage priorities.
              </CardDescription>
            </CardHeader>
            <div className="space-y-3 px-6 pb-6 text-sm text-[--color-ink]">
              <ToggleOption
                title="New project invitations"
                description="Receive instant alerts when coordinators invite you to test cycles."
              />
              <ToggleOption
                title="Submission feedback"
                description="Stay informed about acceptance, replication, or clarifications."
              />
              <ToggleOption
                title="Payment releases"
                description="Know when incentive payouts move from escrow to your wallet."
              />
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Security posture</CardTitle>
              <CardDescription>
                You’re using OAuth tokens secured via Laravel Passport.
              </CardDescription>
            </CardHeader>
            <ul className="px-6 pb-6 text-sm text-[--color-ink]">
              <li className="mb-3">
                <span className="font-semibold text-[--color-success]">
                  Enabled
                </span>{' '}
                Multi-factor authentication via authenticator app.
              </li>
              <li className="mb-3">
                Active session count: <strong>3 devices</strong>.
              </li>
              <li>
                Last password rotation:{' '}
                <strong>
                  {new Date(user.updatedAt ?? Date.now()).toLocaleString()}
                </strong>
                . Consider rotating monthly.
              </li>
            </ul>
            <div className="border-t border-[--color-border] bg-[--color-surface-elevated] px-6 py-4">
              <Button variant="secondary" size="sm">
                Review active sessions
              </Button>
            </div>
          </Card>
        </div>
      </form>
    </div>
  );
}

function ToggleOption({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const [enabled, setEnabled] = useState(true);
  return (
    <label className="flex items-start justify-between gap-3 rounded-[--radius-md] border border-[--color-border] bg-[--color-surface] px-4 py-3">
      <div>
        <p className="text-sm font-semibold text-[--color-ink]">{title}</p>
        <p className="text-xs text-[--color-muted]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        className={`relative h-6 w-11 rounded-full transition ${
          enabled ? 'bg-[--color-primary]' : 'bg-[--color-border]'
        }`}
        onClick={() => setEnabled((state) => !state)}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${
            enabled ? 'right-0.5' : 'left-0.5'
          }`}
        />
      </button>
    </label>
  );
}
