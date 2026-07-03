export const restaurant = {
  name: 'Maison Doré',
  tagline: 'Where Every Plate Tells a Story',
  description:
    'A contemporary fine-dining experience blending seasonal ingredients, timeless technique, and quiet luxury.',
  phone: '+1 (212) 555-0134',
  whatsapp: '12125550134',
  email: 'reservations@maisondore.com',
  address: '128 Gilded Avenue, Downtown, New York, NY 10013',
  hours: [
    { day: 'Monday – Thursday', time: '5:00 PM – 11:00 PM' },
    { day: 'Friday – Saturday', time: '5:00 PM – 1:00 AM' },
    { day: 'Sunday', time: '11:00 AM – 10:00 PM' },
  ],
  social: {
    instagram: 'https://instagram.com',
    facebook: 'https://facebook.com',
    twitter: 'https://twitter.com',
    youtube: 'https://youtube.com',
  },
}

export const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Menu', href: '/menu' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Offers', href: '/offers' },
  { label: 'Reviews', href: '/reviews' },
  { label: 'Contact', href: '/contact' },
]

export type MenuCategory =
  | 'Starters'
  | 'Mains'
  | 'Pasta & Risotto'
  | 'Desserts'
  | 'Drinks'

export const menuCategories: MenuCategory[] = [
  'Starters',
  'Mains',
  'Pasta & Risotto',
  'Desserts',
  'Drinks',
]

export type MenuItem = {
  id: string
  name: string
  description: string
  price: number
  category: MenuCategory
  image: string
  veg: boolean
  spice: 0 | 1 | 2 | 3
  popular: boolean
  tags: string[]
}

export const menuItems: MenuItem[] = [
  {
    id: 'seared-scallops',
    name: 'Seared Diver Scallops',
    description:
      'Pan-seared scallops over silken cauliflower purée, brown butter and micro herbs.',
    price: 26,
    category: 'Starters',
    image: '/images/dish-scallops.png',
    veg: false,
    spice: 0,
    popular: true,
    tags: ['Gluten-Free'],
  },
  {
    id: 'burrata-heirloom',
    name: 'Burrata & Heirloom Tomato',
    description:
      'Creamy burrata, heirloom tomatoes, garden basil and aged balsamic glaze.',
    price: 22,
    category: 'Starters',
    image: '/images/dish-burrata.png',
    veg: true,
    spice: 0,
    popular: true,
    tags: ['Vegetarian', 'Gluten-Free'],
  },
  {
    id: 'pumpkin-veloute',
    name: 'Roasted Pumpkin Velouté',
    description:
      'Velvety roasted pumpkin soup, toasted seeds and a swirl of crème fraîche.',
    price: 18,
    category: 'Starters',
    image: '/images/dish-soup.png',
    veg: true,
    spice: 1,
    popular: false,
    tags: ['Vegetarian'],
  },
  {
    id: 'wagyu-ribeye',
    name: 'Wagyu Ribeye',
    description:
      'A5-grade ribeye, charred to perfection, bone marrow jus and gold leaf finish.',
    price: 74,
    category: 'Mains',
    image: '/images/dish-wagyu.png',
    veg: false,
    spice: 1,
    popular: true,
    tags: ['Chef Special', 'Gluten-Free'],
  },
  {
    id: 'butter-lobster',
    name: 'Butter-Poached Lobster',
    description:
      'Whole lobster tail poached in herb butter, served with citrus beurre blanc.',
    price: 58,
    category: 'Mains',
    image: '/images/dish-lobster.png',
    veg: false,
    spice: 0,
    popular: true,
    tags: ['Gluten-Free'],
  },
  {
    id: 'truffle-risotto',
    name: 'Black Truffle Risotto',
    description:
      'Carnaroli rice, aged parmesan and generous shavings of seasonal black truffle.',
    price: 34,
    category: 'Pasta & Risotto',
    image: '/images/dish-risotto.png',
    veg: true,
    spice: 0,
    popular: true,
    tags: ['Vegetarian'],
  },
  {
    id: 'handmade-tagliatelle',
    name: 'Handmade Tagliatelle',
    description:
      'Ribbons of fresh egg pasta tossed in slow butter, sage and parmesan.',
    price: 28,
    category: 'Pasta & Risotto',
    image: '/images/dish-pasta.png',
    veg: true,
    spice: 0,
    popular: false,
    tags: ['Vegetarian'],
  },
  {
    id: 'molten-chocolate',
    name: 'Molten Chocolate Sphere',
    description:
      'Warm dark chocolate fondant, berries, edible flowers and 24k gold leaf.',
    price: 19,
    category: 'Desserts',
    image: '/images/dish-dessert.png',
    veg: true,
    spice: 0,
    popular: true,
    tags: ['Vegetarian'],
  },
  {
    id: 'deconstructed-tiramisu',
    name: 'Deconstructed Tiramisu',
    description:
      'Espresso-soaked sponge, mascarpone cream and a dusting of cocoa gold.',
    price: 17,
    category: 'Desserts',
    image: '/images/dish-tiramisu.png',
    veg: true,
    spice: 0,
    popular: false,
    tags: ['Vegetarian'],
  },
  {
    id: 'gold-rush',
    name: 'Gold Rush Signature',
    description:
      'Bourbon, honey, fresh lemon and a whisper of smoke in crystal.',
    price: 21,
    category: 'Drinks',
    image: '/images/dish-cocktail.png',
    veg: true,
    spice: 0,
    popular: true,
    tags: ['Signature'],
  },
  {
    id: 'smoked-old-fashioned',
    name: 'Smoked Old Fashioned',
    description:
      'Rye whiskey, demerara and aromatic bitters finished with applewood smoke.',
    price: 20,
    category: 'Drinks',
    image: '/images/dish-cocktail.png',
    veg: true,
    spice: 0,
    popular: false,
    tags: ['Signature'],
  },
]

export const featuredIds = [
  'wagyu-ribeye',
  'butter-lobster',
  'truffle-risotto',
  'seared-scallops',
]

export const specialsIds = ['molten-chocolate', 'gold-rush', 'burrata-heirloom']

export const whyChooseUs = [
  {
    title: 'Seasonal Ingredients',
    description:
      'We source the finest seasonal produce from trusted local growers and artisans.',
    icon: 'Leaf',
  },
  {
    title: 'Master Chefs',
    description:
      'A brigade led by award-winning chefs with decades of Michelin experience.',
    icon: 'ChefHat',
  },
  {
    title: 'Curated Cellar',
    description:
      'Over 300 labels hand-selected to pair beautifully with every course.',
    icon: 'Wine',
  },
  {
    title: 'Timeless Ambience',
    description:
      'An intimate, candle-lit room designed for unhurried, memorable evenings.',
    icon: 'Sparkles',
  },
]

export const chefs = [
  {
    name: 'Laurent Beaumont',
    role: 'Executive Chef & Founder',
    image: '/images/chef-portrait.png',
    bio: 'With over 25 years across the great kitchens of Paris and New York, Laurent brings a philosophy of restraint, precision, and reverence for the ingredient.',
  },
  {
    name: 'Amélie Rousseau',
    role: 'Head Pastry Chef',
    image: '/images/chef-pastry.png',
    bio: 'A world-pastry medalist, Amélie translates classic French patisserie into playful, sculptural desserts that close every meal on a high note.',
  },
]

export const timeline = [
  {
    year: '2009',
    title: 'The First Table',
    description:
      'Maison Doré opens its doors as an intimate twelve-seat counter downtown.',
  },
  {
    year: '2014',
    title: 'First Star',
    description:
      'Recognized with our first Michelin star for contemporary cuisine.',
  },
  {
    year: '2019',
    title: 'A New Home',
    description:
      'We move to our flagship room on Gilded Avenue, seating seventy guests.',
  },
  {
    year: '2024',
    title: 'World Renowned',
    description:
      'Named among the World’s 50 Best Restaurants and awarded a second star.',
  },
]

export const awards = [
  { title: 'Two Michelin Stars', year: '2024' },
  { title: "World's 50 Best", year: '2024' },
  { title: 'James Beard Finalist', year: '2023' },
  { title: 'Wine Spectator Grand Award', year: '2022' },
]

export type GalleryCategory =
  | 'Food'
  | 'Restaurant'
  | 'Kitchen'
  | 'Staff'
  | 'Events'

export const galleryCategories: GalleryCategory[] = [
  'Food',
  'Restaurant',
  'Kitchen',
  'Staff',
  'Events',
]

export type GalleryImage = {
  src: string
  alt: string
  span: 'normal' | 'tall' | 'wide'
  category: GalleryCategory
}

export const galleryImages: GalleryImage[] = [
  { src: '/images/interior-dining.png', alt: 'Elegant main dining room', span: 'tall', category: 'Restaurant' },
  { src: '/images/dish-wagyu.png', alt: 'Wagyu ribeye plated', span: 'normal', category: 'Food' },
  { src: '/images/ambience-plating.png', alt: 'Chef plating a dish', span: 'normal', category: 'Kitchen' },
  { src: '/images/interior-bar.png', alt: 'Cocktail bar', span: 'wide', category: 'Restaurant' },
  { src: '/images/dish-lobster.png', alt: 'Butter-poached lobster', span: 'normal', category: 'Food' },
  { src: '/images/ambience-table.png', alt: 'Fine table setting', span: 'tall', category: 'Events' },
  { src: '/images/dish-dessert.png', alt: 'Molten chocolate dessert', span: 'normal', category: 'Food' },
  { src: '/images/gallery-private.png', alt: 'Private dining room', span: 'wide', category: 'Events' },
  { src: '/images/dish-risotto.png', alt: 'Black truffle risotto', span: 'normal', category: 'Food' },
  { src: '/images/gallery-exterior.png', alt: 'Restaurant exterior at dusk', span: 'normal', category: 'Restaurant' },
  { src: '/images/dish-cocktail.png', alt: 'Signature cocktail', span: 'normal', category: 'Food' },
  { src: '/images/dish-scallops.png', alt: 'Seared scallops', span: 'normal', category: 'Food' },
  { src: '/images/chef-portrait.png', alt: 'Executive chef in the kitchen', span: 'tall', category: 'Staff' },
  { src: '/images/chef-pastry.png', alt: 'Head pastry chef at work', span: 'normal', category: 'Staff' },
  { src: '/images/dish-soup.png', alt: 'Roasted pumpkin velouté', span: 'normal', category: 'Food' },
  { src: '/images/dish-tiramisu.png', alt: 'Deconstructed tiramisu', span: 'normal', category: 'Food' },
  { src: '/images/dish-burrata.png', alt: 'Burrata and heirloom tomato', span: 'normal', category: 'Food' },
  { src: '/images/dish-pasta.png', alt: 'Handmade tagliatelle', span: 'wide', category: 'Kitchen' },
]

export type Review = {
  name: string
  avatar: string
  rating: number
  date: string
  text: string
  occasion: string
}

export const reviews: Review[] = [
  {
    name: 'Jonathan Hale',
    avatar: '/images/avatar-1.png',
    rating: 5,
    date: 'March 2026',
    occasion: 'Anniversary',
    text: 'An extraordinary evening from start to finish. The tasting menu was flawless and the service anticipated our every need. Easily the best meal we have had in years.',
  },
  {
    name: 'Sofia Marchetti',
    avatar: '/images/avatar-2.png',
    rating: 5,
    date: 'February 2026',
    occasion: 'Date Night',
    text: 'The ambience is pure magic — candlelight, soft music, and food that looks like art. The truffle risotto is worth the trip alone.',
  },
  {
    name: 'Eleanor Whitfield',
    avatar: '/images/avatar-3.png',
    rating: 5,
    date: 'January 2026',
    occasion: 'Business Dinner',
    text: 'Hosted six clients and every one of them was impressed. Impeccable wine pairings and a private room that felt intimate yet grand.',
  },
  {
    name: 'Marcus Bennett',
    avatar: '/images/avatar-4.png',
    rating: 4,
    date: 'December 2025',
    occasion: 'Birthday',
    text: 'A memorable birthday celebration. The Wagyu ribeye melted in my mouth and the staff surprised us with a beautiful dessert. Will return.',
  },
  {
    name: 'Priya Nair',
    avatar: '/images/avatar-2.png',
    rating: 5,
    date: 'November 2025',
    occasion: 'Family Dinner',
    text: 'They accommodated our dietary needs gracefully and made my parents feel like royalty. A truly warm, world-class experience.',
  },
  {
    name: 'David Okafor',
    avatar: '/images/avatar-1.png',
    rating: 5,
    date: 'October 2025',
    occasion: 'Celebration',
    text: 'Every course told a story. The pacing, the plating, the pairings — a masterclass in fine dining hospitality.',
  },
]

export type Offer = {
  title: string
  tag: string
  description: string
  code: string
  detail: string
  image: string
  featured?: boolean
}

export const offers: Offer[] = [
  {
    title: "Chef's Tasting Menu",
    tag: 'Signature Experience',
    description:
      'Seven curated courses paired with wine, reimagined every season by Chef Laurent.',
    code: 'TASTING7',
    detail: 'Available Tuesday–Thursday. Advance reservation required.',
    image: '/images/hero-signature.png',
    featured: true,
  },
  {
    title: 'Weekend Brunch for Two',
    tag: 'Limited',
    description:
      'Two brunch mains, a shared dessert, and complimentary sparkling wine.',
    code: 'BRUNCH2',
    detail: 'Sundays, 11 AM – 3 PM. Save 20% for two guests.',
    image: '/images/dish-burrata.png',
  },
  {
    title: 'Date Night Prix Fixe',
    tag: 'Couples',
    description:
      'A three-course candlelit dinner for two with a signature cocktail each.',
    code: 'DATENIGHT',
    detail: 'Available every Friday evening. $120 per couple.',
    image: '/images/ambience-table.png',
  },
  {
    title: 'Corporate Private Dining',
    tag: 'Groups',
    description:
      'Reserve our private room for eight or more with a bespoke set menu.',
    code: 'PRIVATE8',
    detail: 'Complimentary sommelier pairing for parties of ten or more.',
    image: '/images/gallery-private.png',
  },
]
