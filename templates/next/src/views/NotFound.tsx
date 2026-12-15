'use client';

import { Button, Shape } from '../components/ui';
import { useShell } from '../components/layout/ShellContext';

export default function NotFound() {
  const { navigate } = useShell();
  return (
    <section className="card bg-surface-container-low p-10 sm:p-16 min-h-[60vh] grid place-items-center text-center mt-2">
      <div className="flex flex-col items-center">
        <Shape shape="burst12" spin="slow" fill="var(--md-primary-container)" className="w-40 h-40" />
        <h1 className="display text-[64px] mt-6 outline-none" tabIndex={-1} data-page-title>404</h1>
        <p className="text-lg text-on-surface-variant mt-3 max-w-md">This page wandered off. Let’s get you back somewhere blooming.</p>
        <div className="flex flex-wrap justify-center gap-2 mt-8">
          <Button size="md" icon="home" onClick={() => navigate('/')}>Back to dashboard</Button>
          <Button size="md" variant="tonal" icon="help" onClick={() => navigate('/help')}>Get help</Button>
        </div>
      </div>
    </section>
  );
}
