import { notFound } from 'next/navigation';

// Pages not built yet (/analytics, /calendar, …) fall through to the in-shell 404.
export default function Unbuilt() {
  notFound();
}
