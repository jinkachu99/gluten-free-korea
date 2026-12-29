import { isPage, pages, titles, type Page } from './routes.ts';

const siteName = 'Gluten-Free Korea';
const siteUrl = 'https://glutenfreeinkorea.com';
const siteId = siteUrl + '/#website';
const image = siteUrl + '/og-image.png';
const imageAlt = 'Gluten-Free Korea, a travel guide, next to an illustrated bowl of bibimbap.';
const guidePages = ['/dining-card', '/dishes', '/grocery', '/phrases'] as const;
export const indexablePages = pages.filter((page) => page !== '/review');
export const canonicalUrl = (page: Page) => siteUrl + page;

const metadata: Record<Page, { title: string; description: string }> = {
  '/': {
    title: titles['/'],
    description: 'Find gluten-free restaurants and bakeries in Seoul, Busan and Jeju. Plan your trip with a Korean dining card, dish guide and grocery tips.',
  },
  '/dining-card': {
    title: 'Korean Gluten-Free Dining Card',
    description: 'Show restaurant staff a bilingual Korean dining card that explains which ingredients to avoid and how to prevent cross-contact. Copy or print it for your trip.',
  },
  '/dishes': {
    title: 'Gluten-Free Korean Dishes & Sauces',
    description: 'Look up Korean dishes and sauces to learn where wheat can hide, what to confirm with restaurant staff and how to ask in Korean.',
  },
  '/grocery': {
    title: 'Gluten-Free Groceries & Food Labels in Korea',
    description: 'Learn to read Korean ingredient and allergen labels, spot gluten-free certification and find groceries and snacks while traveling in Korea.',
  },
  '/phrases': {
    title: 'Korean Phrases for Gluten-Free Travel',
    description: 'Copy Korean phrases for asking about wheat, sauces and shared equipment, with English translations and practical tips for traveling gluten-free.',
  },
  '/submit': {
    title: 'Submit a Gluten-Free Place in Korea',
    description: 'Recommend a gluten-free restaurant, cafe or bakery in Korea for the travel guide. Share its location, what to order and any preparation notes.',
  },
  '/review': {
    title: 'Owner Review',
    description: 'Owner sign-in for reviewing place submissions to Gluten-Free Korea.',
  },
};

type HeadTag = { name: 'title' | 'meta' | 'link' | 'script'; attrs?: Record<string, string>; text?: string };
const meta = (name: string, content: string): HeadTag => ({ name: 'meta', attrs: { name, content } });
const og = (name: string, content: string): HeadTag => ({ name: 'meta', attrs: { property: 'og:' + name, content } });

export function pageHead(path: string): HeadTag[] {
  if (!isPage(path)) return [{ name: 'title', text: 'Page not found | ' + siteName }, meta('robots', 'noindex')];

  const page = metadata[path];
  const title = page.title + ' | ' + siteName;
  const head: HeadTag[] = [{ name: 'title', text: title }];

  const { description } = page;
  const url = canonicalUrl(path);
  head.push(meta('description', description), { name: 'link', attrs: { rel: 'canonical', href: url } });
  if (path === '/review') return [...head, meta('robots', 'noindex')];

  const webPage = {
    '@type': path === '/' ? 'CollectionPage' : 'WebPage',
    '@id': url + '#webpage',
    url,
    name: page.title,
    description,
    inLanguage: 'en',
    isPartOf: { '@id': siteId },
  };
  const structuredData = path === '/' ? {
    '@context': 'https://schema.org',
    '@graph': [{
      '@type': 'WebSite',
      '@id': siteId,
      url,
      name: siteName,
      description,
      inLanguage: 'en',
    }, {
      ...webPage,
      mainEntity: {
        '@type': 'ItemList',
        name: 'Gluten-free Korea travel guides',
        itemListElement: guidePages.map((guide, index) => ({
          '@type': 'ListItem', position: index + 1, name: titles[guide], url: canonicalUrl(guide),
        })),
      },
    }],
  } : { '@context': 'https://schema.org', ...webPage };

  return [...head,
    og('type', 'website'), og('site_name', siteName), og('title', title), og('description', description), og('url', url),
    og('image', image), og('image:width', '1200'), og('image:height', '630'), og('image:alt', imageAlt),
    meta('twitter:card', 'summary_large_image'), meta('twitter:title', title), meta('twitter:description', description),
    meta('twitter:image', image), meta('twitter:image:alt', imageAlt),
    { name: 'script', attrs: { type: 'application/ld+json' }, text: JSON.stringify(structuredData).replaceAll('<', '\\u003c') },
  ];
}

const escapeHtml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function renderPageHead(page: Page) {
  return pageHead(page).map(({ name, attrs, text }) => {
    const attributes = Object.entries(attrs ?? {}).map(([key, value]) => ` ${key}="${escapeHtml(value)}"`).join('');
    const start = `<${name} data-seo${attributes}>`;
    return text === undefined ? start : start + (name === 'script' ? text : escapeHtml(text)) + `</${name}>`;
  }).join('\n    ');
}

export function updatePageHead(document: Document, path: string) {
  const head = pageHead(path);
  const existing = document.head.querySelectorAll('[data-seo]');
  if (existing.length === head.length && head.every(({ name, attrs, text }, index) => {
    const node = existing[index];
    return node.localName === name && Object.entries(attrs ?? {}).every(([key, value]) => node.getAttribute(key) === value)
      && (text === undefined || node.textContent === text);
  })) return;

  for (const node of existing) node.remove();
  const fragment = document.createDocumentFragment();
  for (const { name, attrs, text } of head) {
    const node = document.createElement(name);
    node.setAttribute('data-seo', '');
    for (const [key, value] of Object.entries(attrs ?? {})) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    fragment.append(node);
  }
  document.head.append(fragment);
}
