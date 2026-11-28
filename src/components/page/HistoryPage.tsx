import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { useJobHistory } from '@/apis/generator/adapters/useJobHistory';
import { EmptyState, ErrorState } from '@/components/molecules/StateViews';
import { HistoryGrid } from '@/components/organisms/HistoryGrid';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { friendlyError } from '@/lib/constants/errors';

export function HistoryPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch, isPlaceholderData } = useJobHistory(page);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">My Projects</h1>
          <p className="text-muted-foreground text-sm">
            Everything generated in this browser over the last 7 days.
          </p>
        </div>
        <Button asChild>
          <Link href="/">
            <Plus aria-hidden /> New post
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4]" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={friendlyError((error as { code?: string }).code)}
          onRetry={() => refetch()}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="Nothing here yet"
          description="Your generated posts will show up here."
          action={
            <Button asChild variant="outline">
              <Link href="/">Create your first post</Link>
            </Button>
          }
        />
      ) : (
        <div className={isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}>
          <HistoryGrid items={data.items} />
          {data.pagination.total_pages > 1 && (
            <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft aria-hidden /> Previous
              </Button>
              <span className="text-muted-foreground text-sm tabular-nums">
                Page {page} of {data.pagination.total_pages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.pagination.total_pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next <ChevronRight aria-hidden />
              </Button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
