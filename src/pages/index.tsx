import { getAppLayout } from '@/components/layouts/AppLayout';
import { CreatePage } from '@/components/page/CreatePage';
import type { NextPageWithLayout } from '@/lib/types/next';

const Home: NextPageWithLayout = () => <CreatePage />;
Home.getLayout = getAppLayout(undefined, { container: false });

export default Home;
