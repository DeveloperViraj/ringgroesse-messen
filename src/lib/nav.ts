/**
 * Site navigation. Pages join these lists when they exist, so the header and footer never link
 * to a 404.
 */
export interface NavItem {
  href: string;
  label: string;
}

/** Shown in the header on wide screens, and first in the phone menu. */
export const PRIMARY_NAV: readonly NavItem[] = [
  { href: '/ringgroessentabelle', label: 'Tabelle' },
  { href: '/ringgroesse-bestimmen', label: 'Anleitung' },
  { href: '/trauringe-groesse-messen', label: 'Trauringe' },
  { href: '/ringmassband-zum-ausdrucken', label: 'Zum Ausdrucken' },
];

/** The rest of the guides, in the phone menu and the footer. */
export const GUIDE_NAV: readonly NavItem[] = [
  { href: '/ringgroesse-ohne-ring-messen', label: 'Ohne Ring messen' },
  { href: '/ringgroesse-umrechnen', label: 'Ringgröße umrechnen' },
  { href: '/durchmesser-oder-umfang', label: 'Durchmesser oder Umfang?' },
  { href: '/ringgroesse-heimlich-messen', label: 'Ringgröße heimlich herausfinden' },
  { href: '/ringgroesse-app', label: 'Ringgrößen-App' },
];

export const ABOUT_NAV: readonly NavItem[] = [
  { href: '/ueber', label: 'Über das Projekt' },
  { href: '/kontakt', label: 'Kontakt' },
  { href: '/impressum', label: 'Impressum' },
  { href: '/datenschutz', label: 'Datenschutz' },
  { href: '/nutzungsbedingungen', label: 'Nutzungsbedingungen' },
];
