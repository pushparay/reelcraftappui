import { ChevronDown } from 'lucide-react';

import type { InputKind, Platform, PlatformSpec } from '@/lib/types/apiTypes';
import { cn } from '@/lib/utils/cn';
import { formatCompatibility } from '@/lib/utils/formatCompat';

export interface FormatSelection {
  platform: Platform | null;
  formatKey: string | null;
}

export type PickerInput = { kind: InputKind; durationS?: number | null } | null;

/**
 * Format dropdown (Template.net's "Square ▾"). Grouped by platform; formats that don't fit the
 * current input are disabled and say why. Before anything is added, every format is selectable.
 */
export function FormatSelect({
  platforms,
  input,
  value,
  onChange,
  className,
}: {
  platforms: PlatformSpec[];
  input: PickerInput;
  value: FormatSelection;
  onChange: (value: FormatSelection) => void;
  className?: string;
}) {
  const current = value.platform && value.formatKey ? `${value.platform}:${value.formatKey}` : '';
  return (
    <div className={cn('relative inline-flex items-center', className)}>
      <select
        aria-label="Format"
        value={current}
        onChange={(e) => {
          const [platform, formatKey] = e.target.value.split(':');
          onChange({ platform: platform as Platform, formatKey });
        }}
        className="hover:bg-muted h-8 max-w-[19rem] cursor-pointer appearance-none truncate rounded-lg bg-transparent py-1 pr-7 pl-2 text-sm font-medium"
      >
        <option value="" disabled>
          Choose format
        </option>
        {platforms.map((p) => (
          <optgroup key={p.key} label={p.name}>
            {p.formats.map((f) => {
              const compat = input ? formatCompatibility(f, input) : { allowed: true };
              return (
                <option key={f.key} value={`${p.key}:${f.key}`} disabled={!compat.allowed}>
                  {p.name} {f.name} · {f.aspect_ratio}
                  {compat.allowed ? '' : ` — ${compat.reason?.toLowerCase()}`}
                </option>
              );
            })}
          </optgroup>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 size-4" aria-hidden />
    </div>
  );
}
