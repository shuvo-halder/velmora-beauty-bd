import type { Metadata } from 'next';
import { LandingPage } from '../../../src/components/content/LandingPage';
import { getLandingPageMetadata } from '../../../src/lib/seo';

export async function generateMetadata({ params }: { params: { slug: string } | Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  return getLandingPageMetadata(resolvedParams.slug);
}

export default function LandingPageRoute() {
  return <LandingPage />;
}
