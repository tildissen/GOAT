import { CARDS_PER_PART, PARTS, presetIds, shuffle, type Rng } from './deck';
import type { Action, Current, CustomCard, CustomKind, DeckCard, GameMode, GameState, GameVersion, Occasion, Scoring, Player, PublicState } from './types';

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 15;
/** Når man så här många sparade klunkar (eller fler) pausas spelet tills man druckit. Gäller del 1. */
export const MAX_SAVED = 5;
/** Taket för sparade klunkar sjunker för varje del: 5, 4, 3, 2. */
const SAVED_CAP = [5, 4, 3, 2];
/** Klunkar per kort i del 1–4. Utmaningar och minigames: siffran på kortet plus (värdet − 1). */
const SIPS_PER_PART = [1, 2, 4, 6];
/** AW med kollegor stegrar lugnare (B90): 1, 2, 3, 3 per kort, och kortens siffror ökar som mest med 2. */
const AW_SIPS_PER_PART = [1, 2, 3, 3];
/** AW: aldrig mer än så här många klunkar på ett kort, inte heller på spelarnas egna kort (B93). */
export const AW_MAX_SIPS = 4;

const partIndex = (part: number) => Math.min(Math.max(part, 1), SIPS_PER_PART.length) - 1;
export const savedCap = (part: number) => SAVED_CAP[partIndex(part)];
export const sipsForPart = (part: number, occasion?: Occasion) =>
  (occasion === 'aw' ? AW_SIPS_PER_PART : SIPS_PER_PART)[partIndex(part)];
export const MAX_NAME_LENGTH = 20;
/** I "Bygg eget spel" måste alla skriva minst så här många kort, av vilken typ som helst (minigames räknas också). */
export const MIN_OWN_CARDS = 3;
export const MAX_OWN_CARDS = 10;

export class GameError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export interface Ctx {
  /** Spelare som har varit uppkopplade nyligen. */
  active: Set<string>;
  rng: Rng;
  now: number;
  /** Ny kortlek – skickas med vid start och omstart. */
  deck?: { deck: DeckCard[][]; challengePool: DeckCard[] };
  /** Kort som redan har spelats och fortfarande ska undvikas (räknat av servern vid omstart, B108). */
  playedBase?: string[];
}


export function newPlayer(id: string, name: string, now: number): Player {
  return {
    id,
    name,
    selfie: null,
    joinedAt: now,
    ready: false,
    saved: 0,
    drank: 0,
    points: 0,
    votesReceived: 0,
    challenges: 0,
    turns: 0,
  };
}

export function newGameState(host: Player, mode: GameMode = 'classic', occasion?: Occasion, scoring?: Scoring, version?: GameVersion): GameState {
  return {
    mode,
    ...(mode === 'custom' ? { occasion: occasion ?? 'fest', scoring: occasion === 'familj' ? 'poang' : (scoring ?? 'klunkar') } : {}),
    ...(mode === 'classic' && version === 'dirty' ? { version: 'dirty' as const } : {}),
    status: 'lobby',
    hostId: host.id,
    players: [host],
    part: 1,
    cardIndex: 0,
    deck: [],
    challengePool: [],
    current: null,
    overlays: {},
    customCards: [],
    lastTurnId: null,
    seq: 0,
  };
}

/** Antal kort spelaren skrivit som räknas mot kravet i "Bygg eget spel". */
export function ownCardCount(state: GameState | PublicState, playerId: string): number {
  return state.customCards.filter((c) => c.by === playerId).length;
}

export function cleanName(raw: string): string {
  const name = raw.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LENGTH);
  if (!name) throw new GameError('Skriv ditt namn');
  return name;
}

/** Lägger till en spelare, eller hittar den som redan heter så (för att kunna joina igen). */
/**
 * Lägger till en spelare. Finns namnet redan och den spelaren är borta får man tillbaka sin
 * plats (för den som tappat uppkopplingen). Är spelaren med just nu är namnet upptaget.
 */
export function addPlayer(state: GameState, rawName: string, id: string, now: number, active: Set<string> = new Set()) {
  const name = cleanName(rawName);
  if (state.status === 'ended') throw new GameError('Spelet är redan slut', 410);
  const existing = state.players.find((p) => p.name.toLowerCase() === name.toLowerCase());
  if (existing && active.has(existing.id)) {
    throw new GameError(
      `${existing.name} är redan med i spelet. Lägg till en bokstav, t.ex. "${existing.name} B". Är det du som tappat uppkopplingen? Vänta en halv minut och försök igen.`,
      409,
    );
  }
  if (existing) return { state, player: existing, rejoined: true };
  if (state.players.length >= MAX_PLAYERS) throw new GameError(`Spelet är fullt (max ${MAX_PLAYERS} spelare)`);
  const s = structuredClone(state);
  const player = newPlayer(id, name, now);
  s.players.push(player);
  return { state: s, player, rejoined: false };
}

/** Byter siffror före "klunk" så att det blir fler klunkar för varje del. */
export function scaleSips(text: string, part: number, occasion?: Occasion): string {
  return text.replace(/(\d+)(\s+(?:extra\s+)?)(klunk(?:ar)?|minuspoäng)/g, (_, n: string, space: string, unit: string) => {
    const scaled = Number(n) + sipsForPart(part, occasion) - 1;
    const sips = occasion === 'aw' ? Math.min(scaled, AW_MAX_SIPS) : scaled;
    if (unit === 'minuspoäng') return `${sips}${space}minuspoäng`;
    return `${sips}${space}${sips === 1 ? 'klunk' : 'klunkar'}`;
  });
}

/** Familjespel: alkoholfritt och för alla åldrar. */
export function isFamily(state: Pick<GameState, 'mode' | 'occasion'>): boolean {
  return state.mode === 'custom' && state.occasion === 'familj';
}

/**
 * Spelar man med poäng i stället för klunkar? Alltid i Familjespel, och i AW/Fest om värden valt poäng.
 * Då blir klunkar minuspoäng, det går inte att spara och den med minst poäng vinner.
 */
export function usesPoints(state: Pick<GameState, 'mode' | 'occasion' | 'scoring'>): boolean {
  return isFamily(state) || (state.mode === 'custom' && state.scoring === 'poang');
}

/** Skriver om dryckesord till minuspoäng, för kort som spelarna skrivit i ett familjespel. */
export function familyText(text: string, alcoholFree = true): string {
  const t = text
    .replace(/\b(dricker|tar)\s+(\d+)\s+(?:extra\s+)?klunk(?:ar)?/gi, 'får $2 minuspoäng')
    .replace(/\bdrick\s+(\d+)\s+(?:extra\s+)?klunk(?:ar)?/gi, 'ta $1 minuspoäng')
    .replace(/(\d+)\s+(?:extra\s+)?klunk(?:ar)?/gi, '$1 minuspoäng');
  // I AW/Fest med poäng dricker man fortfarande – "Den som dricker med höger" ska stå kvar (B97).
  return alcoholFree ? t.replace(/\bdricker\b/gi, 'får minuspoäng') : t;
}

/**
 * Pluspoäng (B102): klunkar och minuspoäng i korttexterna blir poäng man förlorar.
 * "Den som tvekar tar 2 klunkar" → "Den som tvekar förlorar 2 poäng".
 * alcoholFree (Familjespel): även "dricker" utan siffra skrivs om.
 */
export function pointsText(text: string, alcoholFree = true): string {
  return familyText(text, alcoholFree)
    .replace(/\bdelar ut (\d+) minuspoäng/gi, 'väljer någon som förlorar $1 poäng')
    .replace(/\bfår (\d+) minuspoäng/gi, 'förlorar $1 poäng')
    .replace(/\b(?:får|tar|dricker) (du|hen|ni|alla|de|man) (\d+) minuspoäng/gi, 'förlorar $1 $2 poäng')
    .replace(/\bdricka (\d+) minuspoäng/gi, 'förlora $1 poäng')
    .replace(/\bdela ut (\d+) minuspoäng/gi, 'ta $1 poäng från andra')
    .replace(/= (\d+) minuspoäng var/gi, '= båda förlorar $1 poäng')
    .replace(/\bta (\d+) minuspoäng/gi, 'förlora $1 poäng')
    .replace(/\btar (\d+) minuspoäng/gi, 'förlorar $1 poäng')
    .replace(/hur många minuspoäng man får/gi, 'hur många poäng man förlorar')
    .replace(/\bta minuspoängen/gi, 'förlora poängen')
    .replace(/\bfår minuspoäng/gi, 'förlorar poäng')
    .replace(/minuspoäng/gi, 'poäng');
}

/** Ger (eller tar) pluspoäng. */
function addPoints(p: Player, n: number) {
  p.points = (p.points ?? 0) + n;
}

const pts = (n: number) => `${n} poäng`;

const MAX_EVENTS = 8;

const nameOfId = (s: GameState, id: string) => s.players.find((p) => p.id === id)?.name ?? '?';

/** Sparar vad någon valde så att alla andra kan se det. */
function logEvent(s: GameState, actorId: string, text: string, kind?: 'error' | 'punish') {
  const events = s.events ?? [];
  const id = (events[events.length - 1]?.id ?? 0) + 1;
  s.events = [...events, { id, actorId, text, ...(kind ? { kind } : {}) }].slice(-MAX_EVENTS);
}

function sipsWord(n: number, family: boolean): string {
  return family ? `${n} minuspoäng` : `${n} ${n === 1 ? 'klunk' : 'klunkar'}`;
}

export function isSoloCard(card: DeckCard): boolean {
  return card.kind === 'direkt' || card.kind === 'trivia' || (card.kind === 'utmaning' && card.players === 1);
}

/**
 * Kort där ingen väljer något, men där texten säger att någon dricker eller får minuspoäng
 * ("Den som har lägst batteri får 2 minuspoäng", minigames, kaoskort). Där trycker man på den eller de
 * som fick klunkarna/poängen – annars räknas de aldrig. Vem som helst kan trycka, alla ser vem som gav vem.
 */
/** Minigames och kaoskort har en spelledare: den som drog kortet (B94). */
export function isLeaderCard(card: DeckCard): boolean {
  return card.kind === 'minigame' || card.kind === 'kaos';
}

/** Utmaning för alla eller lagkort: ingen spelledare – värden markerar vem som får straff (B116). */
export function isGroupChallenge(card: DeckCard): boolean {
  return card.kind === 'utmaning' && (card.players === 0 || card.players === 3);
}

/** Vem som delar ut på kortet: spelledaren på minigames och kaoskort, värden på utmaningar för alla. */
export function giverOf(s: Pick<GameState, 'hostId'>, cur: Pick<Current, 'card' | 'turnId'>): string {
  return isGroupChallenge(cur.card) ? s.hostId : cur.turnId;
}

/** Regel som gäller flera kort ("resten av delen", "de kommande 5 korten") – räknas i regelkollen i stället för direkt. */
export function isLastingRule(card: DeckCard, text: string): boolean {
  return (isLeaderCard(card) || isGroupChallenge(card)) && (/resten av (?:den här )?delen|de kommande \d+ korten|tills regelkollen/i.test(text));
}

/** Regler gäller tills en regelkoll dyker upp, en slumpad stund senare – ingen vet när (B106). */
function untilCheck(text: string): string {
  return text
    .replace(/resten av (?:den här )?delen/gi, 'tills regelkollen dyker upp')
    .replace(/(?:under )?de kommande \d+ korten/gi, 'tills regelkollen dyker upp');
}

/** Lägger in ett regelkoll-kort 2–6 kort senare, även in i nästa del. */
function scheduleCheck(s: GameState, ruleId: string, ctx: Ctx) {
  const check: DeckCard = { id: ruleId, kind: 'regelkoll', text: '', players: 0, level: 1 };
  let part = s.part - 1;
  let pos = s.cardIndex + 2 + Math.floor(ctx.rng() * 5);
  while (pos > s.deck[part].length && part < s.deck.length - 1) {
    pos -= s.deck[part].length + 1;
    part += 1;
    pos = Math.max(0, pos);
  }
  pos = Math.min(pos, s.deck[part].length);
  s.deck[part].splice(pos, 0, check);
}

/** Bara spelledaren (den som drog kortet) och värden delar ut – värdens roll tas över av vem som helst om värden är borta (B95). */
export function canGive(s: GameState | PublicState, byId: string, playerId: string, ctx: Pick<Ctx, 'active'>): boolean {
  return playerId === byId || playerId === s.hostId || !ctx.active.has(s.hostId);
}

/** Kort där man delar ut klunkar/poäng direkt: gruppkort, minigames och kaoskort som inte är regler som gäller en stund. */
export function isTakeCard(cur: Current): boolean {
  return cur.phase === 'play' && (isLeaderCard(cur.card) || isGroupChallenge(cur.card)) && !isLastingRule(cur.card, cur.text);
}

export function canTake(s: GameState | PublicState, cur: Current, playerId: string, ctx: Pick<Ctx, 'active'>): boolean {
  return isTakeCard(cur) && canGive(s, giverOf(s, cur), playerId, ctx);
}

export function pausedPlayers(state: GameState | PublicState): Player[] {
  return state.players.filter((p) => p.saved >= savedCap(state.part));
}

function pick<T>(items: T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)];
}

function readyPlayers(s: GameState, ctx: Ctx): Player[] {
  const ready = s.players.filter((p) => p.ready);
  const active = ready.filter((p) => ctx.active.has(p.id));
  return active.length > 0 ? active : ready;
}

function isLeader(s: GameState, playerId: string, ctx: Ctx): boolean {
  return playerId === s.hostId || !ctx.active.has(s.hostId);
}

/**
 * Kort till en person: personen själv (eller värden, eller vem som helst om personen är borta).
 * Gruppkort – röstningar, gruppen, X och Y, lag och minigames: bara värden (vem som helst om värden är borta).
 */
export function canPressNext(s: GameState | PublicState, cur: Current, playerId: string, ctx: Pick<Ctx, 'active'>): boolean {
  const leader = playerId === s.hostId || !ctx.active.has(s.hostId);
  // Spelledaren (den som drog minigamet, kaoskortet eller gruppkortet) kan också gå vidare.
  if ((isLeaderCard(cur.card) || cur.card.kind === 'regelkoll') && cur.phase === 'play') return leader || playerId === cur.turnId;
  if (!isSoloCard(cur.card)) return leader;
  return leader || playerId === cur.turnId || !ctx.active.has(cur.turnId);
}

function assertNotPaused(s: GameState, ctx: Ctx) {
  const blocking = pausedPlayers(s).filter((p) => ctx.active.has(p.id));
  if (blocking.length > 0) {
    throw new GameError(`${blocking.map((p) => p.name).join(' och ')} måste dricka sina sparade klunkar först!`, 409);
  }
}

/** Slumpar nästa spelare, men så att alla får ungefär lika många kort. */
function pickTurn(s: GameState, ctx: Ctx): Player {
  let candidates = readyPlayers(s, ctx);
  if (candidates.length > 1) candidates = candidates.filter((p) => p.id !== s.lastTurnId);
  const fewest = Math.min(...candidates.map((p) => p.turns));
  return pick(
    candidates.filter((p) => p.turns === fewest),
    ctx.rng,
  );
}

function deal(s: GameState, ctx: Ctx) {
  const card = s.deck[s.part - 1][s.cardIndex];
  if (card.kind === 'regelkoll') {
    const rule = (s.rules ?? []).find((r) => r.id === card.id);
    // Regeln finns inte längre (t.ex. efter Börja om) – hoppa över kortet.
    if (!rule) return advance(s, ctx);
    s.seq += 1;
    s.current = {
      seq: s.seq,
      card: { ...card, ...(rule.title ? { title: rule.title } : {}) },
      text: rule.text,
      turnId: rule.byId,
      targetIds: [rule.byId],
      sips: rule.sips,
      phase: 'play',
      votes: {},
      losers: [],
      choices: {},
      photoUrl: null,
      triviaPick: null,
    };
    return;
  }
  // Eget kort till en viss spelare går till den personen, om hen är med och uppkopplad.
  const target = card.targetId ? s.players.find((p) => p.id === card.targetId && p.ready && ctx.active.has(p.id)) : undefined;
  const turn = target ?? pickTurn(s, ctx);
  const others = shuffle(
    readyPlayers(s, ctx).filter((p) => p.id !== turn.id),
    ctx.rng,
  );
  const nameOf = (id: string) => s.players.find((p) => p.id === id)?.name ?? '?';

  let targetIds = [turn.id];
  let teams: [string[], string[]] | undefined;
  if (card.players === 2 && others.length > 0) targetIds = [turn.id, others[0].id];
  if (card.players === 3) {
    const everyone = shuffle([turn, ...others], ctx.rng).map((p) => p.id);
    const half = Math.ceil(everyone.length / 2);
    teams = [everyone.slice(0, half), everyone.slice(half)];
    targetIds = everyone;
  }

  const hasNumbers = card.kind === 'utmaning' || card.kind === 'minigame' || card.kind === 'kaos';
  let text = hasNumbers ? scaleSips(card.text, s.part, s.occasion) : card.text;
  text = text.replace(/\bX\b/g, nameOf(targetIds[0])).replace(/\bY\b/g, nameOf(targetIds[1] ?? targetIds[0]));
  if (teams) {
    text = text
      .replace(/LAG1/g, teams[0].map(nameOf).join(', '))
      .replace(/LAG2/g, teams[1].map(nameOf).join(', '));
  }

  // På utmaningar och minigames gäller antalet klunkar som står på kortet.
  // Med poäng blir klunkar minuspoäng. I AW/Fest bara på kort med siffror, så att t.ex. "Vem dricker mest?" står kvar.
  if (isFamily(s) || (usesPoints(s) && hasNumbers)) text = pointsText(text, isFamily(s));
  const sipsOnCard =
    hasNumbers ? text.match(/(\d+)\s+(?:extra\s+)?(?:klunk|minuspoäng|poäng)/) : null;

  s.seq += 1;
  s.current = {
    seq: s.seq,
    card,
    text,
    turnId: turn.id,
    targetIds,
    teams,
    sips: sipsOnCard ? Number(sipsOnCard[1]) : sipsForPart(s.part, s.occasion),
    phase: card.kind === 'vem' ? 'voting' : card.kind === 'bild' ? 'upload' : 'play',
    votes: {},
    losers: [],
    choices: {},
    photoUrl: null,
    triviaPick: null,
  };
  if (isLastingRule(card, text)) {
    s.current.text = untilCheck(text);
    const id = `r${s.seq}`;
    s.rules = [
      ...(s.rules ?? []),
      {
        id,
        ...(card.title ? { title: card.title } : {}),
        text: s.current.text,
        byId: isGroupChallenge(card) ? s.hostId : turn.id,
        sips: s.current.sips,
        part: s.part,
        untilCard: null,
        taken: {},
      },
    ];
    scheduleCheck(s, id, ctx);
  }
  turn.turns += 1;
  s.lastTurnId = turn.id;
}

/**
 * Den som måste dricka (förlorare i en röstning, fel svar på trivia) men inte valt något när kortet
 * går vidare får klunkarna/minuspoängen ändå – annars kunde man slippa genom att låta bli att trycka.
 */
function autoDrink(s: GameState, c: Current) {
  // Med pluspoäng delas poängen ut direkt när rösterna räknas – inget att dricka.
  if (usesPoints(s)) return;
  const must = c.phase === 'result' ? c.losers : c.card.kind === 'trivia' && c.triviaPick != null && c.triviaPick !== c.card.answerIndex ? [c.turnId] : [];
  for (const id of must) {
    const p = s.players.find((pl) => pl.id === id);
    if (!p || c.choices[id]) continue;
    c.choices[id] = 'drink';
    p.drank += c.sips;
    logEvent(s, id, usesPoints(s) ? `fick ${sipsWord(c.sips, true)}` : `drack ${sipsWord(c.sips, false)}`);
  }
}

/**
 * Klunkar som värden eller spelledaren delar ut (B117): personen får välja – dricka, spara eller dra ett
 * utmaningskort – som på alla andra kort. Fram till dess ligger de som "pending" på kortet.
 */
function giveSips(s: GameState, target: Player, n: number) {
  const c = s.current;
  if (c && s.status === 'playing') (c.pending ??= {})[target.id] = (c.pending[target.id] ?? 0) + n;
  else target.drank += n;
}

/** Värden ångrar: ta bort det som inte valts än, annars det som personen valde. */
function takeBackSips(s: GameState, target: Player, n: number) {
  const c = s.current;
  const waiting = c?.pending?.[target.id] ?? 0;
  if (c?.pending && waiting >= n) {
    c.pending[target.id] = waiting - n;
    if (!c.pending[target.id]) delete c.pending[target.id];
    return;
  }
  const choice = c?.givenChoice?.[target.id];
  if (choice === 'save') target.saved = Math.max(0, target.saved - n);
  else if (choice !== 'challenge') target.drank = Math.max(0, target.drank - n);
}

/** Har någon inte valt när kortet går vidare dricker hen klunkarna. */
function flushPending(s: GameState) {
  const c = s.current;
  if (!c?.pending) return;
  for (const [id, n] of Object.entries(c.pending)) {
    const p = s.players.find((pl) => pl.id === id);
    if (!p || !n) continue;
    p.drank += n;
    logEvent(s, id, `drack ${sipsWord(n, false)}`);
  }
  c.pending = {};
}

function advance(s: GameState, ctx: Ctx) {
  flushPending(s);
  s.cardIndex += 1;
  if (s.cardIndex >= s.deck[s.part - 1].length) {
    s.current = null;
    s.status = s.part >= s.deck.length ? 'finished' : 'partEnd';
    return;
  }
  deal(s, ctx);
}

function startPlaying(s: GameState, ctx: Ctx) {
  if (!ctx.deck) throw new GameError('Kortleken saknas', 500);
  s.deck = ctx.deck.deck;
  s.challengePool = ctx.deck.challengePool;
  // Kom ihåg vilka kort som har varit med, så att nästa Börja om! tar andra (B108).
  s.playedIds = [...new Set([...(ctx.playedBase ?? s.playedIds ?? []), ...presetIds(s.deck)])];
  s.part = 1;
  s.cardIndex = 0;
  s.overlays = {};
  s.lastTurnId = null;
  s.status = 'playing';
  deal(s, ctx);
}

function voters(s: GameState, cur: Current, ctx: Ctx): Player[] {
  return readyPlayers(s, ctx).filter((p) => !(cur.card.kind === 'bild' && p.id === cur.turnId));
}

function resolveVotes(s: GameState, cur: Current) {
  if (cur.card.kind === 'bild') {
    const wrong = Object.entries(cur.votes)
      .filter(([, target]) => target !== cur.turnId)
      .map(([voter]) => voter);
    cur.losers = wrong.length > 0 ? wrong : [cur.turnId];
  } else {
    const counts = new Map<string, number>();
    for (const target of Object.values(cur.votes)) counts.set(target, (counts.get(target) ?? 0) + 1);
    const max = Math.max(...counts.values());
    cur.losers = [...counts].filter(([, n]) => n === max).map(([id]) => id);
    for (const [id, n] of counts) {
      const p = s.players.find((pl) => pl.id === id);
      if (p) p.votesReceived += n;
    }
  }
  cur.phase = 'result';
  if (usesPoints(s)) {
    // Pluspoäng (B102): Vems är bilden? – alla som gissade rätt får poäng, gissade ingen rätt får ägaren poäng.
    // Vem i rummet? – den som fick flest röster förlorar poäng.
    const find = (id: string) => s.players.find((pl) => pl.id === id);
    if (cur.card.kind === 'bild') {
      const right = Object.entries(cur.votes).filter(([, t]) => t === cur.turnId).map(([voter]) => voter);
      const winners = right.length > 0 ? right : [cur.turnId];
      for (const id of winners) {
        const p = find(id);
        if (p) addPoints(p, cur.sips);
      }
      logEvent(s, cur.turnId, right.length > 0 ? `ägde bilden – ${right.length} gissade rätt och fick ${pts(cur.sips)} var` : `lurade alla och fick ${pts(cur.sips)}`);
    } else {
      // Positiva frågor ("Vem har bäst humor?") ger poäng till den med flest röster (B105).
      const sign = cur.card.positive ? 1 : -1;
      for (const id of cur.losers) {
        const p = find(id);
        if (p) {
          addPoints(p, sign * cur.sips);
          logEvent(s, id, `fick flest röster och ${sign > 0 ? 'fick' : 'förlorade'} ${pts(cur.sips)}`);
        }
      }
    }
  }
}

function canChoose(s: GameState, cur: Current, player: Player): boolean {
  if (cur.choices[player.id]) return false;
  if (cur.phase === 'result') return !usesPoints(s) && cur.losers.includes(player.id);
  if (cur.phase !== 'play') return false;
  if (isSoloCard(cur.card)) {
    if (player.id !== cur.turnId) return false;
    if (cur.card.kind === 'trivia') return cur.triviaPick != null && cur.triviaPick !== cur.card.answerIndex;
    return true;
  }
  // Minigames har inga val – värden trycker bara Nästa eller Hoppa över.
  if (cur.card.kind === 'minigame') return false;
  // X och Y: bara de två som utmaningen gäller kan välja att hoppa över.
  if (cur.card.players === 2) return player.ready && cur.targetIds.includes(player.id);
  // Gruppkort och lagkort ("Den som har flest syskon delar ut …") är instruktioner till alla – inga val.
  return false;
}

function drawChallenge(s: GameState, ctx: Ctx): string {
  const pool = s.challengePool.filter((c) => c.level <= s.part);
  const card = pick(pool.length > 0 ? pool : s.challengePool, ctx.rng);
  const text = card ? scaleSips(card.text, s.part, s.occasion) : 'Gör en segerpose i 10 sekunder.';
  return usesPoints(s) ? pointsText(text, isFamily(s)) : text;
}

export function applyAction(input: GameState, playerId: string, action: Action, ctx: Ctx): GameState {
  const s = structuredClone(input);
  const me = s.players.find((p) => p.id === playerId);
  if (!me) throw new GameError('Du är inte med i det här spelet', 403);
  const cur = s.current;

  const requireLeader = () => {
    if (!isLeader(s, playerId, ctx)) throw new GameError('Bara den som skapade spelet kan göra det', 403);
  };
  const requireCurrent = (): Current => {
    if (s.status !== 'playing' || !cur) throw new GameError('Kortet har redan bytts – kolla skärmen', 409);
    return cur;
  };

  switch (action.type) {
    case 'start_intro': {
      requireLeader();
      if (s.status === 'lobby') s.status = 'intro';
      break;
    }
    case 'ready': {
      const writing = s.mode === 'custom' && (s.status === 'lobby' || s.status === 'intro');
      if (writing && ownCardCount(s, playerId) < MIN_OWN_CARDS) {
        throw new GameError(`Skriv minst ${MIN_OWN_CARDS} kort först`);
      }
      me.ready = true;
      break;
    }
    case 'set_selfie': {
      me.selfie = action.url;
      break;
    }
    case 'add_custom': {
      if (s.status !== 'lobby' && s.status !== 'intro') throw new GameError('Spelet har redan börjat');
      const text = action.text.replace(/\s+/g, ' ').trim();
      if (text.length < 3) throw new GameError('Skriv lite mer');
      if (text.length > 200) throw new GameError('Max 200 tecken');
      if (s.customCards.filter((c) => c.by === playerId).length >= MAX_OWN_CARDS) {
        throw new GameError(`Max ${MAX_OWN_CARDS} egna kort per person`);
      }
      const kind: CustomKind = (['vem', 'direkt', 'utmaning', 'minigame'] as const).includes(action.kind) ? action.kind : 'vem';
      const card: CustomCard = { id: `custom-${ctx.now}-${Math.floor(ctx.rng() * 1e6)}`, kind, text, by: playerId };
      if (kind === 'utmaning') card.players = action.players === 1 ? 1 : 0;
      const personal = kind === 'direkt' || (kind === 'utmaning' && card.players === 1);
      if (personal && action.targetId) {
        if (action.targetId === playerId) throw new GameError('Välj någon annan än dig själv');
        if (!s.players.some((p) => p.id === action.targetId)) throw new GameError('Spelaren finns inte i spelet');
        card.targetId = action.targetId;
      }
      if (kind === 'minigame') {
        const title = (action.title ?? '').replace(/\s+/g, ' ').trim();
        if (title.length < 2) throw new GameError('Ge minigamet ett namn');
        if (title.length > 40) throw new GameError('Namnet får vara max 40 tecken');
        card.title = title;
      }
      if (kind === 'vem' && action.positive) card.positive = true;
      s.customCards.push(card);
      break;
    }
    case 'remove_custom': {
      s.customCards = s.customCards.filter((c) => !(c.id === action.id && (c.by === playerId || playerId === s.hostId)));
      break;
    }
    case 'start_game': {
      requireLeader();
      if (s.status !== 'lobby' && s.status !== 'intro') throw new GameError('Spelet har redan startat', 409);
      const ready = s.players.filter((p) => p.ready).length;
      if (ready < MIN_PLAYERS) throw new GameError(`Minst ${MIN_PLAYERS} spelare måste vara redo (${ready} är redo nu)`);
      startPlaying(s, ctx);
      break;
    }
    case 'vote': {
      const c = requireCurrent();
      assertNotPaused(s, ctx);
      if (c.phase !== 'voting') throw new GameError('Röstningen är redan klar – kolla skärmen', 409);
      if (!me.ready) throw new GameError('Du är inte med i spelet än');
      if (c.card.kind === 'bild' && playerId === c.turnId) throw new GameError('Du kan inte rösta på din egen bild');
      if (!s.players.some((p) => p.id === action.targetId && p.ready)) throw new GameError('Okänd spelare');
      c.votes[playerId] = action.targetId;
      if (voters(s, c, ctx).every((p) => c.votes[p.id])) resolveVotes(s, c);
      break;
    }
    case 'close_vote': {
      const c = requireCurrent();
      if (c.phase !== 'voting') throw new GameError('Röstningen är redan stängd', 409);
      if (!isLeader(s, playerId, ctx)) throw new GameError('Bara värden kan visa resultatet', 403);
      if (Object.keys(c.votes).length === 0) throw new GameError('Ingen har röstat än');
      resolveVotes(s, c);
      break;
    }
    case 'choose': {
      const c = requireCurrent();
      assertNotPaused(s, ctx);
      if (!canChoose(s, c, me)) throw new GameError('Det här kortet är redan klart – kolla skärmen', 409);
      const solo = isSoloCard(c.card) && c.phase === 'play';
      const family = usesPoints(s);
      if (action.choice === 'answered') {
        // Med pluspoäng betyder "answered" även "klarade utmaningen" (solo och X och Y).
        if (c.card.kind !== 'direkt' && !(family && c.card.kind === 'utmaning')) throw new GameError('Ogiltigt val');
        if (family) {
          addPoints(me, c.sips);
          logEvent(s, playerId, `${c.card.kind === 'direkt' ? 'svarade' : 'klarade utmaningen'} och fick ${pts(c.sips)}`);
        } else logEvent(s, playerId, 'svarade på frågan');
      } else if (action.choice === 'drink') {
        if (family) logEvent(s, playerId, 'hoppade över (0 poäng)');
        else {
          me.drank += c.sips;
          logEvent(s, playerId, `drack ${sipsWord(c.sips, false)}`);
        }
      } else if (action.choice === 'save') {
        if (family) throw new GameError('Man kan inte spara när ni spelar om poäng');
        me.saved += c.sips;
        logEvent(s, playerId, `sparade ${sipsWord(c.sips, false)} (har ${me.saved} sparade)`);
        if (me.saved >= savedCap(s.part)) logEvent(s, playerId, `fick ERROR med ${me.saved} sparade klunkar!`, 'error');
      } else if (action.choice === 'challenge') {
        const text = drawChallenge(s, ctx);
        s.overlays[playerId] = { text, advancesCard: solo };
        logEvent(s, playerId, `drog ett utmaningskort: ”${text}”`);
      } else {
        throw new GameError('Ogiltigt val');
      }
      c.choices[playerId] = action.choice;
      if (solo && action.choice !== 'challenge') advance(s, ctx);
      break;
    }
    case 'trivia_answer': {
      const c = requireCurrent();
      assertNotPaused(s, ctx);
      if (c.card.kind !== 'trivia' || playerId !== c.turnId) throw new GameError('Det är inte din fråga', 403);
      if (c.triviaPick != null) throw new GameError('Du har redan svarat', 409);
      if (!c.card.options || action.index < 0 || action.index >= c.card.options.length) throw new GameError('Ogiltigt svar');
      c.triviaPick = action.index;
      const right = action.index === c.card.answerIndex;
      if (right) c.choices[playerId] = 'answered';
      if (right && usesPoints(s)) addPoints(me, c.sips);
      logEvent(s, playerId, right ? `svarade rätt på trivian! 🧠${usesPoints(s) ? ` +${pts(c.sips)}` : ''}` : 'svarade fel på trivian');
      break;
    }
    case 'upload_photo':
    case 'skip_photo': {
      const c = requireCurrent();
      if (c.card.kind !== 'bild' || c.phase !== 'upload' || playerId !== c.turnId) {
        throw new GameError('Det är inte din tur att ladda upp', 403);
      }
      if (action.type === 'upload_photo') {
        c.photoUrl = action.url;
        c.phase = 'voting';
      } else {
        c.photoSkipped = true;
        logEvent(s, playerId, 'vägrade ladda upp en bild');
        c.losers = [playerId];
        c.phase = 'result';
      }
      break;
    }
    case 'dismiss_overlay': {
      const overlay = s.overlays[playerId];
      if (!overlay) break;
      delete s.overlays[playerId];
      me.challenges += 1;
      // Pluspoäng: gör man utmaningskortet får man kortets poäng ändå.
      if (usesPoints(s) && cur) {
        addPoints(me, cur.sips);
        logEvent(s, playerId, `klarade utmaningskortet och fick ${pts(cur.sips)}`);
      }
      if (overlay.advancesCard && cur && s.status === 'playing' && cur.turnId === playerId && cur.choices[playerId] === 'challenge') {
        assertNotPaused(s, ctx);
        advance(s, ctx);
      }
      break;
    }
    case 'drink_saved': {
      // Drack hen efter ERROR är det ett straff – alla får se en grön skärm (B101).
      const punished = me.saved >= savedCap(s.part);
      if (me.saved > 0)
        logEvent(
          s,
          playerId,
          usesPoints(s) ? `tog sina ${me.saved} sparade` : `drack sina ${me.saved} sparade klunkar`,
          punished ? 'punish' : undefined,
        );
      me.drank += me.saved;
      me.saved = 0;
      break;
    }
    case 'take':
    case 'untake': {
      const c = requireCurrent();
      if (!isTakeCard(c)) throw new GameError('Det här kortet är redan klart – kolla skärmen', 409);
      if (!canTake(s, c, playerId, ctx))
        throw new GameError(isGroupChallenge(c.card) ? 'Bara värden delar ut på utmaningar för alla' : `Bara ${nameOfId(s, c.turnId)} (spelledare) och värden delar ut`, 403);
      const target = s.players.find((pl) => pl.id === action.targetId);
      if (!target) throw new GameError('Spelaren finns inte', 404);
      const taken = (c.taken ??= {});
      const points = usesPoints(s);
      const what = points ? pts(c.sips) : sipsWord(c.sips, false);
      const self = target.id === playerId;
      if (action.type === 'take') {
        taken[target.id] = (taken[target.id] ?? 0) + 1;
        if (points) addPoints(target, -c.sips);
        else giveSips(s, target, c.sips);
        logEvent(
          s,
          playerId,
          points ? (self ? `förlorade ${what}` : `tog ${what} från ${target.name}`) : self ? `drack ${what}` : `gav ${target.name} ${what}`,
        );
      } else {
        if (!taken[target.id]) throw new GameError(`${target.name} har inte fått några på det här kortet`, 409);
        taken[target.id] -= 1;
        if (points) addPoints(target, c.sips);
        else takeBackSips(s, target, c.sips);
        logEvent(s, playerId, points ? `gav tillbaka ${what} till ${self ? 'sig själv' : target.name}` : `tog bort ${what} från ${self ? 'sig själv' : target.name}`);
      }
      break;
    }
    case 'resolve_given': {
      const c = requireCurrent();
      const n = c.pending?.[playerId] ?? 0;
      if (!n || !c.pending) throw new GameError('Du har inga klunkar att välja för – kolla skärmen', 409);
      delete c.pending[playerId];
      (c.givenChoice ??= {})[playerId] = action.choice;
      if (action.choice === 'drink') {
        me.drank += n;
        logEvent(s, playerId, `drack ${sipsWord(n, false)}`);
      } else if (action.choice === 'save') {
        me.saved += n;
        logEvent(s, playerId, `sparade ${sipsWord(n, false)} (har ${me.saved} sparade)`);
        if (me.saved >= savedCap(s.part)) logEvent(s, playerId, `fick ERROR med ${me.saved} sparade klunkar!`, 'error');
      } else if (action.choice === 'challenge') {
        const text = drawChallenge(s, ctx);
        s.overlays[playerId] = { text, advancesCard: false };
        logEvent(s, playerId, `drog ett utmaningskort: ”${text}”`);
      } else throw new GameError('Ogiltigt val');
      break;
    }
    case 'rule_take':
    case 'rule_untake': {
      const rule = (s.rules ?? []).find((r) => r.id === action.ruleId);
      if (!rule) throw new GameError('Regeln finns inte längre', 409);
      if (!canGive(s, rule.byId, playerId, ctx)) throw new GameError(`Bara ${nameOfId(s, rule.byId)} (spelledare) och värden delar ut`, 403);
      const target = s.players.find((pl) => pl.id === action.targetId);
      if (!target) throw new GameError('Spelaren finns inte', 404);
      const points = usesPoints(s);
      const what = points ? pts(rule.sips) : sipsWord(rule.sips, false);
      const label = rule.title ?? 'regeln';
      if (action.type === 'rule_take') {
        rule.taken[target.id] = (rule.taken[target.id] ?? 0) + 1;
        if (points) addPoints(target, -rule.sips);
        else giveSips(s, target, rule.sips);
        logEvent(s, playerId, points ? `tog ${what} från ${target.name} (${label})` : `gav ${target.name} ${what} (${label})`);
      } else {
        if (!rule.taken[target.id]) throw new GameError(`${target.name} har inte fått några för den regeln`, 409);
        rule.taken[target.id] -= 1;
        if (points) addPoints(target, rule.sips);
        else takeBackSips(s, target, rule.sips);
        logEvent(s, playerId, points ? `gav tillbaka ${what} till ${target.name} (${label})` : `tog bort ${what} från ${target.name} (${label})`);
      }
      break;
    }
    case 'next': {
      const c = requireCurrent();
      if (action.seq !== undefined && action.seq !== c.seq) throw new GameError('Kortet har redan bytts – kolla skärmen', 409);
      if (!canPressNext(s, c, playerId, ctx)) {
        throw new GameError(isSoloCard(c.card) ? 'Det är inte din tur' : 'Bara värden kan gå vidare på gruppkort', 403);
      }
      assertNotPaused(s, ctx);
      // Regelkollen är gjord – regeln slutar gälla.
      if (c.card.kind === 'regelkoll') s.rules = (s.rules ?? []).filter((r) => r.id !== c.card.id);
      autoDrink(s, c);
      // Pluspoäng: "Klar!" på en utmaning till en person ger poäng.
      if (usesPoints(s) && playerId === c.turnId && c.card.kind === 'utmaning' && isSoloCard(c.card) && !c.choices[playerId]) {
        const p = s.players.find((pl) => pl.id === playerId);
        if (p) {
          addPoints(p, c.sips);
          c.choices[playerId] = 'answered';
          logEvent(s, playerId, `klarade utmaningen och fick ${pts(c.sips)}`);
        }
      }
      advance(s, ctx);
      break;
    }
    case 'continue': {
      requireLeader();
      if (s.status !== 'partEnd') throw new GameError('Delen är inte slut än', 409);
      assertNotPaused(s, ctx);
      const before = new Set(pausedPlayers(s).map((p) => p.id));
      s.part += 1;
      s.cardIndex = 0;
      s.status = 'playing';
      // Taket sjunker i nya delen – den som nu har för många sparade får ERROR.
      for (const p of pausedPlayers(s)) if (!before.has(p.id)) logEvent(s, p.id, `fick ERROR med ${p.saved} sparade klunkar!`, 'error');
      deal(s, ctx);
      break;
    }
    case 'end': {
      requireLeader();
      s.status = 'ended';
      s.current = null;
      s.overlays = {};
      break;
    }
    case 'restart': {
      requireLeader();
      if (s.status !== 'finished' && s.status !== 'partEnd') throw new GameError('Spelet pågår fortfarande', 409);
      for (const p of s.players) {
        Object.assign(p, { saved: 0, drank: 0, points: 0, votesReceived: 0, challenges: 0, turns: 0 });
      }
      s.rules = [];
      startPlaying(s, ctx);
      break;
    }
    default: {
      throw new GameError('Okänd handling');
    }
  }
  return s;
}

/**
 * Städar upp när någon försvunnit så att spelet inte står still: avgör röstningen när alla
 * som är uppkopplade har röstat, och hoppar över "Vems är bilden?" om den hemliga
 * uppladdaren har försvunnit. Returnerar null om inget behöver ändras.
 */
export function housekeeping(input: GameState, ctx: Ctx): GameState | null {
  const cur = input.current;
  if (input.status !== 'playing' || !cur) return null;
  if (cur.phase === 'voting') {
    const s = structuredClone(input);
    const c = s.current!;
    const everyoneVoted = Object.keys(c.votes).length > 0 && voters(s, c, ctx).every((p) => c.votes[p.id]);
    if (!everyoneVoted) return null;
    resolveVotes(s, c);
    return s;
  }
  if (cur.phase === 'upload' && !ctx.active.has(cur.turnId) && pausedPlayers(input).length === 0) {
    const s = structuredClone(input);
    advance(s, ctx);
    return s;
  }
  return null;
}

/** Tar bort sådant som inte ska synas för just den här spelaren. */
export function toPublic(s: GameState, viewerId: string | null): PublicState {
  const { deck, challengePool, playedIds, ...rest } = s;
  void challengePool;
  void playedIds;
  const pub: PublicState = structuredClone({
    ...rest,
    cardsInPart: deck[s.part - 1]?.length ?? CARDS_PER_PART,
    parts: deck.length || PARTS,
  });
  const cur = pub.current;
  if (cur) {
    if (cur.card.kind === 'trivia' && cur.triviaPick == null) delete cur.card.answerIndex;
    if (cur.phase === 'voting') {
      cur.votes = Object.fromEntries(Object.entries(cur.votes).map(([voter, target]) => [voter, voter === viewerId ? target : '']));
    }
    if (cur.phase === 'result') {
      // Efter röstningen syns bara hur många röster var och en fick – inte vem som röstade på vem.
      const tally: Record<string, number> = {};
      for (const target of Object.values(cur.votes)) tally[target] = (tally[target] ?? 0) + 1;
      cur.tally = tally;
      cur.votes = viewerId && cur.votes[viewerId] ? { [viewerId]: cur.votes[viewerId] } : {};
    }
    const secret = cur.card.kind === 'bild' && (cur.phase === 'upload' || cur.phase === 'voting');
    if (secret && viewerId !== cur.turnId) cur.turnId = '';
  }
  pub.overlays = viewerId && s.overlays[viewerId] ? { [viewerId]: s.overlays[viewerId] } : {};
  return pub;
}
