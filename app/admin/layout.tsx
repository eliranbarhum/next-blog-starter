import type { Metadata } from 'next';
import config from '@/site.config';

export const metadata: Metadata = {
  title: `Admin — ${config.siteName}`,
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
