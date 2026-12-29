import { alternatives, cardClosing, cardIntros, cardModes, ingredients, type Audience, type CardMode } from './data/travel.ts';
import { dishes, type Category, type Status } from './data/dishes.ts';
import { places, type Place } from './data/places.ts';
import { groceries, groceryTypes, storeTypes } from './data/grocery.ts';

export function filterDishes(query: string, status: Status | 'All', category: Category | 'All') {
  const terms = query.toLowerCase().normalize('NFKC').trim().split(/\s+/).filter(Boolean);
  return dishes.filter((dish) => {
    const searchText = [dish.name, dish.korean, dish.romanized, dish.ingredients, dish.note].join(' ').toLowerCase().normalize('NFKC');
    return (status === 'All' || dish.status === status)
      && (category === 'All' || dish.category === category)
      && terms.every((term) => searchText.includes(term));
  });
}

export function filterPlaces(area: Place['area'] | 'All', safety: Place['safety'] | 'All',
  type: Place['type'] | 'All' = 'All', query = '', list: Place[] = places) {
  const terms = query.toLowerCase().normalize('NFKC').trim().split(/\s+/).filter(Boolean);
  return list.filter((place) => {
    const text = [place.name, place.korean, place.mapTerm, place.area, place.neighborhood, place.order].join(' ').toLowerCase().normalize('NFKC');
    return (area === 'All' || place.area === area) && (safety === 'All' || place.safety === safety) &&
      (type === 'All' || place.type === type) && terms.every((term) => text.includes(term));
  });
}

export function mergePlaces(curated: Place[], community: Place[]) {
  const combined = new Map(curated.map((place) => [place.id, place]));
  for (const place of community) if (!combined.has(place.id)) combined.set(place.id, place);
  return [...combined.values()];
}

export function filterGroceries(store: typeof storeTypes[number] | 'All', type: typeof groceryTypes[number] | 'All') {
  return groceries.filter((item) => (store === 'All' || item.storeTypes.includes(store)) && (type === 'All' || item.type === type));
}

export function koreanCardText(mode: CardMode, audience: Audience = 'For myself') {
  const { title } = cardIntros[audience];
  const { korean, childKorean, prep } = cardModes[mode];
  return [title, audience === 'For my child' ? childKorean : korean, prep, '피해야 할 재료: ' + ingredients.map(([term]) => term).join(', '),
    '대신 먹을 수 있는 음식: ' + alternatives.map(([term]) => term).join(', '), cardClosing].join('\n\n');
}

export async function copyText(text: string, clipboard: Pick<Clipboard, 'writeText'> | undefined, fallback?: (value: string) => boolean) {
  if (clipboard) {
    try {
      await clipboard.writeText(text);
      return true;
    } catch {
      // The Clipboard API can be blocked even when present.
    }
  }

  try {
    return fallback?.(text) ?? false;
  } catch {
    return false;
  }
}
