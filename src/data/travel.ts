export const ingredients = [
  ['밀·밀가루', 'Wheat / wheat flour'], ['보리', 'Barley'], ['호밀', 'Rye'], ['간장', 'Regular soy sauce'],
  ['고추장', 'Red chili paste'], ['된장', 'Fermented soybean paste'], ['쌈장', 'Soybean dipping paste'], ['보리차', 'Barley tea'],
  ['국간장·맛간장', 'Soup / seasoned soy sauce'], ['부침가루', 'Pancake flour mix'],
  ['다시다·복합조미료', 'Stock powder / seasoning mixes'], ['어묵·맛살', 'Fish cake / imitation crab'],
  ['물엿·엿기름·맥아', 'Syrup unless verified / barley malt'], ['귀리', 'Oats unless verified gluten-free'],
] as const;

export const alternatives = [
  ['흰쌀밥', 'Plain white rice'], ['소금', 'Salt'], ['순수 참기름', 'Pure sesame oil'], ['양념하지 않은 구운 고기나 생선', 'Unmarinated grilled meat or fish'],
] as const;

export const cardModes = {
  strict: {
    label: 'Celiac / Strict',
    detail: 'Even small traces from shared cookware or oil matter',
    koreanLabel: '셀리악병 안내',
    korean: '저는 셀리악병이 있어서 아주 적은 양도 먹을 수 없습니다.',
    english: 'I have celiac disease and get sick even from very small amounts.',
    childKorean: '제 아이가 셀리악병이 있어서 아주 적은 양도 먹을 수 없습니다.',
    childEnglish: 'My child has celiac disease and gets sick even from very small amounts.',
    prep: '양념과 육수도 확인해 주세요. 깨끗한 조리도구와 불판을 사용해 주세요. 밀·보리 등 글루텐이 들어간 음식과 조리도구, 불판, 프라이팬, 냄비, 도마, 튀김기름을 함께 쓰거나 국수 삶은 물을 재사용하지 말아 주세요.',
    prepEnglish: 'Check sauces and broth. Use clean utensils, grills, pans, pots and cutting boards. Do not share any of these or frying oil with gluten-containing foods, and do not reuse noodle cooking water.',
  },
  sensitive: {
    label: 'Gluten-Intolerant',
    detail: 'Avoid gluten ingredients',
    koreanLabel: '글루텐 불내증 안내',
    korean: '저는 글루텐을 먹으면 몸이 불편해집니다.',
    english: 'I feel unwell if I eat gluten.',
    childKorean: '제 아이는 글루텐을 먹으면 몸이 불편해집니다.',
    childEnglish: 'My child feels unwell after eating gluten.',
    prep: '아래 재료는 빼 주세요. 이미 양념이나 육수에 들어 있다면 알려 주세요.',
    prepEnglish: 'Please leave out the ingredients below. Let me know if they are already in the seasoning or broth.',
  },
} as const;

export type CardMode = keyof typeof cardModes;
export const audiences = ['For myself', 'For my child'] as const;
export type Audience = typeof audiences[number];
export const cardIntros = {
  'For myself': {
    title: '저는 밀가루·보리·호밀(글루텐)을 먹을 수 없어요',
    englishTitle: 'I can’t eat wheat flour, barley or rye (gluten).',
  },
  'For my child': {
    title: '제 아이는 글루텐을 먹을 수 없어요(밀가루·보리·호밀).',
    englishTitle: 'My child can’t eat wheat flour, barley or rye (gluten).',
  },
} as const;
export const cardClosing = '확실하지 않으시면 알려 주세요. 도와주셔서 감사합니다!';

export const essentials = [
  { icon: 'bottle', name: 'Check the sauces', korean: '간장 · 고추장', note: 'Soy sauce and gochujang (Korean red chili paste) can hide wheat or barley, even in dishes without noodles.' },
  { icon: 'cup', name: 'Ask for plain water', korean: '그냥 물(정수기 물) 또는 생수', note: 'Complimentary tea is often barley tea. Ask for plain filtered water or bottled water; the latter may cost extra.' },
  { icon: 'map', name: 'Save two apps', korean: '네이버 지도 · 파파고', note: 'Use Naver Map to find places and Papago’s camera to help read labels.' },
] as const;

export const phrases = [
  { korean: '저는 글루텐을 먹을 수 없어요.', romanized: 'Jeoneun geulluteneul meogeul su eopseoyo.', english: 'I can’t eat gluten.' },
  { korean: '이 음식에 밀, 보리, 호밀이 들어가나요?', romanized: 'I eumsige mil, bori, homiri deureoganayo?', english: 'Does this contain wheat, barley or rye?' },
  { korean: '간장이나 고추장이 들어가나요?', romanized: 'Ganjangina gochujangi deureoganayo?', english: 'Does this contain soy sauce or gochujang?' },
  { korean: '육수에 밀이나 간장이 들어가나요?', romanized: 'Yuksue mirina ganjangi deureoganayo?', english: 'Is there wheat or soy sauce in the broth?' },
  { korean: '소금과 참기름만 주세요.', romanized: 'Sogeumgwa chamgireumman juseyo.', english: 'Just salt and sesame oil, please.' },
  { korean: '양념하지 않은 고기로 주세요.', romanized: 'Yangnyeomhaji aneun gogiro juseyo.', english: 'Unmarinated meat, please.' },
  { korean: '깨끗한 불판과 집게를 써 주실 수 있나요?', romanized: 'Kkaekkeuthan bulpangwa jipgereul sseo jusil su innayo?', english: 'Could you use a clean grill and tongs?' },
  { korean: '보리차 말고 생수로 주세요.', romanized: 'Boricha malgo saengsuro juseyo.', english: 'Bottled water, not barley tea, please.' },
  { korean: '글루텐프리 표시가 있는 제품은 어디에 있나요?', romanized: 'Geulluten peuri pyosiga inneun jepumeun eodie innayo?', english: 'Where are the products labeled gluten-free?' },
  { korean: '원재료명과 알레르기 표시를 보여 주시겠어요?', romanized: 'Wonjaeryomyeonggwa allereugi pyosireul boyeo jusigesseoyo?', english: 'Could you show me the ingredients and allergen label?' },
  { korean: '밀을 사용한 제품과 같은 시설에서 만들었나요?', romanized: 'Mireul sayonghan jepumgwa gateun siseoreseo mandeureonnayo?', english: 'Was this made in a facility that also uses wheat?' },
];

export const travelTips = [
  { name: 'Save places in Naver Map', note: 'Paste the Korean search term and check the address and hours before travelling.', href: 'https://map.naver.com/' },
  { name: 'Try KakaoMap too', note: 'Search by Korean name or street address to cross-check hours and get directions.', href: 'https://map.kakao.com/' },
  { name: 'Translate with Papago', note: 'Use the camera for labels and menus. Ask staff to verify anything unclear.', href: 'https://papago.naver.com/' },
  { name: 'Pack a backup', note: 'Carry a snack and single-serve gluten-free tamari; ask before using it in a restaurant.' },
  { name: 'Name the ingredients', note: 'If staff do not know “gluten” or “celiac,” say that even a little wheat flour, barley or rye will make you very sick. Name the sauces too, rather than calling celiac disease an allergy.' },
];
