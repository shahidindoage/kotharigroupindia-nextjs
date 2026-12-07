'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, ArrowRight, Phone, Mail } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { HeaderDivison } from '@/components/HeaderDivision';
import { Footer } from '@/components/Footer';
import {
  IrrigationproductsMegaMenu,
  irrigationSolutionsMegaMenu,
  PipeproductsMegaMenu,
  pipeSolutionsMegaMenu,
} from '@/data/products';

type Division = 'pipe' | 'irrigation';

const CERTIFICATIONS = [
  'ISO 9001 Quality System',
  'BIS IS 15778 / IS 4985',
  'IS 13488 Micro Irrigation',
  'PMKSY Govt. Subsidy Certified',
  'RoHS Lead-Free Formulation',
];

const QUICK_LINKS = [
  { label: 'Our Legacy', target: '/about-us' },
  { label: 'Leadership', target: '/our-management' },
  { label: 'Career', target: '/career' },
  { label: 'Sustainability', target: '/sustainability' },
  { label: 'Blogs', target: '/blogs' },
  { label: 'News & Articles', target: '/press-release' },
  { label: 'Contact Us', target: '/contact-us' },
];

const FOOTER_DATA: Record<Division, Record<string, unknown>> = {
  pipe: {
    contact: { phone: '+91 9307309583', email: 'sales.pipe@kotharigroupindia.com' },
    productSegments: ['Pipe Division'],
    quickLinks: QUICK_LINKS,
    certifications: CERTIFICATIONS,
  },
  irrigation: {
    contact: { phone: '+91 9307309582', email: 'sales.irrigation@kotharigroupindia.com' },
    productSegments: ['Irrigation Division'],
    quickLinks: QUICK_LINKS,
    certifications: CERTIFICATIONS,
  },
};

const THEME = {
  pipe: {
    name: 'Pipe Division',
    accent: '#1575B3',
    accentDark: '#0E588A',
    softBg: '#EAF4FB',
    softBorder: '#DCEAF5',
    phone: '+91 9307309583',
    email: 'sales.pipe@kotharigroupindia.com',
    exploreHref: '/pipe-division',
    exploreLabel: 'Explore Pipe Division',
    productsMegaMenu: PipeproductsMegaMenu,
    solutionsMegaMenu: pipeSolutionsMegaMenu,
  },
  irrigation: {
    name: 'Irrigation Division',
    accent: '#1E8E3E',
    accentDark: '#166C2F',
    softBg: '#EAF8EF',
    softBorder: '#C8E6C9',
    phone: '+91 9307309582',
    email: 'sales.irrigation@kotharigroupindia.com',
    exploreHref: '/irrigation-division',
    exploreLabel: 'Explore Irrigation Division',
    productsMegaMenu: IrrigationproductsMegaMenu,
    solutionsMegaMenu: irrigationSolutionsMegaMenu,
  },
} as const;

interface ThankYouPageProps {
  division: Division;
  /** Optional overrides so the same layout can serve different forms. */
  title?: string;
  message?: string;
  exploreLabel?: string;
  exploreHref?: string;
}

export function ThankYouPage({
  division,
  title = 'Thank You!',
  message,
  exploreLabel,
  exploreHref,
}: ThankYouPageProps) {
  const theme = THEME[division];
  const resolvedExploreHref = exploreHref ?? theme.exploreHref;
  const resolvedExploreLabel = exploreLabel ?? theme.exploreLabel;

  return (
    <AppShell>
      <div className="text-left">
        <HeaderDivison
          solid
          productsMegaMenu={theme.productsMegaMenu}
          solutionsMegaMenu={theme.solutionsMegaMenu}
        />

        <section className="relative overflow-hidden bg-[#F5FAFF] px-4 pt-32 pb-20 sm:pt-40 sm:pb-28">
          {/* soft accent glow */}
          <div
            className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full opacity-20 blur-3xl"
            style={{ backgroundColor: theme.accent }}
          />
          <div
            className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full opacity-10 blur-3xl"
            style={{ backgroundColor: theme.accent }}
          />

          <div className="relative mx-auto max-w-2xl text-center">
            <div
              className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full shadow-lg"
              style={{ backgroundColor: theme.accent }}
            >
              <CheckCircle2 className="h-10 w-10 text-white" strokeWidth={2.5} />
            </div>

            <span
              className="mb-4 inline-block border px-3 py-1 text-[11px] font-mono uppercase tracking-[0.25em]"
              style={{
                color: theme.accent,
                borderColor: theme.softBorder,
                backgroundColor: theme.softBg,
              }}
            >
              {theme.name}
            </span>

            <h1 className="mb-4 text-4xl font-semibold tracking-tight text-[#111111] sm:text-5xl">
              {title}
            </h1>

            <p className="mx-auto mb-8 max-w-xl text-base leading-relaxed text-[#5F6B7A]">
              {message ?? (
                <>
                  Your enquiry has been received successfully. A representative from our{' '}
                  <span className="font-semibold" style={{ color: theme.accent }}>
                    {theme.name}
                  </span>{' '}
                  team will get in touch with you within 24 business hours.
                </>
              )}
            </p>

            <div className="mb-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={resolvedExploreHref}
                className="inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-white shadow-sm transition-opacity hover:opacity-90 sm:w-auto"
                style={{ backgroundColor: theme.accent }}
              >
                {resolvedExploreLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/"
                className="inline-flex w-full items-center justify-center gap-2 border border-[#DCEAF5] bg-white px-6 py-3.5 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F5FAFF] sm:w-auto"
              >
                Back to Home
              </Link>
            </div>

            {/* <div className="mx-auto grid max-w-md grid-cols-1 gap-3 text-left sm:grid-cols-2">
              <a
                href={`tel:${theme.phone.replace(/\s+/g, '')}`}
                className="flex items-center gap-3 border border-[#DCEAF5] bg-white px-4 py-3 text-sm text-[#5F6B7A] transition-colors hover:bg-[#F5FAFF]"
              >
                <Phone className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
                <span className="font-medium text-[#111111]">{theme.phone}</span>
              </a>
              <a
                href={`mailto:${theme.email}`}
                className="flex items-center gap-3 border border-[#DCEAF5] bg-white px-4 py-3 text-sm text-[#5F6B7A] transition-colors hover:bg-[#F5FAFF]"
              >
                <Mail className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
                <span className="truncate font-medium text-[#111111]">{theme.email}</span>
              </a>
            </div> */}
          </div>
        </section>

        <Footer footerData={FOOTER_DATA[division]} />
      </div>
    </AppShell>
  );
}
