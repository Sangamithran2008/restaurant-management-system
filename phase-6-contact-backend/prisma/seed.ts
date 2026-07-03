import { PrismaClient, DiscountType } from '@prisma/client'
import {
  restaurant,
  menuCategories,
  menuItems,
  galleryImages,
  reviews,
  offers,
  chefs,
  timeline,
  awards,
} from '../lib/restaurant-data'

// ----------------------------------------------------------------------------
// Seed script — migrates the existing lib/restaurant-data.ts static arrays
// into the database.
//
// Idempotency: every record is written with `upsert` keyed on a natural
// unique field (slug, code, or a deterministic composite key), never
// `create`. Running `npx prisma db seed` repeatedly will not create
// duplicates — re-running it after editing this file is the normal way to
// apply changes to the seed data during development.
//
// This script uses a plain `new PrismaClient()` rather than the app's
// `lib/prisma.ts` singleton, since it runs as a one-off Node process
// outside the Next.js server lifecycle that singleton is designed for.
// ----------------------------------------------------------------------------

const prisma = new PrismaClient()

/** Turns "Pasta & Risotto" into "pasta-risotto" — used for category slugs. */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

async function seedSettings() {
  console.log('Seeding settings...')

  const SINGLETON_ID = '00000000-0000-0000-0000-000000000001'

  await prisma.settings.upsert({
    where: { id: SINGLETON_ID },
    update: {}, // never overwrite settings an admin may have already edited
    create: {
      id: SINGLETON_ID,
      restaurantName: restaurant.name,
      tagline: restaurant.tagline,
      description: restaurant.description,
      address: restaurant.address,
      phone: restaurant.phone,
      email: restaurant.email,
      whatsappNumber: restaurant.whatsapp,
      openingHours: restaurant.hours,
      socialLinks: restaurant.social,
      currency: 'USD',
      taxPercentage: 0,
      deliveryCharge: 0,
      minOrderAmount: 0,
    },
  })
}

async function seedMenuCategories() {
  console.log('Seeding menu categories...')

  const categoryIdBySlug = new Map<string, string>()

  for (const [index, name] of menuCategories.entries()) {
    const slug = slugify(name)
    const category = await prisma.menuCategory.upsert({
      where: { slug },
      update: { name, sortOrder: index },
      create: { name, slug, sortOrder: index },
    })
    categoryIdBySlug.set(name, category.id)
  }

  return categoryIdBySlug
}

async function seedMenuItems(categoryIdBySlug: Map<string, string>) {
  console.log('Seeding menu items...')

  for (const [index, item] of menuItems.entries()) {
    const categoryId = categoryIdBySlug.get(item.category)
    if (!categoryId) {
      console.warn(
        `Skipping menu item "${item.name}" — unknown category "${item.category}".`,
      )
      continue
    }

    await prisma.menuItem.upsert({
      where: { slug: item.id },
      update: {
        name: item.name,
        description: item.description,
        price: item.price,
        categoryId,
        imageUrl: item.image,
        isVeg: item.veg,
        spiceLevel: item.spice,
        isPopular: item.popular,
        tags: item.tags,
        sortOrder: index,
      },
      create: {
        slug: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        categoryId,
        imageUrl: item.image,
        isVeg: item.veg,
        spiceLevel: item.spice,
        isPopular: item.popular,
        tags: item.tags,
        sortOrder: index,
      },
    })
  }
}

async function seedGalleryImages() {
  console.log('Seeding gallery images...')

  for (const [index, image] of galleryImages.entries()) {
    // No natural unique key exists in the static data, so we derive a
    // deterministic one from the image path — stable across re-runs.
    const existing = await prisma.galleryImage.findFirst({
      where: { imageUrl: image.src },
    })

    if (existing) {
      await prisma.galleryImage.update({
        where: { id: existing.id },
        data: {
          altText: image.alt,
          category: image.category,
          span: image.span,
          sortOrder: index,
        },
      })
    } else {
      await prisma.galleryImage.create({
        data: {
          imageUrl: image.src,
          altText: image.alt,
          category: image.category,
          span: image.span,
          sortOrder: index,
        },
      })
    }
  }
}

async function seedChefs() {
  console.log('Seeding chefs...')

  for (const [index, chef] of chefs.entries()) {
    const existing = await prisma.chef.findFirst({ where: { name: chef.name } })

    const data = {
      name: chef.name,
      role: chef.role,
      bio: chef.bio,
      imageUrl: chef.image,
      sortOrder: index,
    }

    if (existing) {
      await prisma.chef.update({ where: { id: existing.id }, data })
    } else {
      await prisma.chef.create({ data })
    }
  }
}

async function seedTimeline() {
  console.log('Seeding timeline events...')

  for (const [index, event] of timeline.entries()) {
    const existing = await prisma.timelineEvent.findFirst({
      where: { year: event.year, title: event.title },
    })

    const data = {
      year: event.year,
      title: event.title,
      description: event.description,
      sortOrder: index,
    }

    if (existing) {
      await prisma.timelineEvent.update({ where: { id: existing.id }, data })
    } else {
      await prisma.timelineEvent.create({ data })
    }
  }
}

async function seedAwards() {
  console.log('Seeding awards...')

  for (const [index, award] of awards.entries()) {
    const existing = await prisma.award.findFirst({
      where: { title: award.title, year: award.year },
    })

    const data = { title: award.title, year: award.year, sortOrder: index }

    if (existing) {
      await prisma.award.update({ where: { id: existing.id }, data })
    } else {
      await prisma.award.create({ data })
    }
  }
}

async function seedOffers() {
  console.log('Seeding offers...')

  for (const offer of offers) {
    await prisma.offer.upsert({
      where: { code: offer.code },
      update: {
        title: offer.title,
        tag: offer.tag,
        description: offer.description,
        detail: offer.detail,
        imageUrl: offer.image,
        isFeatured: offer.featured ?? false,
      },
      create: {
        title: offer.title,
        tag: offer.tag,
        description: offer.description,
        code: offer.code,
        detail: offer.detail,
        imageUrl: offer.image,
        isFeatured: offer.featured ?? false,
        // The static marketing copy describes these as curated experiences,
        // not calculated percentage/fixed discounts. Seeded as 0 — an
        // admin sets the real redeemable value from the dashboard (Phase 9).
        discountType: DiscountType.PERCENTAGE,
        discountValue: 0,
      },
    })
  }
}

async function seedReviews() {
  console.log('Seeding reviews...')

  for (const review of reviews) {
    const existing = await prisma.review.findFirst({
      where: { name: review.name, comment: review.text },
    })

    const data = {
      name: review.name,
      avatarUrl: review.avatar,
      rating: review.rating,
      occasion: review.occasion,
      comment: review.text,
      // Existing static reviews are already-published testimonial copy —
      // seed them as pre-approved so the reviews page isn't empty on
      // first launch. Reviews submitted through the live form default to
      // isApproved: false and go through the moderation queue (Phase 9).
      isApproved: true,
      isFeatured: review.rating === 5,
    }

    if (existing) {
      await prisma.review.update({ where: { id: existing.id }, data })
    } else {
      await prisma.review.create({ data })
    }
  }
}

async function seedTables() {
  console.log('Seeding restaurant tables...')

  // Phase 5 addition. A reasonable starting inventory — adjust freely from
  // the admin dashboard once it exists; this only seeds if the table is
  // empty so it never clobbers real capacity data an admin has since edited.
  const existingCount = await prisma.restaurantTable.count()
  if (existingCount > 0) {
    console.log(`  Skipping — ${existingCount} tables already exist.`)
    return
  }

  const tables = [
    { label: 'T1', capacity: 2, location: 'Indoor', sortOrder: 1 },
    { label: 'T2', capacity: 2, location: 'Indoor', sortOrder: 2 },
    { label: 'T3', capacity: 4, location: 'Indoor', sortOrder: 3 },
    { label: 'T4', capacity: 4, location: 'Indoor', sortOrder: 4 },
    { label: 'T5', capacity: 4, location: 'Patio', sortOrder: 5 },
    { label: 'T6', capacity: 6, location: 'Indoor', sortOrder: 6 },
    { label: 'T7', capacity: 6, location: 'Patio', sortOrder: 7 },
    { label: 'T8', capacity: 8, location: 'Private Room', sortOrder: 8 },
    { label: 'T9', capacity: 10, location: 'Private Room', sortOrder: 9 },
    { label: 'T10', capacity: 2, location: 'Patio', sortOrder: 10 },
  ]

  await prisma.restaurantTable.createMany({ data: tables })
}

async function main() {
  console.log('Starting database seed...\n')

  await seedSettings()
  const categoryIdBySlug = await seedMenuCategories()
  await seedMenuItems(categoryIdBySlug)
  await seedGalleryImages()
  await seedChefs()
  await seedTimeline()
  await seedAwards()
  await seedOffers()
  await seedReviews()
  await seedTables()

  console.log('\nSeed complete.')
}

main()
  .catch((error) => {
    console.error('Seed failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
