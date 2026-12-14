/**
 * Single source of truth for brand + domain. Rename the product by editing this file
 * and `SITE_URL` in astro.config.mjs (Astro config can't import TS at load time).
 */
export const SITE = {
  name: 'Ringgröße messen',
  /** For the home-screen label, which has room for about twelve characters. */
  shortName: 'Ringgröße',
  domain: 'ringgroessemessen.com',
  url: 'https://ringgroessemessen.com',
  tagline: 'Ringgröße online messen, kostenlos',
  /** Cloudflare Email Routing forwards it to the owner's inbox, which is never published. */
  contactEmail: 'kontakt@ringgroessemessen.com',
  /** Where readers can chip in to keep the site free. Linked from the footer, Über and the result. */
  support: {
    label: 'Spendier uns einen Kaffee',
    url: 'https://buymeacoffee.com/developerviraj',
  },
  /**
   * The person responsible for the site, for the Impressum (§ 5 DDG) and the privacy policy. German
   * law wants a real name and a postal address where letters arrive; a PO box does not count.
   * Confirmed by the owner on 14 Dec 2026. A Cloudflare build refuses to publish while it is empty.
   */
  operator: {
    name: 'Viraj Jadhav',
    /** Street and number, postcode and city, ending with "Indien". */
    addressLines: [
      'Plot No. 4, Ashirwad Colony, Transport Nagar',
      'Pune, Maharashtra 411044',
      'Indien',
    ] as readonly string[],
  },
  /**
   * Google Search Console's HTML-tag verification code (the content="..." value). Empty because the
   * Domain property verifies through Cloudflare DNS; the tag is only emitted when this is set.
   */
  googleVerification: '',
  locale: 'de-DE',
  /** Open Graph wants an underscore. */
  ogLocale: 'de_DE',
} as const;
