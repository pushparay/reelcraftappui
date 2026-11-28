import { Toaster as Sonner } from 'sonner';

export const Toaster = () => (
  <Sonner
    position="top-center"
    theme="system"
    richColors
    closeButton
    toastOptions={{ duration: 4000 }}
  />
);
