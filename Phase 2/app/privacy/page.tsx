import type { Metadata } from 'next'
import { LegalLayout, type LegalSection } from '@/components/legal/legal-layout'
import { restaurant } from '@/lib/restaurant-data'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How Maison Doré collects, uses, and protects your personal information when you visit, reserve, or order with us.',
}

const sections: LegalSection[] = [
  {
    heading: 'Information We Collect',
    body: [
      'We collect information you provide directly to us, such as your name, phone number, email address, and reservation details when you book a table, place an order, or subscribe to our newsletter.',
      'We may also automatically collect certain technical information, including your device type, browser, and general usage patterns, to improve our website experience.',
    ],
  },
  {
    heading: 'How We Use Your Information',
    body: [
      'Your information is used to confirm reservations, process orders, respond to enquiries, and send you updates about seasonal menus, events, and exclusive offers where you have opted in.',
      'We never sell your personal data to third parties.',
    ],
  },
  {
    heading: 'Cookies',
    body: [
      'Our website uses cookies to remember your preferences and understand how our site is used. You can control cookies through your browser settings at any time.',
    ],
  },
  {
    heading: 'Data Security',
    body: [
      'We implement appropriate technical and organisational measures to protect your personal information against unauthorised access, alteration, or disclosure.',
    ],
  },
  {
    heading: 'Your Rights',
    body: [
      'You have the right to access, correct, or request deletion of your personal information. To exercise these rights, please contact us using the details below.',
    ],
  },
  {
    heading: 'Contact Us',
    body: [
      `If you have any questions about this Privacy Policy, please contact us at ${restaurant.email} or ${restaurant.phone}.`,
    ],
  },
]

export default function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      eyebrow="Legal"
      label="Privacy Policy"
      updated="January 2026"
      intro={`At ${restaurant.name}, your privacy matters to us. This policy explains what information we collect, how we use it, and the choices you have.`}
      sections={sections}
    />
  )
}
