import { profile } from '../data/profile'

// Structured data for search engines (schema.org), built from src/data/profile.ts so it never says more than the
// pages do. The home page names no employer, so worksFor and alumniOf are only in the full record (/about/).
const current = profile.experience.find(e => /now/.test(e.when))
export const personId = (site: URL) => new URL('/#person', site).href
export const person = (site: URL, full = false) => ({
  '@type': 'Person',
  '@id': personId(site),
  name: profile.name,
  url: new URL('/', site).href,
  image: new URL('/images/portrait.jpg', site).href,
  jobTitle: profile.role,
  description: profile.statement,
  address: { '@type': 'PostalAddress', addressLocality: profile.location, addressCountry: 'IN' },
  sameAs: [profile.github, profile.linkedin],
  knowsAbout: profile.knowsAbout,
  ...(full && {
    ...(current && { worksFor: { '@type': 'Organization', name: current.org } }),
    alumniOf: profile.education.map(e => ({ '@type': 'CollegeOrUniversity', name: e.org })),
  }),
})
export const website = (site: URL) => ({
  '@type': 'WebSite',
  '@id': new URL('/#website', site).href,
  url: new URL('/', site).href,
  name: profile.name,
  inLanguage: 'en-IN',
  publisher: { '@id': personId(site) },
})
