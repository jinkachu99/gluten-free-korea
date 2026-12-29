import { StrictMode, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { categories, statuses, type Category, type Dish, type Status } from './data/dishes.ts';
import { areas, safetyLevels } from './data/places.ts';
import { alternatives, cardClosing, cardModes, cardTitle, essentials, groceries, ingredients, phrases, travelTips, type CardMode } from './data/travel.ts';
import { copyText, filterDishes, filterPlaces, koreanCardText } from './guide.ts';
import './styles.css';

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

const nav = [
  ['card', 'Korean Card'], ['dishes', 'Dishes & Sauces'], ['places', 'Restaurants'], ['grocery', 'Convenience & Grocery'], ['tips', 'Phrases & Tips'],
];

function Brand() {
  return <a className="brand" href="#top"><img src="/favicon.svg" width="36" height="36" alt="" /><span>GF Korea<small>THE TRAVEL GUIDE</small></span></a>;
}

function Header() {
  const [open, setOpen] = useState(false);
  return <header className="site-header">
    <div className="wrap header-inner">
      <Brand />
      <button type="button" className="menu-button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} /></button>
      <nav id="site-nav" className={open ? 'open' : undefined} aria-label="Guide sections">
        {nav.map(([id, title]) => <a href={'#' + id} key={id} onClick={() => setOpen(false)}>{title}</a>)}
      </nav>
    </div>
  </header>;
}

function Hero() {
  return <div className="wrap">
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow hero-tag"><span /> A PRACTICAL TRAVEL GUIDE</p>
        <h1 id="hero-title">Eat Safely in Korea,<br /><em>Gluten-Free.</em></h1>
        <p className="hero-intro">From sizzling barbecue to corner-store snacks, know what to order, what to ask, and what to skip.</p>
        <div className="actions">
          <a className="button primary" href="#card"><Icon name="card" /> Open Korean Allergy Card</a>
          <a className="button secondary" href="#dishes"><Icon name="down" /> Browse Safe Dishes</a>
        </div>
      </div>
      <figure className="hero-visual">
        <img src="/hero.svg" width="550" height="352" alt="Illustration of a bowl of bibimbap with colorful toppings and chopsticks" />
        <figcaption><span><b>01</b> / AT THE TABLE</span><span lang="ko">한국에서 글루텐 프리</span></figcaption>
      </figure>
    </section>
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

function SectionHeading({ number, label, title, children }: { number: string; label: string; title: string; children: ReactNode }) {
  return <div className="section-heading">
    <p className="eyebrow"><span className="section-number">{number}</span> {label}</p>
    <h2>{title}</h2>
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
    timeout.current = setTimeout(() => setResult('idle'), 3000);
  }

  return <button type="button" className={className} onClick={copy} aria-label={description}>
    <Icon name={result === 'copied' ? 'check' : 'copy'} />
    <span aria-live="polite">{result === 'copied' ? 'Copied!' : result === 'failed' ? 'Could not copy' : label}</span>
  </button>;
}

function DiningCard({ mode }: { mode: CardMode }) {
  const content = cardModes[mode];
  return <article className="dining-card">
    <div className="card-kicker"><Icon name="card" /> DINING CARD <span>{content.label}</span></div>
    <h3 lang="ko">{cardTitle}</h3>
    <p className="card-english">I can’t eat gluten.</p>
    <p lang="ko" className="card-korean">{content.korean}</p>
    <p className="card-translation">{content.english}</p>
    <p lang="ko" className="card-korean">{content.prep}</p>
    <p className="card-translation">{content.prepEnglish}</p>
    <div className="card-ingredients">
      <IngredientList title="피해야 할 재료" subtitle="Please avoid" items={ingredients} className="avoid-list" />
      <IngredientList title="대신 먹을 수 있는 음식" subtitle="Instead, I can eat" items={alternatives} className="alternative-list" />
    </div>
    <p className="card-thanks" lang="ko">{cardClosing}</p>
    <p className="card-translation">Please tell me if you are unsure. Thank you for helping!</p>
  </article>;
}

function IngredientList({ title, subtitle, items, className }: { title: string; subtitle: string; items: ReadonlyArray<readonly [string, string]>; className: string }) {
  return <div className={className}>
    <h4><span lang="ko">{title}</span><small>{subtitle}</small></h4>
    <ul>{items.map(([kr, en]) => <li key={kr}><b lang="ko">{kr}</b> <span>{en}</span></li>)}</ul>
  </div>;
}

function CardSection() {
  const [mode, setMode] = useState<CardMode>('strict');
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();

  return <section id="card" className="section card-section">
    <div className="wrap sections-split">
      <div>
        <SectionHeading number="01" label="SHOW THIS AT THE TABLE" title="The Korean Dining Card">
          Show the Korean text to restaurant staff to explain what you can’t eat and how they can help.
        </SectionHeading>
        <fieldset className="mode-switch"><legend>Choose your dietary needs</legend>
          {(Object.keys(cardModes) as CardMode[]).map((key) => <label key={key}>
            <input type="radio" name="card-mode" checked={key === mode} onChange={() => setMode(key)} />
            <span><b>{cardModes[key].label}</b><small>{cardModes[key].detail}</small></span>
          </label>)}
        </fieldset>
        <div className="card-actions actions">
          <button className="button primary" type="button" onClick={() => dialog.current?.showModal()}><Icon name="expand" /> Full-Screen Server Mode</button>
          <button className="button secondary" type="button" onClick={() => window.print()}><Icon name="print" /> Print / Save PDF</button>
          <CopyButton value={koreanCardText(mode)} label="Copy Korean Text" />
        </div>
        <p className="quiet-note"><Icon name="notice" /> Not a wheat-allergy card. If the kitchen can’t confirm ingredients or preparation, choose another option.</p>
      </div>
      <div className="print-card"><DiningCard mode={mode} /></div>
    </div>
    <dialog className="server-mode" ref={dialog} aria-labelledby={dialogTitle}>
      <div className="server-toolbar"><b id={dialogTitle}>Full-Screen Server Mode</b><button autoFocus type="button" className="button secondary" onClick={() => dialog.current?.close()}><Icon name="close" /> Close</button></div>
      <div className="server-content"><DiningCard mode={mode} /></div>
    </dialog>
  </section>;
}

function Pills<T extends string>({ label, allLabel = 'All', options, selected, onChange }: { label: string; allLabel?: string; options: readonly T[]; selected: T | 'All'; onChange: (value: T | 'All') => void }) {
  return <div className="pills" role="group" aria-label={label}>
    <button type="button" aria-pressed={selected === 'All'} onClick={() => onChange('All')}>{allLabel}</button>
    {options.map((option) => <button type="button" aria-pressed={selected === option} onClick={() => onChange(option)} key={option}>{option}</button>)}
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
    <div className="card-meta"><span className={'badge ' + color}>{dish.status}</span><span>{dish.category}</span></div>
    <h3>{dish.name}</h3>
    <p className="local-name"><span lang="ko">{dish.korean}</span> <span>· {dish.romanized}</span></p>
    <p>{dish.note}</p>
    {dish.tip && <p className="ordering-tip"><b>ASK IN KOREAN</b><span lang="ko">{dish.tip}</span></p>}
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

  return <section id="dishes" className="section"><div className="wrap">
    <SectionHeading number="02" label="ORDER WITH CONFIDENCE" title="Korean Dishes & Sauces">
      Search in English, Korean or romanization. “Safe” means a plain preparation to confirm, not a guarantee; recipes and shared equipment vary.
    </SectionHeading>
    <div className="filter-bar">
      <label className="search-input"><Icon name="search" /><input type="search" aria-label="Search dishes" placeholder="Search dishes, e.g. kimchi or 삼겹살" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(dishPage); }} /></label>
      <SelectFilter label="Category" options={categories} selected={category} onChange={(value) => { setCategory(value); setLimit(dishPage); }} />
    </div>
    <Pills label="Dish safety" options={statuses} selected={status} onChange={(value) => { setStatus(value); setLimit(dishPage); }} />
    <p className="result-count" aria-live="polite">Showing {shown.length} of {results.length} {results.length === 1 ? 'dish' : 'dishes'}</p>
    {shown.length ? <div className="grid three">{shown.map((dish) => <DishCard dish={dish} key={dish.name} />)}</div>
      : <p className="empty">No dishes match. Try a different search or clear your filters.</p>}
    {shown.length < results.length && <button type="button" className="button secondary more" onClick={() => setLimit(limit + dishPage)}><Icon name="down" /> Show more dishes</button>}
  </div></section>;
}

function Places() {
  const [area, setArea] = useState<typeof areas[number] | 'All'>('All');
  const [safety, setSafety] = useState<typeof safetyLevels[number] | 'All'>('All');
  const results = filterPlaces(area, safety);

  return <section id="places" className="section tinted"><div className="wrap">
    <SectionHeading number="03" label="SAVE TO YOUR MAP" title="Restaurants & Cafes">
      A shortlist of reported dedicated kitchens and places with gluten-free options. Menus and kitchen practices change; always show the <a href="#card">Korean dining card</a> and check before ordering.
    </SectionHeading>
    <div className="filter-bar places-filter">
      <SelectFilter label="Area" options={areas} selected={area} onChange={setArea} />
      <Pills label="Restaurant safety" options={safetyLevels} selected={safety} onChange={setSafety} />
    </div>
    <p className="result-count" aria-live="polite">{results.length} {results.length === 1 ? 'place' : 'places'}</p>
    {results.length ? <div className="grid three">{results.map((place) => <article className="guide-card place-card" key={place.name}>
      <div className="card-meta"><span className={'badge ' + (place.safety === 'Dedicated GF' ? 'safe' : 'caution')}>{place.safety}</span></div>
      <h3>{place.name}</h3>
      <p className="local-name location"><Icon name="pin" />{place.neighborhood}</p>
      <p><b>What to order:</b> {place.order}.</p><p>{place.note}</p>
      <div className="place-actions"><CopyButton value={place.mapTerm} label="Copy Naver Map Search" className="button secondary compact" /><a href={place.source} className="text-link">Source</a></div>
    </article>)}</div> : <p className="empty">No places match this area and safety filter. Select another area or safety level.</p>}
  </div></section>;
}

function Grocery() {
  return <section id="grocery" className="section"><div className="wrap">
    <SectionHeading number="04" label="SHOP THE SHELVES" title="Convenience & Grocery">
      Start with simple ingredients. Stock and recipes can vary by shop, so check the exact package every time.
    </SectionHeading>
    <aside className="label-guide">
      <div><p className="eyebrow"><Icon name="bag" /> LABEL LESSON</p><h3>How to Read a Korean Label</h3><p>Find <b lang="ko">원재료명</b> (ingredients). Check it for <b lang="ko">보리</b> (barley) and <b lang="ko">호밀</b> (rye), even if neither appears in the allergen box. Watch for <b lang="ko">맥아</b> (malt) too.</p></div>
      <div className="sample-label"><small>EXAMPLE · ALLERGEN BOX</small><b lang="ko">알레르기 유발물질: <mark>밀 함유</mark></b><span>Allergens: <strong>contains wheat</strong></span></div>
    </aside>
    <div className="grid four">{groceries.map((item) => <article className="guide-card grocery-card" key={item.name}>
      <span className="store-label">{item.stores}</span><h3>{item.name}</h3><p lang="ko" className="local-name">{item.korean}</p><p>{item.note}</p>
    </article>)}</div>
  </div></section>;
}

function Tips() {
  return <section id="tips" className="section tinted"><div className="wrap">
    <SectionHeading number="05" label="KEEP THESE HANDY" title="Phrases & Travel Tips">
      Tap to copy the Korean for a menu question or a restaurant message.
    </SectionHeading>
    <div className="grid two">{phrases.map(({ korean, romanized, english }) => <article className="phrase" key={korean}>
      <div><h3 lang="ko">{korean}</h3><p className="romanized">{romanized}</p><p>{english}</p></div>
      <CopyButton value={korean} description={'Copy: ' + english} className="phrase-copy" />
    </article>)}</div>
    <div className="grid three travel-tips">{travelTips.map((tip) => <article className="guide-card" key={tip.name}>
      <h3>{'href' in tip ? <a className="text-link" href={tip.href}>{tip.name}</a> : tip.name}</h3><p>{tip.note}</p>
    </article>)}</div>
  </div></section>;
}

function App() {
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <div id="top" />
    <Header />
    <main id="main-content">
      <Hero />
      <CardSection />
      <Dishes />
      <Places />
      <Grocery />
      <Tips />
    </main>
    <footer className="site-footer"><div className="wrap footer-inner">
      <Brand />
      <p>For travelers in South Korea. Confirm ingredients and prep every time.</p>
      <a className="text-link" href="https://app.devin.ai/sessions/1802f42ef158427e9de781ea3e84b969">Request changes</a>
    </div></footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
