import { Suspense } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { ProductsBrowser } from '@/components/products/ProductsBrowser';
import { ProductsPageLayout } from '@/components/products/ProductsPageLayout';
import { SegmentOverview, SegmentFaqs } from '@/components/products/SegmentSections';
import { fetchWpProductCards } from '@/lib/wp-products';
import { wpPageMetadata, resolveSeoText } from '@/lib/wp-seo';
import { segmentPageContent } from '@/data/segment-pages';
import { JsonLd } from '@/components/JsonLd';
import {
  IRRIGATION_DIVISION_ID,
  ORG_ID,
  PIPE_DIVISION_ID,
  standardPageGraph,
} from '@/lib/schema';

interface PageProps {
  params: Promise<{ segment: string }>;
}

// Hero banner per segment slug; any segment not listed falls back to the
// default hero image.
const SEGMENT_HERO_IMAGES: Record<string, string> = {
  'drip-irrigation-system':
    'https://admin.kotharigroupindia.com/wp-content/uploads/2026/12/Drip-Irrigation-System.png',
  'sprinkler-irrigation-system':
    'https://admin.kotharigroupindia.com/wp-content/uploads/2026/12/Sprinkler-Irrigation-system.png',
  'micro-and-mini-sprinklers':
    'https://admin.kotharigroupindia.com/wp-content/uploads/2026/12/Micro-Mini-Sprinklers.png',
  'filters-and-injectors':
    'https://admin.kotharigroupindia.com/wp-content/uploads/2026/12/Filters-Injectors.png',
  'automation-system':
    'https://admin.kotharigroupindia.com/wp-content/uploads/2026/12/Automation-System.png',
  'plumbing-pipes-and-fittings':
    'https://admin.kotharigroupindia.com/wp-content/uploads/2026/12/Plumbing-Pipes-Fittings.png',
  'sewerage-drainage-pipes-and-fittings':
    'https://admin.kotharigroupindia.com/wp-content/uploads/2026/12/Sewerage-Drainage-Pipes-and-Fittings.png',
  'agriculture-pipes-and-fittings':
    'https://admin.kotharigroupindia.com/wp-content/uploads/2026/12/Agriculture-Pipes-Fittings.png',
  'borewell-solution':
    'https://admin.kotharigroupindia.com/wp-content/uploads/2026/12/Borewell-Solution.png',
  'flexible-hose-pipes':
    'https://admin.kotharigroupindia.com/wp-content/uploads/2026/12/Flexible-Hose-Pipes.png',
  'cable-protection':
    'https://admin.kotharigroupindia.com/wp-content/uploads/2026/12/Cable-Protection.png',
};

const DEFAULT_HERO_IMAGE = '/heronew.jpg';

// Single source of truth for both the title tag and the JSON-LD {{PAGE_TITLE}},
// so the two can never drift. Yoast overrides this at runtime when set.
function segmentFallback(segmentSlug: string) {
  return {
    title: `${slugToReadable(segmentSlug)} | Products | Kothari Group`,
    description: `Browse the full range of ${slugToReadable(segmentSlug).toLowerCase()} from Kothari Group — engineered for performance and reliability.`,
  };
}

export async function generateMetadata({ params }: PageProps) {
  const { segment } = await Promise.resolve(params);
  const segmentSlug = decodeURIComponent(segment);
  return wpPageMetadata(segmentSlug, segmentFallback(segmentSlug), `/products/${segmentSlug}`);
}

function slugToReadable(slug: string): string {
  return slug
    .replace(/[-_/]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default async function SegmentProductsPage({ params }: PageProps) {
  const { segment } = await Promise.resolve(params);
  const segmentSlug = decodeURIComponent(segment);

  const products = await fetchWpProductCards();

  const matched = products.find((p) => p.segmentSlug === segmentSlug);

  const segmentLabel = matched?.segmentName || slugToReadable(segmentSlug);
  const activeDivisionSlug =
    matched?.divisionSlug ||
    (segmentSlug
      ? products.find((p) => p.segmentSlug === segmentSlug)?.divisionSlug || ''
      : '');

  const content = segmentPageContent[segmentSlug];

  const heroTitle = segmentLabel;
  const heroDescription = `Browse our range of ${segmentLabel.toLowerCase()} — engineered for performance and reliability.`;
  const heroImage = SEGMENT_HERO_IMAGES[segmentSlug] || DEFAULT_HERO_IMAGE;

  const homeHref =
    activeDivisionSlug === 'pipe-division'
      ? '/pipe-division'
      : activeDivisionSlug === 'irrigation-division'
      ? '/irrigation-division'
      : '/';

  const seo = await resolveSeoText(segmentSlug, segmentFallback(segmentSlug));

  const aboutId =
    activeDivisionSlug === 'pipe-division'
      ? PIPE_DIVISION_ID
      : activeDivisionSlug === 'irrigation-division'
      ? IRRIGATION_DIVISION_ID
      : ORG_ID;

  return (
    <>
      {/* Schema.txt Template 2: segment pages are CollectionPages about their division. */}
      <JsonLd
        data={standardPageGraph({
          path: `/products/${segmentSlug}`,
          pageName: segmentLabel,
          title: seo.title,
          description: seo.description,
          pageType: 'CollectionPage',
          aboutId,
        })}
      />
    <ProductsPageLayout divisionSlug={activeDivisionSlug}>
      {/* Page hero */}
      <div className="relative w-full min-h-[50dvh] sm:min-h-0 sm:aspect-[1376/768] lg:aspect-auto lg:min-h-[50dvh] bg-[#061E33] text-white font-sans overflow-hidden flex flex-col justify-between">
        <div className="absolute inset-0 z-0">
          <img
            src={heroImage}
            alt={`${heroTitle} — Kothari Group products`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/40 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/25 to-black/70 pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 w-full min-h-[50dvh] sm:h-full sm:min-h-0 lg:h-auto lg:min-h-[50dvh] pt-28 sm:pt-20 lg:pt-32 pb-10 sm:pb-5 lg:pb-10 flex flex-col justify-between">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-mono tracking-widest uppercase text-white/60 overflow-x-auto whitespace-nowrap shrink-0">
            <Link href={homeHref} className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <span className="text-white/90 truncate max-w-[220px] sm:max-w-[320px]">{heroTitle}</span>
          </nav>

          <div className="flex flex-col gap-5 sm:gap-3 lg:gap-6 my-auto py-8 sm:py-3 lg:py-8">
            <span className="inline-block self-start text-[11px] font-mono tracking-[0.25em] uppercase text-white border border-white/25 bg-white/10 backdrop-blur-sm px-3 py-1.5 sm:px-2.5 sm:py-1 lg:px-3 lg:py-1.5">
              Products
            </span>
            <h1 className="text-4xl sm:text-4xl md:text-5xl lg:text-7xl font-medium tracking-tighter leading-[1.05] sm:leading-[1.02] lg:leading-[0.98] drop-shadow-xl m-0 p-0 max-w-5xl">
              {heroTitle}
            </h1>
            <p className="text-sm sm:text-xs md:text-sm lg:text-base text-white/85 font-normal leading-relaxed max-w-3xl drop-shadow-sm">
              {heroDescription}
            </p>
          </div>
        </div>
      </div>

      {/* Segment overview */}
      {content && <SegmentOverview content={content} title={segmentLabel} />}

      {/* Products browser */}
      <div className="w-full bg-white py-14 sm:py-20 border-b border-slate-300/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
          <div className="border-b border-slate-300 pb-6">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-tight uppercase font-serif text-slate-900">
              Explore Products
            </h2>
          </div>
          <Suspense
            fallback={
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-72 bg-white border border-slate-200 animate-pulse"
                  />
                ))}
              </div>
            }
          >
            <ProductsBrowser
              products={products}
              initialDivision={activeDivisionSlug}
              initialSegment={segmentSlug}
              initialPage=""
            />
          </Suspense>
        </div>
      </div>

      {/* Segment FAQs */}
      {content && <SegmentFaqs content={content} />}
    </ProductsPageLayout>
    </>
  );
}