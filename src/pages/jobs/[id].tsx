import { useRouter } from 'next/router';

import { getAppLayout } from '@/components/layouts/AppLayout';
import { JobPage } from '@/components/page/JobPage';
import type { NextPageWithLayout } from '@/lib/types/next';

const JobDetail: NextPageWithLayout = () => {
  const { query, isReady } = useRouter();
  const id = isReady && typeof query.id === 'string' ? query.id : undefined;
  return <JobPage id={id} />;
};
JobDetail.getLayout = getAppLayout('Job');

export default JobDetail;
