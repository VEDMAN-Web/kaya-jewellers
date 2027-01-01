import type { MetadataRoute } from 'next'
import { products, settings } from '@/lib/data'

export const revalidate = 3600
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.SITE_URL || '', [all, s] = await Promise.all([products(), settings()])
  return ['', '/collection', '/wholesale', '/about', '/contact', '/track', ...s.policies.map((p) => '/policy/' + p.slug), ...s.filters.cat.filter((o) => o.on).map((o) => '/collection?cat=' + encodeURIComponent(o.t)), ...all.map((p) => '/design/' + p.slug)].map((u) => ({ url: site + u }))
}
