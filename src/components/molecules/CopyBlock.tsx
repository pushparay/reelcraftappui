import { Check, Copy } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useCopyToClipboard } from '@/lib/hooks/useCopyToClipboard';

export function CopyBlock({
  label,
  text,
  multiline = true,
}: {
  label: string;
  text: string;
  multiline?: boolean;
}) {
  const { copied, copy } = useCopyToClipboard();
  if (!text) return null;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          {label}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => copy(text, label)}
          aria-label={`Copy ${label}`}
        >
          {copied === label ? <Check aria-hidden /> : <Copy aria-hidden />}
          {copied === label ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <div
        className={
          multiline
            ? 'bg-muted rounded-lg p-3 text-sm leading-relaxed whitespace-pre-wrap'
            : 'bg-muted rounded-lg p-3 text-sm'
        }
      >
        {text}
      </div>
    </div>
  );
}
