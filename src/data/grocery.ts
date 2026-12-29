export const storeTypes = ['Convenience store', 'Supermarket', 'Online'] as const;
export const groceryTypes = ['Snack', 'Meal or staple', 'Drink'] as const;
const [convenience, market, online] = storeTypes;

interface Grocery {
  name: string;
  korean: string;
  stores: string;
  storeTypes: readonly typeof storeTypes[number][];
  type: typeof groceryTypes[number];
  note: string;
}

export const groceries: Grocery[] = [
  { name: 'Hetbahn plain white rice', korean: '햇반 흰쌀밥', stores: 'CU · GS25 · 7-Eleven · supermarkets', storeTypes: [convenience, market], type: 'Meal or staple', note: 'An emergency microwave meal base. Choose the plain white rice cup; skip multigrain, seasoned and meal-kit versions.' },
  { name: 'Roasted sweet potato', korean: '군고구마', stores: 'Selected CU · GS25 · supermarkets', storeTypes: [convenience, market], type: 'Snack', note: 'Look for a whole, unseasoned potato; skip flavored or glazed versions.' },
  { name: 'Soft-boiled or fresh eggs', korean: '감동란 · 달걀', stores: 'CU · GS25 · 7-Eleven · supermarkets', storeTypes: [convenience, market], type: 'Meal or staple', note: 'Plain fresh eggs work for cooking. For packaged Gamdongran eggs, verify the current ingredients and shared-facility warning.' },
  { name: 'Plain roasted seaweed', korean: '구운 김', stores: 'Convenience stores · Emart', storeTypes: [convenience, market], type: 'Snack', note: 'Choose plain sheets without soy-based coating or flavored seasoning.' },
  { name: 'Rice crackers & puffed rice', korean: '쌀과자 · 쌀 뻥튀기', stores: 'Emart · Lotte Mart', storeTypes: [market], type: 'Snack', note: 'Try looking for Ildong Foodis 아이얌 쌀떡뻥 or another clearly labeled plain rice snack. Check the exact pack: some rice snacks contain wheat or barley.' },
  { name: 'Plain potato chips', korean: '포카칩 오리지널', stores: 'Convenience stores · supermarkets', storeTypes: [convenience, market], type: 'Snack', note: 'Orion Poca Chip Original is an example to check, not a gluten-free claim. Read the exact pack for ingredients and shared-facility warnings; recipes differ by flavor.' },
  { name: 'Corn silk tea', korean: '옥수수수염차', stores: 'CU · GS25 · 7-Eleven', storeTypes: [convenience, market], type: 'Drink', note: 'Check the current bottle (for example Kwangdong 광동): blends can add barley or malt.' },
  { name: 'Bananas & fruit cups', korean: '바나나 · 컵과일', stores: 'Convenience stores · supermarkets', storeTypes: [convenience, market], type: 'Snack', note: 'Whole fruit is simplest. For fruit cups, check toppings or syrups.' },
  { name: 'Plain Greek yogurt', korean: '플레인 그릭 요거트', stores: 'Emart · Lotte Mart', storeTypes: [market], type: 'Snack', note: 'Pick plain yogurt without granola, cookie pieces or mix-in toppings.' },
  { name: 'Plain milk & natural cheese', korean: '흰 우유 · 자연치즈', stores: 'Convenience stores · supermarkets', storeTypes: [convenience, market], type: 'Snack', note: 'Choose plain milk or unflavored cheese. Check flavored milks, malt drinks and processed cheese snacks separately.' },
  { name: 'Plain tofu', korean: '두부', stores: 'Emart · Lotte Mart · Homeplus', storeTypes: [market], type: 'Meal or staple', note: 'Pick plain, unseasoned tofu; leave out any seasoning sachet and check the label.' },
  { name: 'Fresh unmarinated meat', korean: '양념하지 않은 생고기', stores: 'Supermarkets · butcher counters', storeTypes: [market], type: 'Meal or staple', note: 'Buy a sealed plain cut or ask for clean tools. Packaged BBQ meat and soy-marinated cuts are different products.' },
  { name: 'Plain canned tuna', korean: '참치캔', stores: 'Convenience stores · supermarkets', storeTypes: [convenience, market], type: 'Meal or staple', note: 'Pick tuna in plain oil or water; check for broth or seasoning. Skip flavored cans unless verified.' },
  { name: 'Labeled gluten-free soy sauce', korean: '글루텐프리 간장 · 타마리', stores: 'Large Emart / Lotte Mart / Homeplus · Kurly · Coupang', storeTypes: [market, online], type: 'Meal or staple', note: 'Look for Jinmi 진미 gluten-free soy sauce or labeled gluten-free tamari (a type of soy sauce). Check larger shops’ international aisles and department-store food halls. Tamari is not automatically gluten-free.' },
  { name: 'Labeled Korean gluten-free rice noodles', korean: '글루텐프리 쌀국수', stores: 'Large Emart · Kurly · Coupang', storeTypes: [market, online], type: 'Meal or staple', note: 'Naturevil 한끼든든쌀국수 is one Korean example to look for. Verify the exact package and any soup packet; ordinary rice noodles can contain wheat.' },
];

export const labelTerms = [
  ['소맥·소맥분', 'Wheat / wheat flour'], ['혼합간장', 'Blended soy sauce; check for wheat'],
  ['복합조미식품', 'Compound seasoning; check its ingredients'], ['물엿·맥아물엿', 'Starch syrup (not always corn; verify source) / malt syrup'],
  ['엿기름·맥아', 'Malt, commonly from barley'], ['귀리', 'Oats; choose verified gluten-free because of shared processing'],
] as const;

export const convenienceWarnings = [
  ['삼각김밥·김밥', 'Triangle gimbap and rice rolls often use soy sauce, seasoned fillings, fish cake or imitation crab.'],
  ['어묵·떡볶이', 'Fish cake commonly contains wheat; rice-cake sauce and the cakes themselves can also contain it.'],
  ['컵라면', 'Most cup noodles and seasoning packets contain wheat. Choose only a packet explicitly labeled gluten-free.'],
] as const;

export const mealPlan = [
  { days: 'Days 1–2 · Arrival', breakfast: 'Plain yogurt, banana and verified rice crackers', lunch: 'Plain Hetbahn and tuna with unseasoned seaweed', dinner: 'Plain grilled meat with rice and vegetables; use clean cookware', snack: 'Fruit or a plain sweet potato' },
  { days: 'Days 3–4 · Explore', breakfast: 'Boiled egg, fruit and plain milk', lunch: 'Rice, plain tofu and sliced cucumber', dinner: 'A verified gluten-free restaurant meal or rice noodles cooked at your stay', snack: 'Natural cheese or label-checked potato chips' },
  { days: 'Days 5–7 · Restock', breakfast: 'Eggs, plain yogurt and oranges', lunch: 'Rice, tuna or tofu, and steamed vegetables', dinner: 'Pan-cooked fresh meat or tofu, vegetables and rice with labeled gluten-free soy sauce', snack: 'Banana, cheese or verified puffed rice' },
];
