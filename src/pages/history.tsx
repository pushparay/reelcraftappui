import { getAppLayout } from '@/components/layouts/AppLayout';
import { HistoryPage } from '@/components/page/HistoryPage';
import type { NextPageWithLayout } from '@/lib/types/next';

const History: NextPageWithLayout = () => <HistoryPage />;
History.getLayout = getAppLayout('My Projects');

export default History;
