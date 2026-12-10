import type { Metadata } from 'next';
import { AdminRoutesApp } from '@/components/AdminRoutesApp';

export const metadata: Metadata = {
  title: 'Admin | Modern Flash CMS',
  description: 'Manage Firestore routes.',
};

export default function AdminPage() {
  return <AdminRoutesApp />;
}
