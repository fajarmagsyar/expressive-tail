'use client';

import { useState, type FormEvent } from 'react';
import { Button, Chip, ConnectedGroup, Dialog, Slider, Switch, TextField, useSnackbar } from '../ui';

export function ReportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const snack = useSnackbar();
  const [type, setType] = useState<'sales' | 'traffic' | 'inventory'>('sales');
  const [inc, setInc] = useState<Record<string, boolean>>({ Charts: true, 'Top products': true, Refunds: false, 'Raw CSV': false });
  const submit = (e: FormEvent) => { e.preventDefault(); onClose(); snack('Report queued. We’ll email you when it’s ready'); };
  return (
    <Dialog open={open} onClose={onClose} title="New report" description="We'll crunch the numbers and send it to your inbox.">
      <form className="mt-6 flex flex-col gap-5" onSubmit={submit}>
        <TextField label="Report name" defaultValue="Holiday sales recap" required />
        <div>
          <div className="label-caps mb-2">Type</div>
          <ConnectedGroup showCheck value={type} onChange={setType} label="Report type"
            options={[{ value: 'sales', label: 'Sales' }, { value: 'traffic', label: 'Traffic' }, { value: 'inventory', label: 'Inventory' }]} />
        </div>
        <div>
          <div className="label-caps mb-2">Include</div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(inc).map(k => <Chip key={k} selected={inc[k]} onClick={() => setInc(s => ({ ...s, [k]: !s[k] }))}>{k}</Chip>)}
          </div>
        </div>
        <div>
          <div className="label-caps mb-2">Detail level</div>
          <Slider defaultValue={60} label="Detail level" />
        </div>
        <label className="flex items-center justify-between gap-4">
          <span><span className="font-semibold block">Email me when ready</span><span className="text-xs text-on-surface-variant">rae@bloom.store</span></span>
          <Switch as="span" defaultChecked />
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="text" onClick={onClose}>Cancel</Button>
          <Button type="submit" icon="auto_awesome">Create report</Button>
        </div>
      </form>
    </Dialog>
  );
}
