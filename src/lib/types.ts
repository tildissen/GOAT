export type Category = 'casual' | 'party' | 'cheeky' | 'dirty' | 'framtid';
/** Tillfälle i "Bygg eget spel". Fest använder de vanliga korten; AW och Familjespel har egna förvalda kort. */
export type Occasion = 'fest' | 'aw' | 'familj';
/** Klunkar eller (minus)poäng. */
export type Scoring = 'klunkar' | 'poang';
/** Vanligt spel: Original (del 1–4 som vanligt) eller Dirty (bara kort från del 3–4, B119). */
export type GameVersion = 'original' | 'dirty';
/** 'regelkoll' läggs in i leken av spelet självt, en slumpad stund efter ett regelkort (B106). */
export type CardKind = 'vem' | 'direkt' | 'trivia' | 'utmaning' | 'minigame' | 'bild' | 'kaos' | 'regelkoll';

/** Ett kort som det ligger i databasen (tabellen cards). */
export interface CardRow {
  id: number | string;
  kind: CardKind;
  text: string;
  title?: string | null;
  category?: Category | null;
  difficulty?: number | null;
  answer?: string | null;
  wrong_answers?: string[] | null;
  players?: number | null;
  /** null = vanliga kort (och Fest). 'aw'/'familj' = förvalda kort för det tillfället. */
  occasion?: Occasion | null;
  /** Vem i rummet?: positiv fråga – med poäng får den med flest röster poäng i stället för att förlora (B105). */
  positive?: boolean | null;
}

/** Ett kort i en blandad kortlek. */
export interface DeckCard {
  id: string;
  kind: CardKind;
  text: string;
  title?: string;
  /** Trivia: index för rätt svar i options. */
  answerIndex?: number;
  options?: string[];
  /** 0 = grupp, 1 = solo, 2 = X och Y, 3 = lag */
  players: number;
  /** Tidigaste del kortet får dyka upp i. */
  level: number;
  custom?: boolean;
  /** Eget kort till en viss spelare (direkt fråga eller utmaning till en person). */
  targetId?: string;
  /** Positiv Vem i rummet?-fråga (B105). */
  positive?: boolean;
}

export type Choice = 'drink' | 'save' | 'challenge' | 'answered';

export interface Player {
  id: string;
  name: string;
  selfie: string | null;
  joinedAt: number;
  /** Har gått igenom stör ej, regler och selfie. */
  ready: boolean;
  saved: number;
  drank: number;
  /** Med poäng (Familjespel, AW/Fest med poäng): pluspoäng – flest vinner (B102). Saknas i äldre spel = 0. */
  points?: number;
  votesReceived: number;
  challenges: number;
  turns: number;
}

export type Phase = 'play' | 'upload' | 'voting' | 'result';

export interface Current {
  seq: number;
  card: DeckCard;
  /** Texten med namn och klunkar ifyllda. */
  text: string;
  turnId: string;
  targetIds: string[];
  teams?: [string[], string[]];
  sips: number;
  phase: Phase;
  votes: Record<string, string>;
  /** Bara i det publika läget efter röstningen: antal röster per spelare. Vem som röstade på vem skickas inte ut. */
  tally?: Record<string, number>;
  losers: string[];
  choices: Record<string, Choice>;
  photoUrl?: string | null;
  photoSkipped?: boolean;
  triviaPick?: number | null;
  /** Gruppkort, minigames och kaoskort: hur många gånger varje spelare har fått kortets klunkar/minuspoäng. */
  taken?: Record<string, number>;
  /** Klunkar någon har fått av värden/spelledaren men inte valt vad hen gör med än (B117). */
  pending?: Record<string, number>;
  /** Vad var och en valde för de klunkar hen fick – så att värden kan ångra rätt sak. */
  givenChoice?: Record<string, Choice>;
}

export interface Overlay {
  text: string;
  /** Dras ur utmaningskortet i stället för att dricka på ett solo-kort. */
  advancesCard: boolean;
}

/** Korttyper som spelarna själva kan skriva. */
export type CustomKind = 'vem' | 'direkt' | 'utmaning' | 'minigame';

export interface CustomCard {
  id: string;
  kind: CustomKind;
  text: string;
  /** Namn på minigame. */
  title?: string;
  /** Utmaningar: 1 = till den vars tur det är, 0 = för alla. */
  players?: number;
  /** Direkt fråga eller utmaning till en person: vem kortet ska gå till. Saknas = vem som helst. */
  targetId?: string;
  by: string;
  /** Positiv Vem i rummet?-fråga (B105). */
  positive?: boolean;
}

/** classic = vanliga G.O.A.T., custom = "Bygg eget spel" där alla skriver kort. */
export type GameMode = 'classic' | 'custom';

export type Status = 'lobby' | 'intro' | 'playing' | 'partEnd' | 'finished' | 'ended';

export interface GameState {
  status: Status;
  hostId: string;
  players: Player[];
  part: number;
  cardIndex: number;
  deck: DeckCard[][];
  challengePool: DeckCard[];
  current: Current | null;
  overlays: Record<string, Overlay>;
  customCards: CustomCard[];
  /** Saknas i spel som skapades innan "Bygg eget spel" fanns – räknas då som classic. */
  mode?: GameMode;
  /** Bara i "Bygg eget spel". */
  occasion?: Occasion;
  /** "Bygg eget spel" med AW eller Fest: klunkar (förvalt) eller poäng. Familjespel har alltid poäng. */
  scoring?: Scoring;
  /** Vanligt spel: Original eller Dirty (B119). Saknas = Original. */
  version?: GameVersion;
  lastTurnId: string | null;
  seq: number;
  /** Senaste valen som gjorts, så att alla ser vad någon valde (inget fusk). */
  events?: GameEvent[];
  /** Id på förvalda kort som redan har varit med i det här spelet – Börja om! tar andra kort först (B108). */
  playedIds?: string[];
  /** Regler som gäller en stund ("resten av delen", "de kommande 5 korten"). Räknas i regelkollen när delen är slut. */
  rules?: ActiveRule[];
}

/** En regel från ett minigame eller kaoskort som gäller flera kort (B96). */
export interface ActiveRule {
  id: string;
  title?: string;
  text: string;
  /** Spelledaren: den som drog kortet. Hen och värden delar ut i regelkollen. */
  byId: string;
  sips: number;
  part: number;
  /** Används inte längre – regeln gäller tills regelkollen dyker upp (B106). */
  untilCard: number | null;
  /** Hur många gånger varje spelare har brutit regeln. */
  taken: Record<string, number>;
}

export interface GameEvent {
  id: number;
  actorId: string;
  /** T.ex. "drack 2 klunkar" – namnet sätts framför i appen. */
  text: string;
  /** 'error' = någon nådde sparataket. 'punish' = hen drack sina sparade efter ERROR – då visas en grön skärm hos alla (B101). */
  kind?: 'error' | 'punish';
}

/** Det klienterna får se: framtida kort skickas aldrig ut. */
export type PublicState = Omit<GameState, 'deck' | 'challengePool'> & {
  cardsInPart: number;
  /** Antal delar i spelet (4 i vanliga spel, 1–4 i "Bygg eget spel"). */
  parts: number;
};

export interface GameView {
  code: string;
  version: number;
  state: PublicState;
  active: string[];
}

export type Action =
  | { type: 'start_intro' }
  | { type: 'ready' }
  | { type: 'set_selfie'; url: string }
  | { type: 'add_custom'; kind: CustomKind; text: string; title?: string; players?: number; targetId?: string; positive?: boolean }
  | { type: 'remove_custom'; id: string }
  | { type: 'start_game' }
  | { type: 'vote'; targetId: string }
  | { type: 'close_vote' }
  | { type: 'choose'; choice: Choice }
  | { type: 'trivia_answer'; index: number }
  | { type: 'take'; targetId: string }
  | { type: 'untake'; targetId: string }
  | { type: 'resolve_given'; choice: 'drink' | 'save' | 'challenge' }
  | { type: 'rule_take'; ruleId: string; targetId: string }
  | { type: 'rule_untake'; ruleId: string; targetId: string }
  | { type: 'dismiss_overlay' }
  | { type: 'drink_saved' }
  | { type: 'upload_photo'; url: string }
  | { type: 'skip_photo' }
  /** seq = kortet man såg när man tryckte – har det redan bytts säger servern det i stället för ett förvirrande fel. */
  | { type: 'next'; seq?: number }
  | { type: 'continue' }
  | { type: 'end' }
  | { type: 'restart' };
