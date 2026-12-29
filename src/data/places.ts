export const areas = ['Seoul - Itaewon/Yongsan', 'Seoul - Hongdae/Mapo', 'Seoul - Gangnam/Seongsu', 'Seoul - Myeongdong/Jongno', 'Busan', 'Jeju'] as const;
export const safetyLevels = ['Dedicated GF', 'GF-Friendly'] as const;

interface Place {
  name: string;
  mapTerm: string;
  area: typeof areas[number];
  neighborhood: string;
  safety: typeof safetyLevels[number];
  order: string;
  note: string;
  source: string;
}

const [yongsan, mapo, seongsu, jongno, busan, jeju] = areas;
const [dedicated, friendly] = safetyLevels;
const seoulListings = 'https://www.findmeglutenfree.com/kr/seoul';
const bakeryGuide = 'https://gogohanguk.com/en/blog/eating-gluten-free-in-korea/';

export const places: Place[] = [
  { name: 'Sunnyhouse (Sunny Bread)', mapTerm: '써니하우스 글루텐프리 마포', area: mapo, neighborhood: 'Seogyo-dong, Seoul', safety: dedicated, order: 'Waffles, sandwiches and baked treats', note: 'Reported dedicated. Look for the current Mapo location rather than older Itaewon listings.', source: seoulListings },
  { name: 'Glutenfree 6Daychicken', mapTerm: '글루텐프리 식스데이치킨 종로', area: jongno, neighborhood: 'Changsin-dong, Seoul', safety: dedicated, order: 'Gluten-free fried chicken', note: 'Reported dedicated. Check opening hours and availability before traveling.', source: 'https://www.findmeglutenfree.com/biz/glutenfree-6daychicken/5582433173241856' },
  { name: 'Monil2 House', mapTerm: '모닐이네하우스 성산동', area: mapo, neighborhood: 'Seongsan-dong, Seoul', safety: dedicated, order: 'Bagels, bread and pastries', note: 'Reported dedicated gluten-free bakery. Check its opening days before you go.', source: seoulListings },
  { name: 'Angbearbake', mapTerm: '앙베어베이크 마포', area: mapo, neighborhood: 'Seongsan-dong, Seoul', safety: dedicated, order: 'Cakes, tarts and scones', note: 'Reported dedicated. Check the seasonal selection and hours.', source: seoulListings },
  { name: 'Plant Cafe Seoul', mapTerm: '플랜트 이태원', area: yongsan, neighborhood: 'Itaewon, Seoul', safety: friendly, order: 'Ask about the rice bowls or salads', note: 'Vegan, not dedicated gluten-free. Verify dressings, substitutions and shared prep.', source: 'https://plantcafeseoul.com/plant-itaewon/' },
  { name: 'GLUNIC', mapTerm: '글루닉 성수', area: seongsu, neighborhood: 'Seongsu, Seoul', safety: friendly, order: 'Ask for gluten-free vegan baked goods', note: 'Specializes in gluten-free baking; confirm the current selection and kitchen setup.', source: bakeryGuide },
  { name: 'Sky Gimbap', mapTerm: '하늘김밥 안국', area: jongno, neighborhood: 'Anguk, Seoul', safety: friendly, order: 'Ask for the gluten-free gimbap menu', note: 'A separate menu is reported, but the kitchen also makes standard rolls. Ask about clean equipment.', source: seoulListings },
  { name: 'Balwoo Gongyang', mapTerm: '발우공양 종로', area: jongno, neighborhood: 'Jogyesa / Insadong, Seoul', safety: friendly, order: 'Ask in advance about a modified temple set', note: 'Vegetarian does not mean gluten-free. Confirm the full course and fermented seasonings before booking.', source: 'http://eng.balwoo.or.kr/responsible_start.php' },
  { name: 'Missem Rice Bread', mapTerm: '미쌤쌀빵 부산', area: busan, neighborhood: 'Haeundae, Busan', safety: friendly, order: 'Ask which rice breads are gluten-free', note: 'Verify each loaf and the prep space; rice-flour breads are not automatically safe.', source: 'https://www.findmeglutenfree.com/biz/missem-rice-white-bread/4681373025959936' },
  { name: 'Chaesek', mapTerm: '채색 노형점 제주', area: jeju, neighborhood: 'Nohyeong, Jeju City', safety: friendly, order: 'Ask about the rice-flour cakes', note: 'Confirm the specific cake, decorations and shared baking equipment.', source: 'https://www.findmeglutenfree.com/biz/chaesek/5927718660472832' },
  { name: 'Piece of Cheese', mapTerm: '피스오브치즈 제주', area: jeju, neighborhood: 'Jeju City, Jeju', safety: friendly, order: 'Ask in advance about gluten-free alternatives', note: 'Italian-fusion kitchen, not dedicated. Confirm current options and separate prep before visiting.', source: bakeryGuide },
];
