import type { Metadata } from 'next';
import { ThankYouPage } from '@/components/thank-you/ThankYouPage';
import { abs } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Thank You | Get in Touch – Irrigation Division | Kothari Group',
  description:
    'Thank you for contacting the Kothari Group Irrigation Division. Our team will get back to you within 24 business hours.',
  alternates: { canonical: abs('/irrigation-division/get-in-touch/thank-you') },
  robots: { index: false, follow: true },
};

export default function IrrigationDivisionThankYouPage() {
  return <ThankYouPage division="irrigation" />;
}
