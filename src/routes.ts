export const pages = ['/', '/dining-card', '/dishes', '/grocery', '/phrases', '/submit', '/review'] as const;
export type Page = typeof pages[number];
export const normalizePath = (path: string) => path.replace(/\/$/, '') || '/';
export const isPage = (path: string): path is Page => pages.some((page) => page === path);

export const titles: Record<Page, string> = {
  '/': 'Gluten-Free Restaurants in Korea',
  '/dining-card': 'Korean Dining Card',
  '/dishes': 'Dishes & Sauces',
  '/grocery': 'Grocery & Labels',
  '/phrases': 'Phrases & Tips',
  '/submit': 'Submit a Place',
  '/review': 'Owner Review',
};
