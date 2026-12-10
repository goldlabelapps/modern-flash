import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminRoutesApp } from '@/components/AdminRoutesApp';

export const metadata: Metadata = {
  title: 'Admin | Modern Flash CMS',
  description: 'Manage Firestore routes.',
};

export default function AdminPage() {
  return (
    <Suspense fallback={<div style={{ padding: '3rem 1.5rem' }}>Loading admin...</div>}>
      <AdminRoutesApp />
    </Suspense>
  );
}
