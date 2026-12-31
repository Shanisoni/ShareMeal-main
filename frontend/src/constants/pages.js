/**
 * The main menu. "area" says which addresses belong to a page, so a visitor on
 * /orders still sees that they are inside Dashboard.
 */
export const PAGES = [
  { to: '/', name: 'Home', area: /^\/$/ },
  { to: '/homepage', name: 'Foods', area: /^\/(homepage|search|tag|food)\b/ },
  { to: '/about', name: 'About', area: /^\/about\b/ },
  { to: '/contact', name: 'Contact', area: /^\/contact\b/ },
  {
    to: '/dashboard',
    name: 'Dashboard',
    area: /^\/(dashboard|orders|track|requests|profile|admin)\b/,
    forMembers: true,
  },
];
