import { MetadataRoute } from 'next'
import config from '@/site.config'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${config.siteUrl}/sitemap.xml`,
  }
}
