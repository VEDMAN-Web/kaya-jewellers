import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic'
/** Test addresses stay out of Google. The real domain is open. */
export default function robots(): MetadataRoute.Robots {
  const site = process.env.SITE_URL || ''
  if (/sslip\.io|localhost|127\.0/.test(site)) return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/account', '/cart', '/checkout', '/order', '/signin'] }, sitemap: site + '/sitemap.xml' }
}
