import { CheckCircle2, CircleSlash, Clock, Loader2, XCircle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import type { JobStatus } from '@/lib/types/apiTypes';

const MAP = {
  queued: { label: 'Queued', variant: 'secondary', Icon: Clock },
  processing: { label: 'Processing', variant: 'default', Icon: Loader2 },
  succeeded: { label: 'Ready', variant: 'success', Icon: CheckCircle2 },
  failed: { label: 'Failed', variant: 'destructive', Icon: XCircle },
  cancelled: { label: 'Cancelled', variant: 'secondary', Icon: CircleSlash },
} as const;

export function StatusBadge({ status }: { status: JobStatus }) {
  const { label, variant, Icon } = MAP[status];
  return (
    <Badge variant={variant}>
      <Icon className={status === 'processing' ? 'size-3 animate-spin' : 'size-3'} aria-hidden />
      {label}
    </Badge>
  );
}
