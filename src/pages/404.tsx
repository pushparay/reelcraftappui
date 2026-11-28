import Link from 'next/link';

import { getAppLayout } from '@/components/layouts/AppLayout';
import { Button } from '@/components/ui/button';
import type { NextPageWithLayout } from '@/lib/types/next';

const NotFound: NextPageWithLayout = () => (
  <div className="flex flex-col items-center gap-4 py-20 text-center">
    <p className="text-5xl font-bold">404</p>
    <p className="text-muted-foreground">This page doesn&apos;t exist.</p>
    <Button asChild>
      <Link href="/">Create a post</Link>
    </Button>
  </div>
);
NotFound.getLayout = getAppLayout('Not found');

export default NotFound;
