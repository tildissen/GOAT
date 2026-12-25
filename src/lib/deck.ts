import type { CardRow, Category, CustomCard, DeckCard, GameState, Occasion } from './types';

export const PARTS = 4;
export const CARDS_PER_PART = 10;

const PART_CATEGORY: Category[] = ['casual', 'party', 'cheeky', 'dirty'];
const LEVEL: Record<Category, number> = { casual: 1, party: 2, cheeky: 3, dirty: 4, framtid: 1 };
const TRIVIA_DIFFICULTY: number[][] = [[1], [1, 2], [2, 3], [3]];

export type Rng = () => number;

export function shuffle<T>(items: T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function levelOf(card: CardRow): number {
  return card.category ? LEVEL[card.category] : 1;
}

function toDeckCard(card: CardRow, rng: Rng): DeckCard {
  const base: DeckCard = {
    id: String(card.id),
    kind: card.kind,
    text: card.text,
    players: card.players ?? 1,
    level: levelOf(card),
  };
  if (card.title) base.title = card.title;
  if (card.positive) base.positive = true;
  if (card.kind === 'trivia' && card.answer) {
    const options = shuffle([card.answer, ...(card.wrong_answers ?? [])], rng);
    base.options = options;
    base.answerIndex = options.indexOf(card.answer);
  }
  return base;
}

function customToDeckCard(custom: CustomCard): DeckCard {
  const card: DeckCard = {
    id: custom.id,
    kind: custom.kind,
    text: custom.text,
    players: custom.kind === 'direkt' ? 1 : (custom.players ?? 0),
    level: 1,
    custom: true,
  };
  if (custom.title) card.title = custom.title;
  if (custom.targetId) card.targetId = custom.targetId;
  if (custom.positive) card.positive = true;
  return card;
}

/** Frågor och utmaningar (egna plus påfyllda) per del i "Bygg eget spel". Plus minigame, trivia och bildkort = 10. */
export const OWN_CARDS_PER_PART = 7;

/**
 * "Bygg eget spel": spelarnas egna kort är stommen. Har de skrivit för få fylls
 * varje del upp till 7 frågor och utmaningar med förvalda kort för tillfället
 * (AW och Familjespel har egna kort, Fest använder de vanliga och blir vildare
 * per del). Sedan ett minigame (spelarnas egna först), ett triviakort (i de sista
 * delarna ett kaoskort) och en "Vems är bilden?" – så länge delen har färre än 10 kort. Alltid 4 delar,
 * som i vanliga spel. Har väldigt många skrivit blir delarna
 * längre, eftersom alla egna kort alltid kommer med.
 */
export function buildCustomDeck(cards: CardRow[], customs: CustomCard[], rng: Rng, occasion: Occasion = 'fest') {
  const classic = cards.filter((c) => !c.occasion);
  const preset = occasion === 'fest' ? classic : cards.filter((c) => c.occasion === occasion);
  const of = (pool: CardRow[], kind: CardRow['kind']) => pool.filter((c) => c.kind === kind);

  const own = shuffle(
    customs.filter((c) => c.kind !== 'minigame'),
    rng,
  );
  const ownMinigames = shuffle(
    customs.filter((c) => c.kind === 'minigame'),
    rng,
  ).map(customToDeckCard);
  // Alltid 4 delar, som i vanliga spel (B84).
  const parts = PARTS;

  const used = new Set<string>();
  const takeOne = (pool: CardRow[]): CardRow | undefined => {
    const card = shuffle(
      pool.filter((c) => !used.has(String(c.id))),
      rng,
    )[0];
    if (card) used.add(String(card.id));
    return card;
  };

  // AW får alla vanliga minigames också (AW-versionen vinner om namnet finns i båda).
  let minigames = of(preset, 'minigame');
  if (occasion === 'aw') {
    const titles = new Set(minigames.map((c) => c.title));
    minigames = [...minigames, ...of(classic, 'minigame').filter((c) => !titles.has(c.title))];
  }
  const trivia = of(classic, 'trivia');
  const fillKinds: CardRow['kind'][] = ['vem', 'direkt', 'utmaning'];

  const deck: DeckCard[][] = Array.from({ length: parts }, () => []);
  own.forEach((c, i) => deck[i % parts].push(customToDeckCard(c)));
  ownMinigames.forEach((c, i) => deck[i % parts].push(c));

  deck.forEach((part, i) => {
    // Hur långt in i spelet delen ligger, 0–3, styr trivians svårighet och hur vilda Fest-korten blir.
    const tier = i;
    const allowed = (c: CardRow) => levelOf(c) <= tier + 1;
    const extra: (CardRow | undefined)[] = [];

    for (let k = part.filter((c) => c.kind !== 'minigame').length; k < OWN_CARDS_PER_PART; k++) {
      const kind = fillKinds[k % fillKinds.length];
      extra.push(takeOne(of(preset, kind).filter(allowed)) ?? takeOne(of(preset, kind)));
    }
    for (const c of extra) if (c) part.push(toDeckCard(c, rng));
    // Minigame, trivia och bildkort fyller ut delen till 10 kort.
    const fillers: (() => CardRow | undefined)[] = [
      () => (part.some((c) => c.kind === 'minigame') ? undefined : takeOne(minigames)),
      // De sista delarna får ett kaoskort i stället för trivia.
      () =>
        tier >= 2
          ? (takeOne(of(preset, 'kaos').filter(allowed)) ?? takeOne(of(preset, 'kaos')))
          : (takeOne(trivia.filter((c) => TRIVIA_DIFFICULTY[tier].includes(c.difficulty ?? 1))) ?? takeOne(trivia)),
      () => takeOne(of(preset, 'bild').filter(allowed)) ?? takeOne(of(preset, 'bild')),
    ];
    for (const next of fillers) {
      if (part.length >= CARDS_PER_PART) break;
      const c = next();
      if (c) part.push(toDeckCard(c, rng));
    }
    deck[i] = shuffle(part, rng);
  });

  const challengePool = of(preset, 'utmaning')
    .filter((c) => (c.players ?? 1) === 1)
    .map((c) => toDeckCard(c, rng));
  return { deck, challengePool };
}

/**
 * Hur de 10 korten i varje del fördelas – vildare för varje del: del 1 mest frågor
 * och trivia, del 4 mest utmaningar, minigames och kaoskort.
 */
const PART_MIX = [
  { vem: 3, bild: 1, direkt: 2, trivia: 2, utmaning: 1, minigame: 1, kaos: 0 },
  { vem: 3, bild: 1, direkt: 2, trivia: 1, utmaning: 2, minigame: 1, kaos: 0 },
  { vem: 2, bild: 1, direkt: 2, trivia: 0, utmaning: 3, minigame: 1, kaos: 1 },
  { vem: 2, bild: 0, direkt: 1, trivia: 0, utmaning: 3, minigame: 2, kaos: 2 },
];

/** Dirty (B119): del 1–2 tar korten från del 3 (cheeky), del 3–4 korten från del 4 (dirty). */
const DIRTY_CATEGORY: Category[] = ['cheeky', 'cheeky', 'dirty', 'dirty'];

/**
 * Bygger 4 delar à 10 kort enligt PART_MIX.
 * dirty = versionen Dirty: bara kort från del 3–4 (och trivia, minigames och "framtid"), men fortfarande 4 delar.
 */
export function buildDeck(allCards: CardRow[], customs: CustomCard[], rng: Rng, dirty = false) {
  // Korten för AW och Familjespel används bara i "Bygg eget spel".
  const cards = allCards.filter(
    (c) => !c.occasion && (!dirty || !c.category || c.category === 'framtid' || levelOf(c) >= 3),
  );
  const used = new Set<string>();

  const take = (pool: CardRow[], count: number): CardRow[] => {
    const picked = shuffle(
      pool.filter((c) => !used.has(String(c.id))),
      rng,
    ).slice(0, count);
    picked.forEach((c) => used.add(String(c.id)));
    return picked;
  };
  // Tar i första hand ur de tidigare poolerna, fyller på ur nästa om det tar slut.
  const takeFrom = (pools: CardRow[][], count: number): CardRow[] => {
    const result: CardRow[] = [];
    for (const pool of pools) {
      if (result.length >= count) break;
      result.push(...take(pool, count - result.length));
    }
    return result;
  };

  const of = (kind: CardRow['kind']) => cards.filter((c) => c.kind === kind);
  const vem = of('vem');
  const direkt = of('direkt');
  const trivia = of('trivia');
  const utmaning = of('utmaning');
  const minigame = of('minigame');
  const bild = of('bild');
  const kaos = of('kaos');

  const deck: DeckCard[][] = [];
  for (let p = 1; p <= PARTS; p++) {
    const cat = (dirty ? DIRTY_CATEGORY : PART_CATEGORY)[p - 1];
    // Hur vilda korten får vara i den här delen: som delens nummer, eller 3–4 i Dirty.
    const level = dirty ? (p <= 2 ? 3 : 4) : p;
    const ofCat = (pool: CardRow[]) => pool.filter((c) => c.category === cat);
    const framtid = (pool: CardRow[]) => pool.filter((c) => c.category === 'framtid');
    const upTo = (pool: CardRow[]) => pool.filter((c) => levelOf(c) <= level);
    const exact = (pool: CardRow[]) => pool.filter((c) => levelOf(c) === level);

    const mix = PART_MIX[p - 1];
    // De vildaste utmaningarna (X och Y, lag) först i de sista delarna.
    const wild = (pool: CardRow[]) => pool.filter((c) => (c.players ?? 1) >= 2);
    const part: CardRow[] = [
      ...takeFrom([ofCat(vem)], mix.vem - 1),
      ...takeFrom([framtid(vem), ofCat(vem), upTo(vem)], 1),
      ...takeFrom([exact(bild), upTo(bild)], mix.bild),
      ...takeFrom([ofCat(direkt)], mix.direkt - 1),
      ...takeFrom([framtid(direkt), ofCat(direkt), upTo(direkt)], 1),
      ...takeFrom([trivia.filter((c) => TRIVIA_DIFFICULTY[p - 1].includes(c.difficulty ?? 1)), trivia], mix.trivia),
      ...takeFrom([exact(utmaning)], p > 1 ? 1 : 0),
      ...takeFrom(p >= 3 ? [wild(upTo(utmaning)), upTo(utmaning)] : [upTo(utmaning)], mix.utmaning - (p > 1 ? 1 : 0)),
      ...takeFrom([minigame], mix.minigame),
      ...takeFrom([upTo(kaos), kaos], mix.kaos),
    ];
    // Om någon kategori tog slut fylls delen på med vad som finns kvar.
    if (part.length < CARDS_PER_PART) {
      part.push(...takeFrom([upTo(vem), upTo(utmaning), trivia], CARDS_PER_PART - part.length));
    }
    deck.push(shuffle(part.map((c) => toDeckCard(c, rng)), rng));
  }

  // Spelarnas egna kort ersätter vanliga kort av samma typ, utspritt över delarna.
  shuffle(customs, rng).forEach((custom, i) => {
    const partIndex = i % PARTS;
    const slots = deck[partIndex]
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => c.kind === custom.kind && !c.custom);
    if (slots.length === 0) return;
    const { idx } = slots[Math.floor(rng() * slots.length)];
    deck[partIndex][idx] = customToDeckCard(custom);
  });

  const challengePool = utmaning.filter((c) => (c.players ?? 1) === 1).map((c) => toDeckCard(c, rng));
  return { deck, challengePool };
}

/** Förvalda kort i en kortlek (inte egna kort och inte regelkoll-kort). */
export function presetIds(deck: DeckCard[][]): string[] {
  return deck.flat().filter((c) => !c.custom && c.kind !== 'regelkoll').map((c) => c.id);
}

/**
 * Bygger en ny kortlek. Vid Börja om! undviks kort som redan har varit med i spelet (B108).
 * Har en sorts kort tagit slut (färre oanvända kvar än förra omgången behövde) får de komma igen.
 */
export function freshDeck(
  state: Pick<GameState, 'mode' | 'occasion' | 'customCards' | 'playedIds' | 'deck' | 'version'>,
  cards: CardRow[],
  restart: boolean,
  rng: Rng,
): { deck: ReturnType<typeof buildDeck>; playedBase?: string[] } {
  const build = (pool: CardRow[]) =>
    state.mode === 'custom'
      ? buildCustomDeck(pool, state.customCards, rng, state.occasion)
      : buildDeck(pool, state.customCards, rng, state.version === 'dirty');
  if (!restart || !state.playedIds?.length) return { deck: build(cards), playedBase: restart ? [] : undefined };
  const played = new Set(state.playedIds);
  const lastRound = new Set(presetIds(state.deck));
  const group = (c: CardRow) => `${c.kind}:${c.occasion ?? ''}`;
  const used = new Map<string, number>();
  const fresh = new Map<string, number>();
  for (const c of cards) {
    const g = group(c);
    if (lastRound.has(String(c.id))) used.set(g, (used.get(g) ?? 0) + 1);
    if (!played.has(String(c.id))) fresh.set(g, (fresh.get(g) ?? 0) + 1);
  }
  // Sorter där det inte finns nog med oanvända kort börjar om från början.
  const exhausted = new Set([...used].filter(([g, n]) => (fresh.get(g) ?? 0) < n).map(([g]) => g));
  const pool = cards.filter((c) => exhausted.has(group(c)) || !played.has(String(c.id)));
  const playedBase = state.playedIds.filter((id) => {
    const c = cards.find((x) => String(x.id) === id);
    return c ? !exhausted.has(group(c)) : false;
  });
  return { deck: build(pool), playedBase };
}

