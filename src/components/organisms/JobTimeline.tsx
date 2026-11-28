import { Check, Loader2, X } from 'lucide-react';

import { Progress } from '@/components/ui/progress';
import { STAGES } from '@/lib/constants';
import type { Job } from '@/lib/types/apiTypes';
import { cn } from '@/lib/utils/cn';

export function stageIndex(job: Pick<Job, 'stage' | 'status'>) {
  if (job.status === 'succeeded') return STAGES.length - 1;
  const i = STAGES.findIndex((s) => s.key === job.stage);
  return i < 0 ? 0 : i;
}

export function JobTimeline({ job }: { job: Job }) {
  const current = stageIndex(job);
  const failed = job.status === 'failed' || job.status === 'cancelled';
  const lastMessage = job.events[job.events.length - 1]?.message;
  return (
    <div className="space-y-4">
      <ol className="grid grid-cols-6 gap-1" aria-label="Processing stages">
        {STAGES.map((stage, i) => {
          const done = i < current || job.status === 'succeeded';
          const active = i === current && !done;
          const broken = active && failed;
          return (
            <li
              key={stage.key}
              className="flex flex-col items-center gap-1.5 text-center"
              aria-current={active ? 'step' : undefined}
            >
              <span
                className={cn(
                  'flex size-8 items-center justify-center rounded-full border-2 text-xs transition-colors',
                  done && 'border-success bg-success text-white',
                  active && !broken && 'border-primary text-primary',
                  broken && 'border-destructive bg-destructive text-white',
                  !done && !active && 'text-muted-foreground',
                )}
              >
                {done ? (
                  <Check className="size-4" aria-hidden />
                ) : broken ? (
                  <X className="size-4" aria-hidden />
                ) : active ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  i + 1
                )}
              </span>
              <span
                className={cn(
                  'text-[10px] sm:text-xs',
                  active || done ? 'font-medium' : 'text-muted-foreground',
                )}
              >
                {stage.label}
              </span>
            </li>
          );
        })}
      </ol>
      <div className="space-y-1.5">
        <div className="flex justify-between text-sm">
          <span aria-live="polite">{lastMessage}</span>
          <span className="text-muted-foreground tabular-nums">{job.progress}%</span>
        </div>
        <Progress
          value={job.progress}
          aria-label="Job progress"
          indicatorClassName={
            failed ? 'bg-destructive' : job.status === 'succeeded' ? 'bg-success' : undefined
          }
        />
      </div>
    </div>
  );
}
