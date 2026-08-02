import HeroSection from '@/features/home/HeroSection'
import StatsSection from '@/features/home/StatsSection'
import FeaturedProducts from '@/features/home/FeaturedProducts'
import WhyChooseUs from '@/features/home/WhyChooseUs'
import ServicesOverview from '@/features/home/ServicesOverview'
// import RecentBlog from '@/features/home/RecentBlog'
import CTABanner from '@/features/home/CTABanner'
import CredentialsStrip from '@/components/shared/CredentialsStrip'
import TestimonialsSection from '@/components/shared/TestimonialsSection'
import { getProducts, getPartners } from '@/lib/api'

export default async function HomePage() {
  const [products, partners] = await Promise.all([
    getProducts().catch(() => ({ count: 0 })),
    getPartners().catch(() => []),
  ])
  const productCount = products.count
  const clientCount = partners.filter(p => p.partner_type === 'client').length

  return (
    <div className="flex flex-col min-h-screen">
      <HeroSection productCount={productCount} clientCount={clientCount} />
      <StatsSection productCount={productCount} clientCount={clientCount} />
      <FeaturedProducts />
      <WhyChooseUs />
      <ServicesOverview />
      {/* Both self-suppress until real records are activated in the admin. */}
      <TestimonialsSection />
      <CredentialsStrip />
      {/* <RecentBlog /> */}
      <CTABanner />
    </div>
  )
}
