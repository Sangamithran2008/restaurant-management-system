import { Hero } from '@/components/home/hero'
import { TodaysSpecials } from '@/components/home/specials'
import { FeaturedDishes } from '@/components/home/featured-dishes'
import { WhyChooseUs } from '@/components/home/why-choose-us'
import { ChefSpotlight } from '@/components/home/chef-spotlight'
import { Testimonials } from '@/components/home/testimonials'
import { GalleryPreview } from '@/components/home/gallery-preview'
import { OffersPreview } from '@/components/home/offers-preview'
import { CtaBand } from '@/components/cta-band'
import { NewsletterBand } from '@/components/home/newsletter-band'

export default function HomePage() {
  return (
    <>
      <Hero />
      <TodaysSpecials />
      <FeaturedDishes />
      <WhyChooseUs />
      <ChefSpotlight />
      <OffersPreview />
      <GalleryPreview />
      <Testimonials />
      <CtaBand />
      <NewsletterBand />
    </>
  )
}
