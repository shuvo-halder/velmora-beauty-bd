'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { storefrontApi } from '../../services/storefrontApi';
import { LandingPage as LandingPageType, LandingPageBlock } from '../../types/storefront';
import { SmartImage } from '../common/SmartImage';
import { SEO } from '../common/SEO';

function parseBlocks(content: string): LandingPageBlock[] {
  try {
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed.filter((block) => block && typeof block.type === 'string') : [];
  } catch {
    return [];
  }
}

function ActionLink({ href, children, className = '' }: { href?: string; children: React.ReactNode; className?: string }) {
  if (!href) return null;
  const isExternal = /^https?:\/\//i.test(href);
  if (isExternal) return <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
  return <Link href={href.startsWith('/') || href.startsWith('#') ? href : `/${href}`} className={className}>{children}</Link>;
}

function Block({ block }: { block: LandingPageBlock }) {
  switch (block.type) {
    case 'hero':
      return (
        <section className={`relative overflow-hidden rounded-3xl px-6 py-16 sm:px-12 lg:px-20 ${block.bgType === 'dark' ? 'bg-slate-950 text-white' : block.bgType === 'light' ? 'bg-white text-slate-900 border border-slate-100' : 'bg-gradient-to-br from-primary to-primary-hover text-white'}`}>
          {block.imageUrl && <SmartImage src={block.imageUrl} alt={block.title || 'Landing page visual'} fill sizes="(max-width: 768px) 100vw, 50vw" containerClassName="absolute inset-0 opacity-20" className="object-cover" fallbackType="banner" />}
          <div className="relative max-w-2xl space-y-5">
            {block.title && <h1 className="text-4xl font-black tracking-tight sm:text-6xl">{block.title}</h1>}
            {block.subtitle && <p className="max-w-xl text-base leading-relaxed opacity-85 sm:text-xl">{block.subtitle}</p>}
            <ActionLink href={block.ctaUrl} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-lg transition hover:-translate-y-0.5">{block.ctaText || 'Learn more'} <ArrowRight size={16} /></ActionLink>
          </div>
        </section>
      );
    case 'text':
      return <section className={`mx-auto max-w-3xl py-8 ${block.align === 'center' ? 'text-center' : block.align === 'right' ? 'text-right' : 'text-left'}`}><div className="space-y-3">{block.heading && <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{block.heading}</h2>}<p className="whitespace-pre-line text-base leading-8 text-slate-600">{block.body}</p></div></section>;
    case 'image':
      return <figure className="overflow-hidden rounded-2xl bg-slate-100"><SmartImage src={block.url} alt={block.alt || 'Landing page image'} width={1600} height={900} sizes="100vw" className={`w-full ${block.aspectRatio === 'square' ? 'aspect-square' : block.aspectRatio === '4:3' ? 'aspect-[4/3]' : block.aspectRatio === '16:9' ? 'aspect-video' : 'h-auto'} object-cover`} fallbackType="banner" />{block.caption && <figcaption className="px-4 py-3 text-center text-sm text-slate-500">{block.caption}</figcaption>}</figure>;
    case 'cta':
      return <section className={`rounded-3xl px-6 py-12 text-center sm:px-12 ${block.theme === 'dark' ? 'bg-slate-950 text-white' : block.theme === 'secondary' ? 'bg-slate-100 text-slate-900' : 'bg-primary text-white'}`}><h2 className="text-3xl font-black">{block.title}</h2><p className="mx-auto mt-3 max-w-2xl opacity-80">{block.description}</p><ActionLink href={block.buttonLink} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900">{block.buttonText || 'Get started'} <ArrowRight size={16} /></ActionLink></section>;
    case 'features':
      return <section className="space-y-7 py-8"><div className="text-center"><h2 className="text-2xl font-bold sm:text-3xl">{block.title}</h2>{block.description && <p className="mx-auto mt-2 max-w-2xl text-slate-500">{block.description}</p>}</div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{(block.items || []).map((item) => <article key={item.id || item.title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"><h3 className="font-bold">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{item.description}</p></article>)}</div></section>;
    case 'faq':
      return <section className="mx-auto max-w-3xl space-y-6 py-8"><div className="text-center"><h2 className="text-2xl font-bold sm:text-3xl">{block.title}</h2>{block.description && <p className="mt-2 text-slate-500">{block.description}</p>}</div><div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5">{(block.items || []).map((item) => <details key={item.id || item.question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{item.question}<ChevronDown size={18} className="shrink-0 transition group-open:rotate-180" /></summary><p className="pt-3 text-sm leading-6 text-slate-600">{item.answer}</p></details>)}</div></section>;
    default:
      return null;
  }
}

export function LandingPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const [page, setPage] = useState<LandingPageType | null>(null);
  const [loading, setLoading] = useState(true);
  const blocks = useMemo(() => page ? parseBlocks(page.content) : [], [page]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    storefrontApi.getLandingPageBySlug(slug).then((result) => {
      if (active) { setPage(result); setLoading(false); }
    }).catch(() => { if (active) { setPage(null); setLoading(false); } });
    return () => { active = false; };
  }, [slug]);

  if (loading) return <div className="min-h-[60vh] animate-pulse bg-bg" />;
  if (!page || blocks.length === 0) return <div className="flex min-h-[60vh] items-center justify-center px-4 text-center"><div><h1 className="text-2xl font-bold">Page not found</h1><p className="mt-2 text-slate-500">This landing page is unavailable.</p></div></div>;

  const description = page.seoMetadata?.description || `${page.name} at our official store.`;
  return <div className="bg-bg"><SEO title={page.seoMetadata?.title || page.name} description={description} /><div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">{blocks.map((block, index) => <Block key={block.id || `${block.type}-${index}`} block={block} />)}</div></div>;
}
