'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { reducedMotion } from 'expressivetail';
import { tabs, type SettingsTab } from '../data/settings';
import { useShell } from '../components/layout/ShellContext';
import { BillingPanel, SecurityPanel } from '../components/settings/AccountPanels';
import { AppearancePanel, NotificationsPanel } from '../components/settings/PreferencePanels';
import { ProfilePanel } from '../components/settings/ProfilePanel';
import { KitTabs } from '../components/showcase/kit';
import { Icon, PageHeader } from '../components/ui';
import { springEasing } from '../lib/motion';

const PANELS: Record<SettingsTab, () => ReactNode> = {
  profile: ProfilePanel, notifications: NotificationsPanel, appearance: AppearancePanel, security: SecurityPanel, billing: BillingPanel,
};
const isTab = (v: string | null): v is SettingsTab => tabs.some(t => t.key === v);

export default function Settings() {
  const { params, path } = useShell();
  const asked = params.get('tab');
  const [tab, setTab] = useState<SettingsTab>(isTab(asked) ? asked : 'profile');
  const root = useRef<HTMLDivElement>(null);
  const changed = useRef(false);

  // follow ?tab= when it changes from outside (e.g. the account menu's "Billing")
  useEffect(() => { if (isTab(asked)) setTab(asked); }, [asked]);

  useEffect(() => {
    if (!changed.current) return;
    const p = root.current?.querySelector(`#settings-panel-${tab}`);
    if (p && !reducedMotion()) p.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }], { duration: 380, easing: springEasing() || 'ease-out' });
  }, [tab]);

  const select = (t: SettingsTab) => {
    changed.current = true;
    setTab(t);
    // keep the URL shareable without adding history entries (vanilla: history.replaceState)
    window.history.replaceState(window.history.state, '', `${path}?tab=${t}`);
  };

  return (
    <div ref={root} className="grid grid-cols-1 gap-4">
      <PageHeader title="Settings" sub="Your profile, notifications, appearance and billing." />
      <KitTabs idBase="settings" label="Settings sections" pill value={tab} onChange={select}
        items={tabs.map(t => ({ value: t.key, label: <><Icon name={t.icon} /><span className="hidden sm:inline">{t.label}</span><span className="sm:hidden sr-only">{t.label}</span></> }))} />
      {tabs.map(t => {
        const Panel = PANELS[t.key];
        return (
          <div key={t.key} role="tabpanel" id={`settings-panel-${t.key}`} aria-labelledby={`settings-tab-${t.key}`} tabIndex={0} hidden={tab !== t.key} className="outline-none">
            <Panel />
          </div>
        );
      })}
    </div>
  );
}
