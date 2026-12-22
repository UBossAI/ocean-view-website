import { business } from '../config/business';
import { services } from '../config/services';

/**
 * schema.org HomeAndConstructionBusiness. Deliberately no street address, ratings,
 * reviews, license numbers or price range: nothing here that the owner hasn't confirmed.
 */
export function buildJsonLd(opts: { url: string; image?: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: business.name,
    url: opts.url,
    telephone: business.phone.schema,
    ...(opts.image ? { image: opts.image } : {}),
    address: {
      '@type': 'PostalAddress',
      addressLocality: business.basedIn.locality,
      addressRegion: business.basedIn.region,
      addressCountry: 'US',
    },
    areaServed: business.towns.map((town) => ({
      '@type': 'City',
      name: town,
      containedInPlace: { '@type': 'State', name: 'Massachusetts' },
    })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Landscape construction services',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.title, description: s.summary },
      })),
    },
  };
}

/** Serialise for an inline <script type="application/ld+json"> (escapes "<" so it can't close the tag). */
export const jsonLdScript = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
