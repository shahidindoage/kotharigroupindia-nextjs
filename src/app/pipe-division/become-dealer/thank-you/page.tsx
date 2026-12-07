import type { Metadata } from 'next';
import { ThankYouPage } from '@/components/thank-you/ThankYouPage';
import { abs } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Application Submitted | Become a Dealer – Pipe Division | Kothari Group',
  description:
    'Thank you for applying to become a Kothari Group Pipe Division dealer. Our team will review your application and contact you shortly.',
  alternates: { canonical: abs('/pipe-division/become-dealer/thank-you') },
  robots: { index: false, follow: true },
};

export default function PipeDivisionDealerThankYouPage() {
  return (
    <ThankYouPage
      division="pipe"
      title="Application Submitted"
      message="Thank you for your interest in partnering with the Kothari Group Pipe Division. Our team will review your dealer application and contact you shortly."
    />
  );
}
