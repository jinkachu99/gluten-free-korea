export const ingredients = [
  ['밀·밀가루', 'Wheat / wheat flour'], ['보리', 'Barley'], ['호밀', 'Rye'], ['간장', 'Regular soy sauce'],
  ['고추장', 'Gochujang'], ['된장', 'Doenjang'], ['쌈장', 'Ssamjang'], ['보리차', 'Barley tea'],
] as const;

export const alternatives = [
  ['흰쌀밥', 'Plain white rice'], ['소금', 'Salt'], ['순수 참기름', 'Pure sesame oil'], ['양념하지 않은 구운 고기나 생선', 'Unmarinated grilled meat or fish'],
] as const;

export const cardModes = {
  strict: {
    label: 'Celiac / Strict',
    detail: 'No cross-contact',
    korean: '저는 셀리악병이 있어서 글루텐을 먹으면 몸이 아픕니다. 아주 적은 양도 먹을 수 없습니다.',
    english: 'I have celiac disease and get sick if I eat gluten, even in very small amounts.',
    prep: '아래 재료가 들어간 음식은 먹을 수 없습니다. 양념이나 육수의 재료도 확인해 주세요. 깨끗한 조리도구와 불판을 사용해 주세요. 밀·보리 등 글루텐이 들어간 음식과 조리도구, 불판, 튀김기름을 함께 사용하지 말아 주세요.',
    prepEnglish: 'I cannot eat foods with the ingredients below. Please check sauces and broths too. Use clean utensils and a clean grill. Do not share utensils, grills or frying oil with foods containing gluten, including wheat and barley.',
  },
  sensitive: {
    label: 'Gluten-Intolerant',
    detail: 'Avoid gluten ingredients',
    korean: '저는 글루텐을 먹으면 몸이 불편해집니다. 밀, 보리, 호밀과 이 재료가 들어간 음식을 먹을 수 없습니다.',
    english: 'I feel unwell if I eat gluten. I cannot eat wheat, barley, rye or foods made with these ingredients.',
    prep: '아래 재료는 빼 주세요. 이미 양념이나 육수에 들어 있다면 알려 주세요.',
    prepEnglish: 'Please leave out the ingredients below. Let me know if they are already in the seasoning or broth.',
  },
} as const;

export type CardMode = keyof typeof cardModes;
export const cardTitle = '저는 글루텐을 먹을 수 없어요';
export const cardClosing = '확실하지 않으시면 알려 주세요. 도와주셔서 감사합니다!';

export const essentials = [
  { icon: 'bottle', name: 'Check the sauces', korean: '간장 · 고추장', note: 'Soy sauce and gochujang can hide wheat or barley, even in dishes without noodles.' },
  { icon: 'cup', name: 'Ask for plain water', korean: '보리차', note: 'Complimentary tea is often barley tea. Ask for bottled water (생수) instead.' },
  { icon: 'map', name: 'Save two apps', korean: '네이버 지도 · 파파고', note: 'Use Naver Map to find places and Papago’s camera to help read labels.' },
] as const;

export const groceries = [
  { name: 'Roasted sweet potato', korean: '군고구마', stores: 'Selected CU · GS25', note: 'Look for a whole, unseasoned potato; skip flavored or glazed versions.' },
  { name: 'Soft-boiled eggs', korean: '감동란', stores: 'CU · GS25 · 7-Eleven', note: 'Check the current packet for seasonings, marinade and allergen advice.' },
  { name: 'Plain roasted seaweed', korean: '구운 김', stores: 'Convenience stores · Emart', note: 'Choose plain sheets with no soy-based coating or flavored seasoning.' },
  { name: 'Plain puffed rice', korean: '쌀 뻥튀기', stores: 'Emart · Lotte Mart', note: 'Choose a clearly labeled rice-only version; puffed snacks can also use wheat or barley.' },
  { name: 'Corn silk tea', korean: '옥수수수염차', stores: 'CU · GS25 · 7-Eleven', note: 'Ingredients vary: check that there is no added barley or malt.' },
  { name: 'Bananas & fruit cups', korean: '바나나 · 컵과일', stores: 'Convenience stores · supermarkets', note: 'Whole fruit is simplest. For fruit cups, check toppings or syrups.' },
  { name: 'Plain Greek yogurt', korean: '플레인 그릭 요거트', stores: 'Emart · Lotte Mart', note: 'Pick plain yogurt without granola, cookie pieces or mix-in toppings.' },
  { name: 'Certified gluten-free tamari', korean: '글루텐 프리 타마리 간장', stores: 'Larger Emart stores · Coupang', note: 'Check the exact bottle for a gluten-free label; tamari is not always gluten-free.' },
];

export const phrases = [
  { korean: '저는 글루텐을 먹을 수 없어요.', romanized: 'Jeoneun geulluteneul meogeul su eopseoyo.', english: 'I can’t eat gluten.' },
  { korean: '이 음식에 밀, 보리, 호밀이 들어가나요?', romanized: 'I eumsige mil, bori, homiri deureoganayo?', english: 'Does this contain wheat, barley or rye?' },
  { korean: '간장이나 고추장이 들어가나요?', romanized: 'Ganjangina gochujangi deureoganayo?', english: 'Does this contain soy sauce or gochujang?' },
  { korean: '육수에 밀이나 간장이 들어가나요?', romanized: 'Yuksue mirina ganjangi deureoganayo?', english: 'Is there wheat or soy sauce in the broth?' },
  { korean: '소금과 참기름만 주세요.', romanized: 'Sogeumgwa chamgireumman juseyo.', english: 'Just salt and sesame oil, please.' },
  { korean: '양념하지 않은 고기로 주세요.', romanized: 'Yangnyeomhaji aneun gogiro juseyo.', english: 'Unmarinated meat, please.' },
  { korean: '깨끗한 불판과 집게를 써 주실 수 있나요?', romanized: 'Kkaekkeuthan bulpangwa jipgereul sseo jusil su innayo?', english: 'Could you use a clean grill and tongs?' },
  { korean: '보리차 말고 생수로 주세요.', romanized: 'Boricha malgo saengsuro juseyo.', english: 'Bottled water, not barley tea, please.' },
];

export const travelTips = [
  { name: 'Save places in Naver Map', note: 'Paste the Korean search term and check the address and hours before travelling.', href: 'https://map.naver.com/' },
  { name: 'Translate with Papago', note: 'Use the camera for labels and menus. Ask staff to verify anything unclear.', href: 'https://papago.naver.com/' },
  { name: 'Pack a backup', note: 'Carry a snack and single-serve gluten-free tamari; ask before using it in a restaurant.' },
];
