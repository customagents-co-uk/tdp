import BrokerageApp from '@/components/BrokerageApp';
import { getDomainsCatalog } from '@/lib/hostinger-headless';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { domains } = await getDomainsCatalog();

  return <BrokerageApp initialDomains={domains} />;
}
