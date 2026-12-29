import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { categories, statuses, type Category, type Dish, type Status } from './data/dishes.ts';
import { alternatives, audiences, cardClosing, cardIntros, cardModes, essentials, ingredients, phrases, travelTips, type Audience, type CardMode } from './data/travel.ts';
import { convenienceWarnings, groceryTypes, labelTerms, mealPlan, storeTypes } from './data/grocery.ts';
import { copyText, filterDishes, filterGroceries, koreanCardText } from './guide.ts';
import { Finder } from './finder.tsx';
import { Navigation, PageLink } from './links.tsx';
import { isPage, normalizePath, pages, titles, type Page } from './routes.ts';
import { updatePageHead } from './seo.ts';
import { SubmitPage } from './submit.tsx';
import { ReviewPage } from './review.tsx';

const icons = {
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  down: 'M12 4v15m-6-6 6 6 6-6',
  card: 'M3 6h18v12H3zM7 10h5m-5 4h10',
  bottle: 'M10 3h4v5l3 3v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8l3-3zM7 13h10',
  cup: 'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zm13 1h2a2 2 0 0 1 0 4h-2M3 21h16M9 3v2m4-2v2',
  map: 'm3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zm6-2v16m6-14v16',
  print: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zm11-3h1',
  copy: 'M8 8h12v12H8zm7-4H4v11',
  expand: 'M9 4H4v5m11-5h5v5m0 6v5h-5m-6 0H4v-5',
  search: 'M16 11a5 5 0 1 1-10 0 5 5 0 0 1 10 0Zm-1 4 5 5',
  pin: 'M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Zm-5 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  bag: 'M4 8h16l1 13H3zm4 0V6a4 4 0 0 1 8 0v2',
  notice: 'M12 8v5m0 3v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  close: 'm6 6 12 12M18 6 6 18',
  check: 'm5 12 4 4L19 6',
  menu: 'M4 6h16M4 12h16M4 18h16',
};

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>;
}

const nav = pages.filter((page) => page !== '/review');

function Brand() {
  return <PageLink className="brand" href="/"><img src="/favicon.svg" width="36" height="36" alt="" /><span>GF Korea<small>THE TRAVEL GUIDE</small></span></PageLink>;
}

function Header({ page }: { page: string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !toggle.current?.getClientRects().length) return;
      setOpen(false);
      toggle.current.focus();
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  return <header className="site-header">
    <div className="wrap header-inner">
      <Brand />
      <button ref={toggle} type="button" className="menu-button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} /></button>
      {open && <div className="nav-backdrop" aria-hidden="true" onClick={() => { setOpen(false); toggle.current?.focus(); }} />}
      <nav id="site-nav" className={open ? 'open' : undefined} aria-label="Guide pages">
        {nav.map((path) => <PageLink href={path} key={path} aria-current={path === page ? 'page' : undefined} onClick={() => setOpen(false)}>{path === '/' ? 'Map & Restaurants' : titles[path]}</PageLink>)}
      </nav>
    </div>
  </header>;
}

function Essentials() {
  return <div className="wrap dishes-essentials">
    <section className="essentials" aria-labelledby="essentials-title">
      <div className="essentials-heading"><h2 id="essentials-title">Korea GF Essentials</h2><span>THREE THINGS TO KNOW BEFORE YOU ORDER</span></div>
      <div className="grid three">
        {essentials.map((item) => <article className="essential" key={item.name}>
          <span className="icon-tile"><Icon name={item.icon} /></span>
          <div><h3>{item.name}</h3><p lang="ko" className="essential-korean">{item.korean}</p><p>{item.note}</p></div>
        </article>)}
      </div>
    </section>
  </div>;
}

function SectionHeading({ number, label, title, children, heading: Heading = 'h1' }: { number: string; label: string; title: string; children: ReactNode; heading?: 'h1' | 'h2' }) {
  return <div className="section-heading">
    <p className="eyebrow"><span className="section-number">{number}</span> {label}</p>
    <Heading>{title}</Heading>
    <p>{children}</p>
  </div>;
}

function copyWithSelection(value: string) {
  const focused = document.activeElement;
  const selection = document.getSelection();
  const range = selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : undefined;
  const field = document.createElement('textarea');
  field.value = value;
  field.readOnly = true;
  field.tabIndex = -1;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;font-size:16px;';
  document.body.append(field);
  try {
    field.focus({ preventScroll: true });
    field.select();
    return document.execCommand('copy');
  } finally {
    field.remove();
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true });
    if (range && selection) {
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }
}

function CopyButton({ value, label = 'Copy', description, className = 'button secondary' }: { value: string; label?: string; description?: string; className?: string }) {
  const [result, setResult] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timeout.current), []);

  async function copy() {
    clearTimeout(timeout.current);
    setResult(await copyText(value, navigator.clipboard, copyWithSelection) ? 'copied' : 'failed');
    timeout.current = setTimeout(() => setResult('idle'), 5000);
  }

  return <button type="button" className={className} data-copy-result={result} onClick={copy} aria-label={description}>
    <Icon name={result === 'copied' ? 'check' : 'copy'} />
    <span aria-live="polite">{result === 'copied' ? 'Copied!' : result === 'failed' ? 'Could not copy' : label}</span>
  </button>;
}

function DiningCard({ mode, audience, koreanOnly = false }: { mode: CardMode; audience: Audience; koreanOnly?: boolean }) {
  const content = cardModes[mode];
  const intro = cardIntros[audience];
  const child = audience === 'For my child';
  return <article className="dining-card">
    <div className="card-kicker"><Icon name="card" /> {koreanOnly ? <b lang="ko">식사 안내 카드</b> : 'KOREAN DINING CARD'} <span lang={koreanOnly ? 'ko' : undefined}>{koreanOnly ? content.koreanLabel : content.label}</span></div>
    <h2 lang="ko">{intro.title}</h2>
    {!koreanOnly && <p className="card-english">{intro.englishTitle}</p>}
    <p lang="ko" className="card-korean">{child ? content.childKorean : content.korean}</p>
    {!koreanOnly && <p className="card-translation">{child ? content.childEnglish : content.english}</p>}
    <p lang="ko" className="card-korean">{content.prep}</p>
    {!koreanOnly && <p className="card-translation">{content.prepEnglish}</p>}
    <div className="card-ingredients">
      <IngredientList title="피해야 할 재료" lang="ko" subtitle={koreanOnly ? undefined : 'Please avoid'} items={ingredients} className="avoid-list" heading="h3" />
      <IngredientList title="대신 먹을 수 있는 음식" lang="ko" subtitle={koreanOnly ? undefined : child ? 'Instead, my child can eat' : 'Instead, I can eat'} items={alternatives} className="alternative-list" heading="h3" />
    </div>
    <p className="card-thanks" lang="ko">{cardClosing}</p>
    {!koreanOnly && <p className="card-translation">Please tell me if you are unsure. Thank you for helping!</p>}
  </article>;
}

function IngredientList({ title, lang, subtitle, items, className, heading: Heading = 'h2' }: { title: string; lang?: 'ko'; subtitle?: string; items: ReadonlyArray<readonly [string, string]>; className: string; heading?: 'h2' | 'h3' }) {
  return <div className={className}>
    <Heading className="ingredient-title"><span lang={lang}>{title}</span>{subtitle && <small>{subtitle}</small>}</Heading>
    <ul>{items.map(([kr, en]) => <li key={kr}><b lang="ko">{kr}</b>{subtitle && <> <span>{en}</span></>}</li>)}</ul>
  </div>;
}

function CardSection() {
  const [mode, setMode] = useState<CardMode>('strict');
  const [audience, setAudience] = useState<Audience>('For myself');
  const [showEnglish, setShowEnglish] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();

  return <section id="card" className="section card-section">
    <div className="wrap sections-split">
      <div>
        <SectionHeading number="01" label="SHOW THIS AT THE TABLE" title="Korean Dining Card">
          Show the Korean text to restaurant staff to explain what you can’t eat and how they can help.
        </SectionHeading>
        <fieldset className="mode-switch"><legend>Choose your dietary needs</legend>
          {(Object.keys(cardModes) as CardMode[]).map((key) => <label key={key}>
            <input type="radio" name="card-mode" checked={key === mode} onChange={() => setMode(key)} />
            <span><b>{cardModes[key].label}</b><small>{cardModes[key].detail}</small></span>
          </label>)}
        </fieldset>
        <Pills label="Who is the dining card for?" options={audiences} selected={audience} includeAll={false} onChange={(value) => { if (value !== 'All') setAudience(value); }} />
        <div className="card-actions actions">
          <button className="button primary" type="button" onClick={() => { setShowEnglish(false); dialog.current?.showModal(); }}><Icon name="expand" /> Show restaurant staff</button>
          <button className="button secondary" type="button" onClick={() => window.print()}><Icon name="print" /> Print / Save PDF</button>
          <CopyButton value={koreanCardText(mode, audience)} label="Copy Korean Text" />
        </div>
        <p className="quiet-note"><Icon name="notice" /> Not a wheat-allergy card. If the kitchen can’t confirm ingredients or preparation, choose another option.</p>
      </div>
      <div className="print-card"><DiningCard mode={mode} audience={audience} /></div>
    </div>
    <dialog className="server-mode" ref={dialog} aria-labelledby={dialogTitle}>
      <div className="server-toolbar">
        <b id={dialogTitle} lang="ko">식당 직원용 카드</b>
        <div className="server-actions">
          <button type="button" className="button secondary" aria-pressed={showEnglish} onClick={() => setShowEnglish(!showEnglish)}>{showEnglish ? 'Hide English' : 'Show English'}</button>
          <button autoFocus type="button" className="button secondary" lang="ko" onClick={() => dialog.current?.close()}><Icon name="close" /> 닫기</button>
        </div>
      </div>
      <div className={'server-content' + (showEnglish ? '' : ' korean-only')}><DiningCard mode={mode} audience={audience} koreanOnly={!showEnglish} /></div>
    </dialog>
  </section>;
}

function Pills<T extends string>({ label, labels, options, selected, onChange, includeAll = true }: { label: string; labels?: Partial<Record<T, string>>; options: readonly T[]; selected: T | 'All'; onChange: (value: T | 'All') => void; includeAll?: boolean }) {
  return <div className="pills" role="group" aria-label={label}>
    {includeAll !== false && <button type="button" aria-pressed={selected === 'All'} onClick={() => onChange('All')}>All</button>}
    {options.map((option) => <button type="button" aria-pressed={selected === option} onClick={() => onChange(option)} key={option}>{labels?.[option] ?? option}</button>)}
  </div>;
}

function SelectFilter<T extends string>({ label, options, selected, onChange }: { label: string; options: readonly T[]; selected: T | 'All'; onChange: (value: T | 'All') => void }) {
  return <label className="select-filter">
    <span>{label}</span>
    <select value={selected} onChange={(event) => {
      const value = options.find((option) => option === event.currentTarget.value);
      onChange(value ?? 'All');
    }}>
      <option value="All">All</option>
      {options.map((option) => <option key={option}>{option}</option>)}
    </select>
  </label>;
}

function DishCard({ dish }: { dish: Dish }) {
  const color = dish.status === 'Safe' ? 'safe' : dish.status === 'Unsafe' ? 'unsafe' : 'caution';
  return <article className="guide-card">
    <div className="card-meta"><span className={'badge ' + color}>{dish.status === 'Safe' ? 'Usually GF when plain — confirm' : dish.status}</span><span>{dish.category}</span></div>
    <h3>{dish.name}</h3>
    <p className="local-name"><span lang="ko">{dish.korean}</span> <span>· {dish.romanized}</span></p>
    <p>{dish.note}</p>
    {dish.tip && <div className="ordering-tip">
      <div><b>ASK IN KOREAN</b><p lang="ko">{dish.tip[0]}</p><p className="romanized">{dish.tip[1]}</p></div>
      <CopyButton value={dish.tip[0]} description={'Copy Korean question for ' + dish.name} className="phrase-copy" />
    </div>}
  </article>;
}

const dishPage = 6;

function Dishes() {
  const [status, setStatus] = useState<Status | 'All'>('All');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(dishPage);
  const results = filterDishes(query, status, category);
  const shown = results.slice(0, limit);
  const snackSearch = /\bsnacks?\b/i.test(query);

  return <section id="dishes" className="section"><div className="wrap">
    <SectionHeading number="02" label="ORDER WITH CONFIDENCE" title="Korean Dishes & Sauces" heading="h2">
      Search by dish or ingredient, in English, Korean or Korean words written in English letters. Even for dishes that are usually gluten-free when plain, ask staff to confirm ingredients and equipment.
    </SectionHeading>
    <div className="filter-bar">
      <label className="search-input"><Icon name="search" /><input type="search" aria-label="Search dishes" placeholder="Search dishes, e.g. kimchi or 삼겹살" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(dishPage); }} /></label>
      <SelectFilter label="Category" options={categories} selected={category} onChange={(value) => { setCategory(value); setLimit(dishPage); }} />
    </div>
    <Pills label="Dish safety" labels={{ Safe: 'Usually GF — confirm' }} options={statuses} selected={status} onChange={(value) => { setStatus(value); setLimit(dishPage); }} />
    {snackSearch && <p className="inline-notice">Looking for packaged snacks? <PageLink href="/grocery">See Grocery & Labels</PageLink> for rice crackers, chips and label tips.</p>}
    <p className="result-count" aria-live="polite">Showing {shown.length} of {results.length} {results.length === 1 ? 'dish' : 'dishes'}</p>
    {shown.length ? <div className="grid three">{shown.map((dish) => <DishCard dish={dish} key={dish.name} />)}</div>
      : <div className="empty"><p>No dishes match. Try a different search or reset your filters.</p><button type="button" className="button secondary" onClick={() => { setQuery(''); setStatus('All'); setCategory('All'); setLimit(dishPage); }}>Reset dish filters</button></div>}
    {shown.length < results.length && <button type="button" className="button secondary more" onClick={() => setLimit(limit + dishPage)}><Icon name="down" /> Show more dishes</button>}
  </div></section>;
}

function Grocery() {
  const [store, setStore] = useState<typeof storeTypes[number] | 'All'>('All');
  const [type, setType] = useState<typeof groceryTypes[number] | 'All'>('All');
  const results = filterGroceries(store, type);

  return <section id="grocery" className="section"><div className="wrap">
    <SectionHeading number="04" label="SHOP THE SHELVES" title="Convenience & Grocery">
      Start with simple ingredients. Stock and recipes can vary by shop, so check the exact package every time.
    </SectionHeading>
    <aside className="label-guide">
      <div className="label-intro"><p className="eyebrow"><Icon name="bag" /> LABEL LESSON</p><h2>How to Read a Korean Label</h2>
        <p>Korea’s <a href="https://www.mfds.go.kr/brd/m_205/view.do?seq=14968">MFDS rules</a> list 22 allergens, including <b lang="ko">밀</b> (wheat) and <b lang="ko">메밀</b> (buckwheat). Barley, rye, oats and gluten are not on that list. Buckwheat is naturally gluten-free but is its own allergen.</p>
        <p>Read <b lang="ko">원재료명</b> (ingredients) for <b lang="ko">보리</b> (barley), <b lang="ko">호밀</b> (rye) and the terms below, even if the allergen box doesn’t flag wheat.</p>
      </div>
      <div className="sample-label"><small>EXAMPLE · ALLERGEN BOX</small><b lang="ko">알레르기 유발물질: <mark>밀 함유</mark></b><span>Allergens: <strong>contains wheat</strong></span>
        <hr /><small>EXAMPLE · SHARED FACILITY</small><b className="facility-warning" lang="ko">이 제품은 밀을 사용한 제품과 같은 제조시설에서 제조하고 있습니다</b><span>Made in the same facility as wheat products. If you have celiac disease, look for a verified gluten-free alternative or check the manufacturer’s controls.</span></div>
      <dl className="label-terms">{labelTerms.map(([korean, english]) => <div key={korean}><dt lang="ko">{korean}</dt><dd>{english}</dd></div>)}</dl>
      <p className="label-cert">A <b lang="ko">무글루텐</b> or “gluten-free” claim must meet Korea’s <a href="https://www.law.go.kr/LSW/cgmExpcInfoP.do?cgmExpcDatSeq=2406647&amp;ofiClsCd=350123">20 mg/kg (20 ppm) or less standard</a> and eligible ingredient rules. Look for the <a href="https://kgfc.krfa.or.kr/">Korea Gluten-Free Certification (KGFC) mark</a> (<span lang="ko">글루텐프리 인증 마크</span>) from the Korea Rice Foodstuffs Association (<span lang="ko">한국쌀가공식품협회</span>).</p>
    </aside>
    <aside className="inline-notice watch-out"><h2>Watch Out at Convenience Stores</h2><ul>
      {convenienceWarnings.map(([korean, english]) => <li key={korean}><b lang="ko">{korean}</b> — {english}</li>)}
      <li><b lang="ko">도시락</b> — Packaged lunch boxes often contain soy sauce, seasoned sides or breading. Don’t assume a plain-looking rice meal is gluten-free.</li>
    </ul></aside>
    <div className="filter-bar places-filter">
      <SelectFilter label="Store type" options={storeTypes} selected={store} onChange={setStore} />
      <SelectFilter label="Food type" options={groceryTypes} selected={type} onChange={setType} />
    </div>
    <p className="result-count" aria-live="polite">{results.length} {results.length === 1 ? 'item' : 'items'}</p>
    {results.length > 0 ? <div className="grid four">{results.map((item) => <article className="guide-card grocery-card" key={item.name}>
      <span className="store-label">{item.stores}</span><h2>{item.name}</h2><p lang="ko" className="local-name">{item.korean}</p><p>{item.note}</p>
    </article>)}</div> : <div className="empty"><p>No items match these filters.</p><button type="button" className="button secondary" onClick={() => { setStore('All'); setType('All'); }}>Reset grocery filters</button></div>}
    <aside className="meal-plan">
      <h2>One-week meal ideas for families</h2>
      <p>Mix and match with verified labels and clean cookware. If a restaurant can’t confirm preparation, use your backup meal.</p>
      <div className="grid three">{mealPlan.map((meal) => <article className="guide-card" key={meal.days}>
        <h3>{meal.days}</h3>
        <p><b>Breakfast:</b> {meal.breakfast}</p><p><b>Lunch:</b> {meal.lunch}</p><p><b>Dinner:</b> {meal.dinner}</p><p><b>Snacks:</b> {meal.snack}</p>
      </article>)}</div>
    </aside>
  </div></section>;
}

function Tips() {
  return <section id="tips" className="section tinted"><div className="wrap">
    <SectionHeading number="05" label="KEEP THESE HANDY" title="Phrases & Travel Tips">
      Tap to copy the Korean for a restaurant or grocery-store question.
    </SectionHeading>
    <div className="grid two">{phrases.map(({ korean, romanized, english }) => <article className="phrase" key={korean}>
      <div><h2 lang="ko">{korean}</h2><p className="romanized">{romanized}</p><p>{english}</p></div>
      <CopyButton value={korean} description={'Copy: ' + english} className="phrase-copy" />
    </article>)}</div>
    <div className="grid two travel-tips">
      <IngredientList title="Ingredients to watch for" subtitle="Avoid" items={ingredients} className="guide-card" />
      <IngredientList title="Foods to ask about instead" subtitle="Alternatives" items={alternatives} className="guide-card" />
    </div>
    <div className="grid three travel-tips">{travelTips.map((tip) => <article className="guide-card" key={tip.name}>
      <h2>{'href' in tip ? <a className="text-link" href={tip.href}>{tip.name}</a> : tip.name}</h2><p>{tip.note}</p>
    </article>)}</div>
  </div></section>;
}

export function App({ initialPage = '/' }: { initialPage?: string }) {
  const [page, setPage] = useState(initialPage);
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    function onPopState() { setPage(normalizePath(window.location.pathname)); }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  useEffect(() => {
    updatePageHead(document, page);
  }, [page]);
  function navigate(path: string) {
    if (window.location.pathname !== path || window.location.hash) window.history.pushState(null, '', path);
    setPage(path);
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }
  const content: Record<Page, ReactNode> = {
    '/': <Finder CopyButton={CopyButton} />,
    '/dining-card': <CardSection />,
    '/dishes': <><h1 className="visually-hidden">Gluten-free dishes in Korea</h1><Essentials /><Dishes /></>,
    '/grocery': <Grocery />,
    '/phrases': <Tips />,
    '/submit': <SubmitPage />,
    '/review': <ReviewPage />,
  };
  return <Navigation.Provider value={navigate}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <div id="top" />
    <Header key={page} page={page} />
    <main id="main-content" ref={main} tabIndex={-1}>
      {isPage(page) ? content[page] : <div className="section wrap"><h1>Page not found</h1><PageLink href="/">Back to the map</PageLink></div>}
    </main>
    <footer className="site-footer"><div className="wrap footer-inner">
      <Brand />
      <p>For travelers in South Korea. Confirm ingredients and prep every time.</p>
      <div className="footer-links">
        <a className="text-link" href="https://github.com/jinkachu99/gluten-free-korea/issues/new">Report an error or update</a>
        <PageLink className="text-link" href="/review" aria-current={page === '/review' ? 'page' : undefined}>Owner review</PageLink>
      </div>
    </div></footer>
  </Navigation.Provider>;
}
