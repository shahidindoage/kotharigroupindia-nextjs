import type { Metadata } from 'next';
import { ThankYouPage } from '@/components/thank-you/ThankYouPage';
import { abs } from '@/lib/schema';

export const metadata: Metadata = {
  title: 'Application Submitted | Become a Dealer – Irrigation Division | Kothari Group',
  description:
    'Thank you for applying to become a Kothari Group Irrigation Division dealer. Our team will review your application and contact you shortly.',
  alternates: { canonical: abs('/irrigation-division/become-dealer/thank-you') },
  robots: { index: false, follow: true },
};

export default function IrrigationDivisionDealerThankYouPage() {
  return (
    <ThankYouPage
      division="irrigation"
      title="Application Submitted"
      message="Thank you for your interest in partnering with the Kothari Group Irrigation Division. Our team will review your dealer application and contact you shortly."
    />
  );
}
