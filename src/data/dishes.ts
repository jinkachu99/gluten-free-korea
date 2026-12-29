export const categories = ['Mains & BBQ', 'Soups & Stews', 'Sauces & Condiments', 'Street Food & Drinks'] as const;
export const statuses = ['Safe', 'Caution / Ask', 'Unsafe'] as const;
export type Category = typeof categories[number];
export type Status = typeof statuses[number];

export interface Dish {
  name: string;
  korean: string;
  romanized: string;
  status: Status;
  category: Category;
  note: string;
  tip?: string;
}

const [mains, soups, sauces, street] = categories;
const [safe, caution, unsafe] = statuses;

export const dishes: Dish[] = [
  { name: 'Unmarinated pork belly', korean: '생삼겹살', romanized: 'saeng-samgyeopsal, Korean BBQ', status: safe, category: mains, note: 'Plain pork belly is naturally gluten-free. Skip the dipping pastes and ask for a clean grill, tongs and scissors.', tip: '양념 안 한 생삼겹살을 깨끗한 불판에 구워 주세요.' },
  { name: 'Plain rice & unseasoned seaweed', korean: '쌀밥과 구운 김', romanized: 'ssalbap, guun gim', status: safe, category: mains, note: 'Choose plain white rice, not multigrain rice, and plain seaweed without flavored seasoning.', tip: '보리나 잡곡이 안 들어간 흰쌀밥으로 주세요.' },
  { name: 'Salt-grilled fish', korean: '생선구이', romanized: 'saengseon-gui', status: safe, category: mains, note: 'Choose plain fish with salt only. Some kitchens dust fish with flour or brush it with soy sauce.', tip: '밀가루나 양념 없이 소금만 넣어 구워 주세요.' },
  { name: 'Fresh fruit', korean: '생과일', romanized: 'saenggwail', status: safe, category: street, note: 'Whole fresh fruit is a good fallback. For hwachae (화채), a sweet fruit punch, check syrups and added toppings separately.' },
  { name: 'Unflavored distilled soju', korean: '증류식 소주', romanized: 'jeungnyusik soju', status: safe, category: street, note: 'Distillation removes gluten from the spirit. Choose plain distilled soju and check flavored or mixed products for additives.' },
  { name: 'Ginseng chicken soup', korean: '삼계탕', romanized: 'samgyetang', status: caution, category: soups, note: 'Traditionally made with chicken, glutinous rice and ginseng. Glutinous rice is gluten-free; verify broth, seasoning and any noodles.' },
  { name: 'Ox bone soup without noodles', korean: '설렁탕', romanized: 'seolleongtang', status: caution, category: soups, note: 'Ask for a verified plain broth before wheat noodles are added. Removing noodles after serving does not make the soup gluten-free.', tip: '면을 넣기 전 육수에 밀이나 간장이 들어가나요?' },
  { name: 'Bean sprout soup', korean: '콩나물국', romanized: 'kongnamul-guk', status: caution, category: soups, note: 'The sprouts are gluten-free, but stock can contain soup soy sauce or a seasoning mix.' },
  { name: 'Boiled pork wraps', korean: '보쌈', romanized: 'bossam', status: caution, category: mains, note: 'Skipping ssamjang is not enough: ask whether the pork was simmered in doenjang or soy sauce. Check the sides too.' },
  { name: 'Bibimbap without sauce', korean: '비빔밥', romanized: 'bibimbap', status: caution, category: mains, note: 'Hold the gochujang and verify the vegetables and meat were not pre-seasoned with soy sauce. Ask for plain toppings.', tip: '고추장 빼고, 간장으로 양념하지 않은 재료만 넣어 주세요.' },
  { name: 'Kimchi', korean: '김치', romanized: 'kimchi', status: caution, category: sauces, note: 'Rice paste is common, but recipes can use wheat flour or seasoning that contains wheat. Check ingredients before tasting.' },
  { name: 'Glass noodles', korean: '잡채', romanized: 'japchae', status: caution, category: mains, note: 'Sweet-potato noodles are usually gluten-free on their own; the dressing typically contains soy sauce.' },
  { name: 'Seaweed rice rolls', korean: '김밥', romanized: 'gimbap, kimbap', status: caution, category: mains, note: 'Fish cake, imitation crab and seasoned fillings can contain wheat. Request verified fillings and a clean mat, knife and board.' },
  { name: 'Spicy rice cakes', korean: '떡볶이', romanized: 'tteokbokki', status: caution, category: street, note: 'Some cakes are made with wheat, and the sauce and fish cake often contain wheat. Skip ordinary versions unless all components are verified.' },
  { name: 'Soybean paste stew', korean: '된장찌개', romanized: 'doenjang-jjigae', status: caution, category: soups, note: 'Traditional soybean paste may be wheat-free, but blends and stock often contain wheat or barley. Only order if all ingredients are confirmed.' },
  { name: 'Soft tofu stew', korean: '순두부찌개', romanized: 'sundubu-jjigae', status: caution, category: soups, note: 'Plain soft tofu is fine. Ask about soy sauce, chili paste, bouillon and stock before ordering.', tip: '육수나 양념에 밀이나 간장이 들어가나요?' },
  { name: 'Marinated beef or short ribs', korean: '불고기 · 갈비', romanized: 'bulgogi, galbi', status: caution, category: mains, note: 'Ordinary marinades nearly always use soy sauce. Choose an unmarinated cut that has not touched the shared marinade.' },
  { name: 'Milky rice alcohol', korean: '막걸리', romanized: 'makgeolli', status: caution, category: street, note: 'Rice-based does not mean gluten-free: the nuruk fermentation starter can contain wheat or barley. Choose only a verified gluten-free bottle.' },
  { name: 'Regular soy sauce', korean: '간장', romanized: 'ganjang', status: unsafe, category: sauces, note: 'Most regular and brewed soy sauces contain wheat. Look for explicitly gluten-free soy sauce or certified tamari.' },
  { name: 'Red chili paste', korean: '고추장', romanized: 'gochujang', status: unsafe, category: sauces, note: 'Standard versions can contain wheat or barley malt. Only use versions labeled gluten-free after checking the ingredients.' },
  { name: 'Soybean dipping paste', korean: '쌈장', romanized: 'ssamjang', status: unsafe, category: sauces, note: 'Typically blends doenjang and gochujang, both possible sources of gluten. Ask for salt and plain sesame oil instead.' },
  { name: 'Black bean noodles', korean: '짜장면', romanized: 'jajangmyeon', status: unsafe, category: mains, note: 'Made with wheat noodles; the black bean sauce may also contain wheat. Simply swapping noodles is not enough.' },
  { name: 'Knife-cut and instant noodles', korean: '칼국수 · 라면', romanized: 'kalguksu, ramyeon, ramen', status: unsafe, category: soups, note: 'Standard noodles contain wheat, and the broth or flavor packet may also contain gluten.' },
  { name: 'Scallion pancakes & fritters', korean: '파전 · 전', romanized: 'pajeon, jeon', status: unsafe, category: street, note: 'Usually dredged or battered in wheat flour; the dipping sauce is typically regular soy sauce.' },
  { name: 'Korean dumplings', korean: '만두', romanized: 'mandu', status: unsafe, category: mains, note: 'Regular wrappers are wheat-based, and the filling may contain soy sauce. Clear-looking wrappers are not proof of safety.' },
  { name: 'Korean fried chicken', korean: '치킨', romanized: 'chikin', status: unsafe, category: mains, note: 'Regular breading, glazes and shared fryers pose a risk. Seek a dedicated gluten-free alternative.' },
  { name: 'Barley tea', korean: '보리차', romanized: 'boricha', status: unsafe, category: street, note: 'Brewed from roasted barley and often served instead of water. Ask for plain water, even if the tea looks pale.', tip: '보리차 말고 생수로 주세요.' },
];
