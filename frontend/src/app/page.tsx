import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[--color-background]">
      <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-br from-[--color-primary-soft] via-transparent to-[--color-success-soft]" />
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[--color-primary-soft] text-[--color-primary]">
            TF
          </span>
          <div>
            <p className="text-lg font-semibold text-[--color-ink]">
              Testfield
            </p>
            <p className="text-xs uppercase tracking-[0.3em] text-[--color-muted]">
              Crowdtesting Platform
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/login" className="text-[--color-muted] hover:text-[--color-primary]">
            Sign in
          </Link>
          <Button variant="primary" size="sm" as="a" href="/login">
            Launch console
          </Button>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-12 px-6 py-12 lg:flex-row lg:items-center">
        <div className="max-w-xl space-y-6">
          <Badge tone="info">Built for distributed QA leaders</Badge>
          <h1 className="text-4xl font-semibold leading-tight text-[--color-ink] lg:text-5xl">
            Coordinate exploratory, regression, and localization testing from a
            single, responsive control tower.
          </h1>
          <p className="text-base text-[--color-muted]">
            Testfield mirrors the operational rigor of platforms like Testlio and
            uTest—combining a Laravel API, Passport-secured OAuth flows, and a
            polished Next.js front end engineered for Vercel deployment.
          </p>
          <div className="flex flex-wrap gap-3 text-sm">
            <Badge tone="neutral">Role-based dashboards</Badge>
            <Badge tone="info">Encrypted payouts</Badge>
            <Badge tone="success">WCAG 2.1 compliant</Badge>
            <Badge tone="neutral">Real-time notifications</Badge>
          </div>
          <div className="flex gap-3 pt-4">
            <Button variant="primary" size="lg" as="a" href="/login">
              Access workspace
            </Button>
            <Button variant="secondary" size="lg">
              Request demo
            </Button>
          </div>
        </div>
        <div className="w-full max-w-lg rounded-[--radius-lg] border border-[--color-border] bg-[--color-surface] p-6 shadow-[--shadow-md]">
          <h2 className="mb-4 text-sm uppercase tracking-[0.2em] text-[--color-muted]">
            Platform Snapshot
          </h2>
          <dl className="grid grid-cols-2 gap-6 text-sm text-[--color-ink]">
            <div>
              <dt className="text-xs uppercase tracking-wide text-[--color-muted]">
                Active projects
              </dt>
              <dd className="text-2xl font-semibold">32</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-[--color-muted]">
                Global testers
              </dt>
              <dd className="text-2xl font-semibold">4,850</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-[--color-muted]">
                Avg. triage time
              </dt>
              <dd className="text-2xl font-semibold text-[--color-success]">
                3.6h
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-[--color-muted]">
                Payout accuracy
              </dt>
              <dd className="text-2xl font-semibold text-[--color-success]">
                99.2%
              </dd>
            </div>
          </dl>
          <p className="mt-6 text-xs text-[--color-muted]">
            Deployable with a single Vercel command. Backend powered by Laravel 10,
            Passport OAuth, and encrypted payment metadata.
          </p>
        </div>
      </main>
    </div>
  );
}
