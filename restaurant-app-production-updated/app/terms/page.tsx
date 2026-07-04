import type { Metadata } from 'next'
import { LegalLayout, type LegalSection } from '@/components/legal/legal-layout'
import { restaurant } from '@/lib/restaurant-data'

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description:
    'The terms and conditions governing reservations, orders, and use of the Maison Doré website and services.',
}

const sections: LegalSection[] = [
  {
    heading: 'Acceptance of Terms',
    body: [
      `By accessing our website, making a reservation, or placing an order with ${restaurant.name}, you agree to be bound by these Terms & Conditions.`,
    ],
  },
  {
    heading: 'Reservations',
    body: [
      'Reservations are subject to availability and confirmation. We kindly ask that you notify us at least 24 hours in advance if you need to cancel or modify your booking.',
      'For larger parties and private dining, a deposit may be required to secure your reservation.',
    ],
  },
  {
    heading: 'Orders & Payment',
    body: [
      'All prices are listed in US dollars and are subject to applicable taxes and service charges. We reserve the right to update menu items and pricing without prior notice.',
    ],
  },
  {
    heading: 'Cancellations & Refunds',
    body: [
      'Cancellations made within the required notice period are eligible for a full refund of any deposit. Late cancellations or no-shows may incur a charge.',
    ],
  },
  {
    heading: 'Allergies & Dietary Requirements',
    body: [
      'While we take great care to accommodate dietary needs, our kitchen handles allergens and we cannot guarantee the complete absence of trace ingredients. Please inform our team of any allergies in advance.',
    ],
  },
  {
    heading: 'Intellectual Property',
    body: [
      `All content on this website, including text, images, and branding, is the property of ${restaurant.name} and may not be reproduced without permission.`,
    ],
  },
  {
    heading: 'Contact',
    body: [
      `For any questions regarding these terms, please reach out to us at ${restaurant.email} or ${restaurant.phone}.`,
    ],
  },
]

export default function TermsPage() {
  return (
    <LegalLayout
      title="Terms & Conditions"
      eyebrow="Legal"
      label="Terms & Conditions"
      updated="January 2026"
      intro={`Please read these Terms & Conditions carefully before using our services. They set out the rules for reservations, orders, and your use of the ${restaurant.name} website.`}
      sections={sections}
    />
  )
}
