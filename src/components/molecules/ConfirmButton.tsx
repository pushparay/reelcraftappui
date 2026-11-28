import { Loader2 } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

import { Button, type ButtonProps } from '@/components/ui/button';

/** Two-step destructive button: first click arms it, second click confirms. Disarms after 4s. */
export function ConfirmButton({
  children,
  confirmLabel = 'Click again to confirm',
  pending,
  onConfirm,
  ...props
}: ButtonProps & {
  confirmLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
  children: ReactNode;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <Button
      {...props}
      variant={armed ? 'destructive' : (props.variant ?? 'ghost')}
      disabled={pending || props.disabled}
      aria-live="polite"
      onClick={() => (armed ? onConfirm() : setArmed(true))}
    >
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {armed ? confirmLabel : children}
    </Button>
  );
}
