import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

// ---------------------------------------------------------------------------
// Data: Cities
// ---------------------------------------------------------------------------

const CITIES = [
  {
    name: 'Kennewick',
    slug: 'kennewick',
    state: 'WA',
    county: 'Benton',
    description:
      'Kennewick is the largest of the Tri-Cities, known for its vibrant downtown, diverse dining scene, and proximity to the Columbia River. Home to the Three Rivers Convention Center and Columbia Park.',
    population: 84000,
    latitude: 46.2112,
    longitude: -119.1372,
    metaTitle: 'Kennewick WA Business Directory | Local Services & Businesses',
    metaDescription:
      'Find trusted local businesses and service providers in Kennewick, WA. Browse reviews, compare services, and connect with top-rated professionals in the Tri-Cities area.',
  },
  {
    name: 'Pasco',
    slug: 'pasco',
    state: 'WA',
    county: 'Franklin',
    description:
      'Pasco is a fast-growing city in the Tri-Cities with a rich agricultural heritage. Located at the confluence of the Snake and Columbia Rivers, Pasco offers a diverse community and the popular Pasco Farmers Market.',
    population: 77000,
    latitude: 46.2396,
    longitude: -119.1006,
    metaTitle: 'Pasco WA Business Directory | Local Services & Businesses',
    metaDescription:
      'Discover top-rated local businesses and service providers in Pasco, WA. Read reviews, compare options, and hire trusted professionals in the Tri-Cities area.',
  },
  {
    name: 'Richland',
    slug: 'richland',
    state: 'WA',
    county: 'Benton',
    description:
      'Richland is known for its connection to the Hanford Site and Pacific Northwest National Laboratory, bringing a strong science and technology community. Howard Amon Park and the Uptown district are popular destinations.',
    population: 60000,
    latitude: 46.2856,
    longitude: -119.2844,
    metaTitle: 'Richland WA Business Directory | Local Services & Businesses',
    metaDescription:
      'Explore local businesses and service providers in Richland, WA. Browse reviews, compare services, and find the best professionals in the Tri-Cities area.',
  },
]

// ---------------------------------------------------------------------------
// Data: Categories (30 service-based businesses with Lucide icon names)
// ---------------------------------------------------------------------------

const CATEGORIES: Array<{
  name: string
  slug: string
  icon: string
  description: string
}> = [
  // Home Services (1-15)
  { name: 'Plumbing', slug: 'plumbing', icon: 'wrench', description: 'Licensed plumbers for repairs, installations, drain cleaning, water heaters, and emergency plumbing services in the Tri-Cities area.' },
  { name: 'Electrical', slug: 'electrical', icon: 'zap', description: 'Certified electricians offering wiring, panel upgrades, lighting installation, and electrical repair services for homes and businesses.' },
  { name: 'HVAC', slug: 'hvac', icon: 'thermometer', description: 'Heating, ventilation, and air conditioning professionals providing installation, maintenance, and repair to keep your home comfortable year-round.' },
  { name: 'Roofing', slug: 'roofing', icon: 'home', description: 'Roofing contractors specializing in roof repair, replacement, inspections, and new installations for residential and commercial properties.' },
  { name: 'Landscaping', slug: 'landscaping', icon: 'trees', description: 'Landscaping professionals offering lawn care, garden design, irrigation systems, hardscaping, and seasonal maintenance services.' },
  { name: 'Painting', slug: 'painting', icon: 'paintbrush', description: 'Interior and exterior painting contractors providing residential and commercial painting, staining, and finishing services.' },
  { name: 'Cleaning', slug: 'cleaning', icon: 'sparkles', description: 'Professional cleaning services for homes and offices, including deep cleaning, move-in/move-out cleaning, and recurring maintenance.' },
  { name: 'Pest Control', slug: 'pest-control', icon: 'bug', description: 'Pest control experts offering extermination, prevention, and treatment for insects, rodents, and other unwanted pests.' },
  { name: 'Auto Repair', slug: 'auto-repair', icon: 'car', description: 'Trusted auto mechanics and repair shops providing diagnostics, maintenance, engine repair, and vehicle servicing.' },
  { name: 'Handyman', slug: 'handyman', icon: 'hammer', description: 'Reliable handyman services for general home repairs, maintenance, furniture assembly, and small renovation projects.' },
  { name: 'Locksmith', slug: 'locksmith', icon: 'key-round', description: 'Professional locksmith services for emergency lockouts, lock installation, rekeying, and security system upgrades.' },
  { name: 'Tree Service', slug: 'tree-service', icon: 'tree-pine', description: 'Tree care specialists offering trimming, removal, stump grinding, and emergency storm damage cleanup.' },
  { name: 'Concrete/Masonry', slug: 'concrete-masonry', icon: 'brick-wall', description: 'Concrete and masonry contractors for driveways, patios, foundations, retaining walls, and decorative stonework.' },
  { name: 'Fencing', slug: 'fencing', icon: 'fence', description: 'Fencing contractors providing installation and repair of wood, vinyl, chain link, and custom fencing for residential and commercial properties.' },
  { name: 'Garage Door', slug: 'garage-door', icon: 'warehouse', description: 'Garage door specialists offering installation, repair, maintenance, and opener replacement for all types of garage doors.' },

  // Health & Wellness (16-18)
  { name: 'Dental', slug: 'dental', icon: 'smile', description: 'Dental offices and practitioners providing general dentistry, cosmetic procedures, orthodontics, and emergency dental care.' },
  { name: 'Chiropractic', slug: 'chiropractic', icon: 'activity', description: 'Licensed chiropractors offering spinal adjustments, pain management, sports injury treatment, and wellness care.' },
  { name: 'Physical Therapy', slug: 'physical-therapy', icon: 'heart-pulse', description: 'Physical therapy clinics providing rehabilitation, injury recovery, post-surgical care, and mobility improvement programs.' },

  // Professional Services (19-23)
  { name: 'Accounting/Tax', slug: 'accounting-tax', icon: 'calculator', description: 'Certified accountants and tax professionals providing bookkeeping, tax preparation, financial planning, and business advisory services.' },
  { name: 'Legal Services', slug: 'legal-services', icon: 'scale', description: 'Law firms and attorneys offering legal counsel in areas such as family law, business law, estate planning, and personal injury.' },
  { name: 'Insurance', slug: 'insurance', icon: 'shield', description: 'Insurance agents and agencies providing coverage for home, auto, life, health, business, and specialty insurance needs.' },
  { name: 'Real Estate', slug: 'real-estate', icon: 'building', description: 'Real estate agents and brokers helping with buying, selling, and renting residential and commercial properties in the Tri-Cities.' },
  { name: 'Property Management', slug: 'property-management', icon: 'building-2', description: 'Property management companies handling tenant placement, maintenance coordination, rent collection, and landlord support.' },

  // Creative & Personal Services (24-26)
  { name: 'Photography', slug: 'photography', icon: 'camera', description: 'Professional photographers specializing in portraits, weddings, events, real estate, and commercial photography.' },
  { name: 'Dog Grooming', slug: 'dog-grooming', icon: 'dog', description: 'Pet grooming salons offering bathing, haircuts, nail trimming, and specialty grooming services for dogs of all breeds.' },
  { name: 'Tutoring', slug: 'tutoring', icon: 'graduation-cap', description: 'Qualified tutors providing academic support in math, science, reading, test preparation, and other subjects for students of all ages.' },

  // Digital & Business Services (27-30)
  { name: 'Web Design', slug: 'web-design', icon: 'globe', description: 'Web designers and developers creating custom websites, e-commerce stores, and web applications for local businesses.' },
  { name: 'Marketing', slug: 'marketing', icon: 'megaphone', description: 'Marketing agencies and consultants offering digital marketing, social media management, SEO, and branding services.' },
  { name: 'IT Support', slug: 'it-support', icon: 'monitor', description: 'IT support providers offering computer repair, network setup, cybersecurity, cloud services, and managed IT for businesses.' },
  { name: 'Home Inspection', slug: 'home-inspection', icon: 'clipboard-check', description: 'Certified home inspectors providing pre-purchase, pre-listing, and routine inspections for residential properties.' },
]

// ---------------------------------------------------------------------------
// Admin User
// ---------------------------------------------------------------------------

const ADMIN_USER = {
  email: 'admin@tricitiesbusinesses.com',
  password: 'Tr1C!ties$eed2026',
  role: 'admin' as const,
  firstName: 'Admin',
  lastName: 'User',
}

// ---------------------------------------------------------------------------
// Seed Runner
// ---------------------------------------------------------------------------

async function seed() {
  console.log('=== Tri-Cities Business Directory -- Seed Script ===\n')

  const payload = await getPayload({ config })

  // --- Seed Cities -------------------------------------------------------
  console.log('--- Seeding cities ---')
  for (const city of CITIES) {
    const existing = await payload.find({
      collection: 'cities',
      where: { slug: { equals: city.slug } },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      console.log(`  [skip] City "${city.name}" already exists`)
      continue
    }

    await payload.create({ collection: 'cities', data: city })
    console.log(`  [created] ${city.name}, ${city.state}`)
  }

  // --- Seed Categories ---------------------------------------------------
  console.log('\n--- Seeding categories ---')
  for (let i = 0; i < CATEGORIES.length; i++) {
    const category = CATEGORIES[i]
    const existing = await payload.find({
      collection: 'categories',
      where: { slug: { equals: category.slug } },
      limit: 1,
    })

    if (existing.docs.length > 0) {
      console.log(`  [skip] Category "${category.name}" already exists`)
      continue
    }

    await payload.create({
      collection: 'categories',
      data: {
        ...category,
        displayOrder: (i + 1) * 10,
      },
    })
    console.log(`  [created] ${category.name} (icon: ${category.icon}, order: ${(i + 1) * 10})`)
  }

  // --- Seed Admin User ---------------------------------------------------
  console.log('\n--- Seeding admin user ---')
  const existingUser = await payload.find({
    collection: 'users',
    where: { email: { equals: ADMIN_USER.email } },
    limit: 1,
  })

  if (existingUser.docs.length > 0) {
    console.log(`  [skip] Admin user "${ADMIN_USER.email}" already exists`)
  } else {
    await payload.create({ collection: 'users', data: ADMIN_USER })
    console.log(`  [created] ${ADMIN_USER.email} (role: ${ADMIN_USER.role})`)
  }

  // --- Summary -----------------------------------------------------------
  const cityCount = (await payload.find({ collection: 'cities', limit: 0 })).totalDocs
  const categoryCount = (await payload.find({ collection: 'categories', limit: 0 })).totalDocs
  const userCount = (await payload.find({ collection: 'users', limit: 0 })).totalDocs

  console.log('\n=== Seed Complete ===')
  console.log(`  Cities:     ${cityCount}`)
  console.log(`  Categories: ${categoryCount}`)
  console.log(`  Users:      ${userCount}`)
  console.log('')
  console.log('Admin credentials:')
  console.log(`  Email:    ${ADMIN_USER.email}`)
  console.log(`  Password: ${ADMIN_USER.password}`)
  console.log('')

  process.exit(0)
}

seed().catch((error) => {
  console.error('Seed failed:', error)
  process.exit(1)
})
