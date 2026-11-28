import { FolderOpen, LayoutGrid, Sparkles, type LucideIcon } from 'lucide-react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import type { ReactNode } from 'react';

import { ThemeToggle } from '@/components/atoms/ThemeToggle';
import { OfflineBanner } from '@/components/molecules/StateViews';
import { cn } from '@/lib/utils/cn';

const NAV: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: '/', label: 'Post Generator', Icon: Sparkles },
  { href: '/#formats', label: 'Formats', Icon: LayoutGrid },
  { href: '/history', label: 'My Projects', Icon: FolderOpen },
];

function Logo({ compact }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2 text-[15px] font-bold tracking-tight">
      <span className="bg-primary flex size-7 items-center justify-center rounded-md text-sm font-black text-white">
        R
      </span>
      <span className={compact ? 'sr-only' : undefined}>REELCRAFT</span>
    </Link>
  );
}

export function AppLayout({ children, title }: { children: ReactNode; title?: string }) {
  const router = useRouter();
  const isActive = (href: string) =>
    href === '/'
      ? router.pathname === '/'
      : !href.includes('#') && router.pathname.startsWith(href);

  const links = (compact: boolean) =>
    NAV.map(({ href, label, Icon }) => (
      <Link
        key={href}
        href={href}
        aria-current={isActive(href) ? 'page' : undefined}
        className={cn(
          'flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
          isActive(href) ? 'bg-muted text-foreground' : 'text-foreground/85 hover:bg-muted',
        )}
      >
        <Icon className={cn('size-4', compact && 'hidden sm:block')} aria-hidden />
        {compact ? label.replace('Post ', '') : label}
      </Link>
    ));

  return (
    <>
      <Head>
        <title>
          {title ? `${title} · ReelCraft` : 'Free AI Social Media Post Generator · ReelCraft'}
        </title>
      </Head>
      <a
        href="#main"
        className="focus:bg-card sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:p-2"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="bg-sidebar fixed inset-y-0 left-0 z-40 hidden w-52 flex-col p-3 lg:flex">
        <div className="px-2 py-2">
          <Logo />
        </div>
        <nav aria-label="Main" className="mt-4 flex flex-col gap-0.5">
          {links(false)}
        </nav>
        <div className="mt-auto">
          <ThemeToggle className="w-full" />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="bg-sidebar sticky top-0 z-40 flex h-14 items-center gap-2 px-3 lg:hidden">
        <Logo compact />
        <nav aria-label="Main" className="ml-auto flex gap-0.5 overflow-x-auto">
          {links(true)}
        </nav>
        <ThemeToggle compact />
      </header>

      <div className="lg:pl-52">
        <OfflineBanner />
        <main id="main" className="min-h-screen">
          {children}
        </main>
      </div>
    </>
  );
}

/** Content pages (job, projects, 404) get a centred container. */
export const getAppLayout = (title?: string, { container = true } = {}) => {
  const Layout = (page: ReactNode) => (
    <AppLayout title={title}>
      {container ? <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">{page}</div> : page}
    </AppLayout>
  );
  return Layout;
};
