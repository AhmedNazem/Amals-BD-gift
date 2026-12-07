'use client';
import { RecoveryDocument } from '@/components/recovery/document';
export default function GlobalError({ retry }: { retry: () => void }) {
  return <RecoveryDocument code={500} retry={retry}/>;
}
