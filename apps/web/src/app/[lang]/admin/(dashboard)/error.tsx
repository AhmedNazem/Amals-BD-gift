'use client';
import { PageError } from '@/components/admin/pages/page-states';

export default function StudioPageError({ retry }: { retry: () => void }) {
  return <PageError retry={retry} />;
}
