# Beslutslogg

Senaste beslutet står sist. Se [README.md](README.md) för hur loggen fungerar.

---

## 2026-10-27 – Grundidé och teknik

### B1. Ett dryckesspel som hemsida
- **Beslut:** Bygga dryckesspelet **G.O.A.T.** som en hemsida, hostad på **Vercel** och kopplad till **Supabase**.
- **Underlag:** Designen i PDF:en *G.O.A.T. game* (23 sidor) och frågorna i *Frågor till spelet* (24 sidor).
- **Var i koden:** hela repot. Hosting- och databasinstruktioner i [README.md](../../README.md).

### B2. Koden sparas på GitHub i `tildissen/GOAT`
- **Beslut:** All kod sparas i repot `tildissen/GOAT` på grenen `main`, som Vercel publicerar från.

### B3. Designen följer PDF:en
- **Delvis ersatt av B37–B41** (typsnitt, ikon och delteman ändrades i designuppdateringen 2026-10-28). Färgerna och formerna gäller fortfarande.
- **Beslut:** Färger, knappar och skärmar ska se ut som i PDF:en: limegrönt, turkos, korall och gult, det snurriga ansiktet och G.O.A.T.-loggan.
- **Var i koden:** [`src/app/globals.css`](../../src/app/globals.css), [`src/components/Face.tsx`](../../src/components/Face.tsx).

---

## 2026-10-27 – Intervju: hur spelet fungerar

### B4. Alla spelar på sin egen mobil (**Ersatt av B82**)
- **Beslut:** När man spelar visas kortet bara **hos den vars tur det är**. De andra ser vems tur det är.
- **Alternativ:** samma kort hos alla samtidigt · bara värdens mobil visar kortet.
- **Var i koden:** [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

### B5. Den vars tur det är trycker NÄSTA
- **Beslut:** Den vars tur det är går vidare till nästa kort.
- **Alternativ:** bara värden · vem som helst.
- **Tillägg (av Claude):** Om personen har tappat uppkopplingen kan värden, eller någon annan om värden också är borta, trycka vidare så att spelet inte fastnar.
- **Var i koden:** `next` i [`src/lib/engine.ts`](../../src/lib/engine.ts).
- **Delvis ersatt av B50:** på gruppkort trycker värden NÄSTA.

### B6. Antal klunkar ökar per del
- **Beslut:** ”Jag dricker X klunkar” där X = delens nummer: 1 i del 1, 2 i del 2, 3 i del 3, 4 i del 4.
- **Alternativ:** fast antal per kort · slumpat · kortets värde plus ökning.
- **Var i koden:** `deal()` i [`src/lib/engine.ts`](../../src/lib/engine.ts).

### B7. Tilda skriver korten, spelarna kan lägga till egna
- **Beslut:** Tilda skriver alla frågor, utmaningar och minigames. Spelarna kan dessutom lägga till egna kort innan spelet startar.
- **Alternativ:** adminsida · Claude skriver förslag.
- **Var i koden:** [`content/`](../../content/), tabellen `cards` i Supabase, skärmen ”Egna kort” i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx).

### B8. ”Spara klunk” är en skuld
- **Beslut:** Sparade klunkar läggs på hög och måste drickas senare. Har man fler än 5 sparade visas ERROR-skärmen och spelet pausas tills man har druckit.
- **Alternativ:** ge bort senare · både och.
- **Var i koden:** `MAX_SAVED` och `drink_saved` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `PauseOverlay` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx).

### B9. Selfien används som profilbild och på ”Vems är bilden?”-kort
- **Beslut:** Selfien från starten blir profilbild. ”Vems är bilden?” finns som korttyp.
- **Alternativ:** bara för skojs skull.

### B10. 15 kort per del
- **Beslut:** Varje del har ett fast antal kort, **15**.
- **Alternativ:** antal varv · värden väljer · tid.
- **Var i koden:** `CARDS_PER_PART` i [`src/lib/deck.ts`](../../src/lib/deck.ts).

### B11. ”Alla röstar”: flest röster dricker
- **Beslut:** Den som får flest röster väljer dricka/spara/utmaningskort. Vid **lika** dricker alla som delar förstaplatsen. Efteråt **visas vem som röstade på vem**.
- **Alternativ:** klunkar per röst.
- **Var i koden:** `resolveVotes()` i [`src/lib/engine.ts`](../../src/lib/engine.ts).
- **Delvis ersatt av B48:** att visa vem som röstade på vem.

### B12. Trivia: flerval, bara en svarar
- **Beslut:** Fyra svarsalternativ. Bara den vars tur det är svarar. Fel svar = dricka/spara/utmaningskort.
- **Alternativ:** alla svarar · snabbast vinner · fritt svar.

### B13. Minigames: klassiska lekar och tillfälliga regler
- **Beslut:** Minigames är kort som förklarar lekar man gör på riktigt, plus regler som gäller en stund (t.ex. ”ingen får säga nej de kommande 5 korten”).
- **Alternativ:** interaktiva spel i appen.
- **Var i koden:** [`content/minigames.txt`](../../content/minigames.txt).

### B14. ”Vems är bilden?” använder nya bilder
- **Beslut:** Kortet ber en hemlig spelare ladda upp en bild (t.ex. ”din 10:e senaste bild”), sedan gissar alla andra.
- **Alternativ:** bara selfies från starten · båda.
- **Tillägg (av Claude):** Fel gissning = dricka. Gissar alla rätt dricker den som laddade upp. Vill hen inte ladda upp dricker hen.
- **Var i koden:** [`content/vems-ar-bilden.txt`](../../content/vems-ar-bilden.txt), `PhotoUpload` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

### B15. Turordning: slumpad men rättvis
- **Beslut:** Nästa person slumpas, men alla får ungefär lika många kort. Ingen får två i rad.
- **Alternativ:** i tur och ordning · helt slumpat.
- **Var i koden:** `pickTurn()` i [`src/lib/engine.ts`](../../src/lib/engine.ts).

### B16. Alla kort har tre knappar, även utmaningar och minigames
- **Beslut:** Utmanings- och minigamekorten får också knappen ”Jag dricker X klunkar”, så alla kort har samma tre knappar: dricka, spara, dra utmaningskort.
- **Alternativ:** bara spara/utmaningskort som i PDF:en · bara NÄSTA.

### B17. Spelarnas egna kort gäller bara i det spelet
- **Beslut:** Egna kort blandas in i just den spelomgången och försvinner sedan.
- **Alternativ:** sparas för alltid · Tilda godkänner först.

### B18. 3–15 spelare
- **Beslut:** Ett spel kräver minst 3 och klarar max 15 spelare.
- **Alternativ:** 2–10 · 3–20+.
- **Var i koden:** `MIN_PLAYERS`, `MAX_PLAYERS` i [`src/lib/engine.ts`](../../src/lib/engine.ts).

### B19. Extrafunktioner: QR/länk, statistik, ljud/vibration
- **Beslut:** Spelkoden kan delas som QR-kod eller länk. Det visas statistik i slutet (drack mest, flest röster, flest utmaningar). Mobilen vibrerar och plingar när det är din tur.
- **Valdes bort:** 18-årskontroll.

### B20. De som väntar ser en topplista
- **Beslut:** När det inte är din tur ser du vems tur det är och en topplista med allas sparade och druckna klunkar.
- **Alternativ:** kortet utan knappar · bara ”Bertils tur”.

### B21. Gruppkort visas hos alla
- **Beslut:** Kort som gäller flera personer (röstningar, X och Y, lag, gruppen, minigames) visas på allas mobiler samtidigt.

### B22. Den som tappar uppkopplingen kan joina igen
- **Beslut:** Man joinar igen med samma namn och behåller sina klunkar.
- **Tillägg (av Claude):** Medan personen är borta hoppas hen över.

### B23. Stör ej är bara en påminnelse
- **Beslut:** Skärmen ”Sätt din telefon på stör ej” finns kvar som påminnelse (hederssystem), eftersom en hemsida inte kan kontrollera det.
- **Alternativ:** ta bort den.

### B24. Bilderna raderas efter spelet
- **Beslut:** Selfies och uppladdade bilder raderas när spelet avslutas.
- **Tillägg (av Claude):** Spel som är äldre än 12 timmar rensas automatiskt, med bilder.
- **Var i koden:** `deletePhotos` och `cleanup` i [`src/lib/store.ts`](../../src/lib/store.ts).

---

## 2026-10-27 – Innehållet från *Frågor till spelet*

### B25. Kategorierna följer delarna
- **Beslut:** Del 1 = Casual, del 2 = Party, del 3 = Cheeky, del 4 = Dirty. **Framtid**-frågorna sprids ut över alla delar.
- **Alternativ:** Framtid i del 1 · glidande mix.
- **Var i koden:** `buildDeck()` i [`src/lib/deck.ts`](../../src/lib/deck.ts).

### B26. Claude skriver felaktiga triviasvar
- **Beslut:** Claude skrev 3 rimliga felaktiga alternativ till varje triviafråga. Tilda kan ändra dem.
- **Alternativ:** fritt svar + visa svaret.
- **Var i koden:** [`content/trivia.txt`](../../content/trivia.txt), kolumnen `wrong_answers` i Supabase.

### B27. Svårighetsgrad: 1 = lätt, 3 = svår
- **Beslut:** Lätta triviafrågor kommer tidigt och svåra sent (del 1: nivå 1, del 2: 1–2, del 3: 2–3, del 4: 3).
- **Alternativ:** svårighet styr klunkar · slumpa.
- **Att kolla:** några lätta frågor står som svåra – se [ATT-KOLLA.md](../ATT-KOLLA.md).

### B28. Klunkar i utmaningar ökar per del
- **Beslut:** Siffror i utmaningstexter ökar med 1 per del (”2 klunkar” → 2, 3, 4, 5).
- **Alternativ:** behåll texten som den är.
- **Tillägg (av Claude):** Gäller också minigames. Knappen ”Jag dricker X klunkar” visar samma antal som står på kortet.
- **Var i koden:** `scaleSips()` i [`src/lib/engine.ts`](../../src/lib/engine.ts).

### B29. Kortmix per del
- **Beslut:** Jämn mix i varje del: 4 ”Vem i rummet?”, 1 ”Vems är bilden?”, 3 direkta frågor, 3 trivia, 3 utmaningar och 1 minigame, i slumpad ordning.
- **Alternativ:** helt slumpat · mindre trivia senare.

### B30. Utmaningskortet tas ur solo-utmaningarna
- **Beslut:** Kortet man drar i stället för att dricka är en slumpad utmaning som bara gäller en person (t.ex. ”Visa första bilden i kamerarullen”).
- **Alternativ:** samma lista med X/Y · en egen tuffare lista.

### B31. Grova utmaningar spärras i början
- **Beslut:** Claude gav varje utmaning en kategori. De grova (t.ex. kondomsorter, porrstjärna, senast onanerade) kommer bara i del 3–4.
- **Alternativ:** blanda fritt.
- **Var i koden:** kolumnen `category` i [`content/utmaningar.txt`](../../content/utmaningar.txt).

---

## 2026-10-27 – Hosting och uppsättning

### B32. Supabase-projektet heter GOAT och ligger i Irland
- **Beslut:** Projektet `GOAT` skapades i regionen West EU (Ireland, `eu-west-1`).

### B33. Vercel-projektet `goat` publicerar från `main`
- **Beslut:** Sidan ligger på **https://goat-six-alpha.vercel.app**. Framework Preset ändrades från *Other* till **Next.js**.
- **Miljövariabler:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (typ *Konfiguration*) och `SUPABASE_SERVICE_ROLE_KEY` (typ *Hemlighet*).

### B34. Den gamla smiley-sidan får ligga kvar tills vidare
- **Beslut:** `index.html` och `smile.png` (från en annan session) togs inte bort. De används inte av spelet.
- **Status:** öppen fråga – kan tas bort om Tilda vill.

---

## 2026-10-28 – Arbetssätt

### B35. Alla beslut registreras i GitHub
- **Beslut:** Alla beslut Tilda tar skrivs in i den här mappen (`docs/beslut/`) i repot.
- **Var:** [`CLAUDE.md`](../../CLAUDE.md) säger åt framtida Claude-sessioner att fortsätta föra loggen.

### B36. Smileyn finns som SVG-fil
- **Beslut:** Smileyn från `smile.png` ritades om som vektorfil, `smile.svg`, med transparent bakgrund.
- **Tillägg (av Claude):** Filen ligger bredvid `smile.png` i repots rot och används inte av spelet. Ansiktet i spelet ritas redan som SVG i [`src/components/Face.tsx`](../../src/components/Face.tsx).
- **Var i koden:** [`smile.svg`](../../smile.svg).

---

## 2026-10-28 – Designuppdatering (grenen `design-refresh`)

### B37. Ikonen är Tildas `smile.svg`, ingen get med horn och skägg
- **Beslut:** Spelets ikon är exakt den smiley Tilda ritat (två spiralögon och en vågig mun). Ingen variant med horn eller skägg.
- **Alternativ:** ansiktet med horn och skägg (föreslogs av Claude, avvisades).
- **Tillägg (av Claude):** Ikonen beskärs till själva ansiktet och används även som app- och flikikon.
- **Var i koden:** [`src/components/Face.tsx`](../../src/components/Face.tsx), [`src/app/icon.svg`](../../src/app/icon.svg).

### B38. Knewave på G.O.A.T och "Låt oss spela"
- **Beslut:** Typsnittet **Knewave** används på stället där det står G.O.A.T och på texten "LÅT OSS SPELA".
- **Var i koden:** `.logo` och `.serif` i [`src/app/globals.css`](../../src/app/globals.css), [`src/app/layout.tsx`](../../src/app/layout.tsx), [`src/app/page.tsx`](../../src/app/page.tsx).

### B39. Glacial Indifference på knappar, namn och övrig text
- **Beslut:** **Glacial Indifference** används på knappar, namn och liknande. Det ersätter Jost och League Spartan.
- **Tillägg (av Claude):** Fonten finns inte på Google Fonts. Filerna (SIL Open Font License) ligger i [`src/fonts/`](../../src/fonts/). Playfair Display i kursiv behålls på skärmrubriker. Tilda har inte sagt något om den.

### B40. Fet text används sparsamt och betyder något
- **Beslut:** Tilda frågade om det är snyggt med fet text på vissa ställen. Claude rekommenderade och byggde: fet = sådant man trycker på eller någons namn (knappar, spelarnamn, korttaggar, frågan). Förklaringar är vanliga. Versaler bara på knappar och taggar. Namn skrivs som de heter.
- **Var i koden:** `.btn`, `.name-pill`, `.kind` i [`src/app/globals.css`](../../src/app/globals.css).

### B41. Ett färgtema per del, ny toppyta och korttaggar
- **Beslut:** Tilda godkände förslagen i designgenomgången och bad Claude bygga allt.
- **Tillägg (av Claude):** Del 1 grön/cyan, del 2 cyan/gul, del 3 korall/grön, del 4 gul/korall (bakgrund/kort). Utmaningar och minigames behåller sina egna skärmar. Toppyta med fem prickar för sparade klunkar och femton streck för framsteg. Svart korttagg med ikon överst på varje kort. Svarta primärknappar, avstängda knappar som mörk genomskinlig fyllning, svarta rubriker med färgad skugga (korall och cyan på bakgrunden hade kontrast runt 2:1). Ny startsida med tagline, lobby med kod och QR i samma kort och värden märkt, knappen direkt under fältet på formulären.
- **Öppen fråga:** Ska G.O.A.T. ha sista punkten i logotypen? Texten skrivs nu med punkt, logotypen utan.
- **Var i koden:** `partTheme` och `KindTag` i [`src/components/ui.tsx`](../../src/components/ui.tsx), `Hud` och `CardScreen` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), [`src/components/game/Lobby.tsx`](../../src/components/game/Lobby.tsx).

### B42. Svarta knappar har vit text
- **Beslut:** Tilda påpekade att texten på den svarta knappen "Skapa ett spel" på startsidan inte var vit. Länkknappar (`a.btn`) har nu svart text som standard och `a.btn.ink` vit text.
- **Var i koden:** `a.btn` i [`src/app/globals.css`](../../src/app/globals.css), [`src/app/page.tsx`](../../src/app/page.tsx).

---

## 2026-10-28 – Användarvillkor

### B43. Användarvillkor som länk på startsidan
- **Beslut:** Startsidan får en länk **”Användarvillkor”** under knapparna. Villkoren ska bygga på hur spelet fungerar och var bilder, frågor och annat sparas.
- **Var i koden:** [`src/app/villkor/page.tsx`](../../src/app/villkor/page.tsx) (sidan `/villkor`), länken i [`src/app/page.tsx`](../../src/app/page.tsx), `.legal` i [`src/app/globals.css`](../../src/app/globals.css).

### B44. Kontakt sker via GitHub-ärenden
- **Beslut:** Frågor och begäran om radering görs genom att skapa ett ärende på github.com/tildissen/GOAT/issues.
- **Alternativ:** Tildas e-post · en ny e-postadress · ingen kontakt.
- **Tillägg (av Claude):** Villkoren säger att ärenden är offentliga och att man inte ska skriva personuppgifter i dem. Det fungerar bara så länge repot är publikt.

### B45. Åldersgräns 18 år
- **Beslut:** Villkoren säger att man måste vara minst 18 år. Ingen kontroll i appen (se B19).
- **Alternativ:** 20 år · ingen åldersgräns.

### B46. Innehållet i villkoren
- **Tillägg (av Claude):** Villkoren beskriver bara det koden faktiskt gör: namn, bilder, röster, klunkar och egna kort sparas i Supabase (Irland) och passerar Vercel (USA). Bilderna raderas när någon trycker Avsluta. Resten raderas när spelet är äldre än 12 timmar, vid nästa städning. Inga kakor för spårning, ingen statistik och ingen reklam. Villkoren innehåller också avsnitt om att dricka ansvarsfullt (112, Alkohollinjen 020-84 44 48), samtycke för bilder, förbjudet innehåll, rättigheter (IMY) och ansvarsfrihet.
- **Obs:** Villkoren är inte granskade av en jurist.

### B47. Spelet drivs av Tilda och Tuva
- **Beslut:** Tuva är Tildas kompanjon. Villkoren säger nu att spelet drivs av **Tilda och Tuva** som privatpersoner.
- **Tillägg (av Claude):** Namnet byttes på alla tre ställen där Tilda nämndes i villkoren (avsnitt 1, 7 och 10), så att texten är konsekvent.
- **Var i koden:** [`src/app/villkor/page.tsx`](../../src/app/villkor/page.tsx).

---

## 2026-10-28 – Justeringar i spelet

### B48. Resultatet visar antal röster, inte vem som röstade på vem
- **Beslut:** På resultatkortet efter en röstning visas hur många röster varje person fick (t.ex. "Elsa – 2 röster"), i stället för vem som röstade på vem. Ersätter den delen av B11.
- **Tillägg (av Claude):** Gäller även "Vems är bilden?" (där står det "gissningar"). Listan sorteras med flest röster överst. Servern skickar inte längre ut vem som röstade på vem till mobilerna, bara antalet. Man ser fortfarande sin egen röst.
- **Var i koden:** `toPublic()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `ResultCard` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

### B49. "Vill du hoppa över?" ovanför knapparna på utmaningar och minigames
- **Beslut:** På utmanings- och minigamekort står "Vill du hoppa över?" ovanför knapparna "Jag dricker …", "Jag vill spara …" och "Dra ett utmaningskort", eftersom knapparna där är ett sätt att slippa uppgiften.
- **Tillägg (av Claude):** Rubriken står inte på direkta frågor, trivia eller röstningsresultat, där knapparna är själva konsekvensen och inte ett sätt att hoppa över.
- **Var i koden:** `prompt` i `ChoiceButtons` ([`src/components/game/shared.tsx`](../../src/components/game/shared.tsx)), `Challenge` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), `.choice-prompt` i [`src/app/globals.css`](../../src/app/globals.css).

### B50. Värden trycker NÄSTA på gruppkort
- **Beslut:** På kort som gäller hela gruppen trycker **värden** NÄSTA: röstningar, "Vems är bilden?", gruppkort, X och Y, lag och minigames. På kort till en person (direkt fråga, trivia, solo-utmaning) trycker personen själv, som tidigare. Ersätter B5 för gruppkort.
- **Varför:** Det var förvirrande att en osynlig, slumpad spelare fick NÄSTA-knappen på gruppkort.
- **Alternativ:** behåll lottningen men visa vems tur det är · vem som helst får trycka.
- **Tillägg (av Claude):** Även "Visa resultatet nu" vid röstningar är bara för värden. De andra ser "Väntar på att Tilda (värd) trycker nästa…". Är värden borta kan vem som helst trycka, så att spelet inte fastnar. Rättade samtidigt en bugg där "Det gäller dig!" visades på minigames och gruppkort – nu bara på X och Y-kort.
- **Var i koden:** `canPressNext()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `canAdvance`/`NextButton` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

### B51. Stor text i Glacial Indifference, Playfair tas bort
- **Beslut:** All stor text (rubriker, spelarnamn på resultatkorten och liknande) byter från Playfair Display i kursiv till Glacial Indifference i fet stil. Knewave finns kvar på G.O.A.T och "Låt oss spela".
- **Ersätter:** den del av B39 som lät Playfair vara kvar på skärmrubriker.
- **Var i koden:** `.display` i [`src/app/globals.css`](../../src/app/globals.css), [`src/app/layout.tsx`](../../src/app/layout.tsx).

### B52. Knewave på stora spelarnamn
- **Beslut:** Spelarnamn som står stort skrivs i Knewave: den som röstas fram på resultatkortet, "Elsas tur" när någon annan spelar, namnet på ditt utmaningskort och namnet över din egen fråga eller utmaning.
- **Tillägg (av Claude):** Övriga namn (topplistor, knappar, rösta-knapparna) är kvar i Glacial Indifference.
- **Var i koden:** `.name-font` i [`src/app/globals.css`](../../src/app/globals.css), [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx).

---

## 2026-11-05 – Bygg eget spel

*(B51 och B52 hette först B43 och B44, men de numren var redan använda. De döptes om 2026-11-05.)*

### B53. Nytt spelläge: "Bygg eget spel"
- **Beslut:** Startsidan får ett tredje alternativ, **"Bygg eget spel"**. I det läget gör spelarna spelet själva genom att skriva egna kort.
- **Tillägg (av Claude):** Knappen ligger under "Joina ett spel" och är korallfärgad. Flödet är som ett vanligt spel: namn, lobby med spelkod, stör ej, regler, selfie – men skärmen "Egna kort" blir obligatorisk och heter "Skriv dina kort". Lobbyn visar "Bygg eget spel". Spelet sparas inte – det raderas efter 12 timmar som andra spel, så villkoren behövde inte ändras.
- **Var i koden:** `mode` i [`src/lib/types.ts`](../../src/lib/types.ts), knappen i [`src/app/page.tsx`](../../src/app/page.tsx), [`src/app/skapa/page.tsx`](../../src/app/skapa/page.tsx) (`/skapa?eget=1`), [`src/components/NameForm.tsx`](../../src/components/NameForm.tsx).

### B54. Alla spelare måste skriva minst 3 kort
- **Beslut:** I "Bygg eget spel" är det obligatoriskt för alla spelare att skriva minst 3 frågor, påståenden eller utmaningar.
- **Tillägg (av Claude):** Man kan inte gå vidare (och servern godkänner inte "redo") förrän man skrivit 3. Max 10 kort per person. Egna minigames räknas inte till de 3 (**ersatt av B81**: nu räknas de). Den som joinar efter att spelet startat slipper skriva.
- **Var i koden:** `MIN_OWN_CARDS`, `ownCardCount()` och `ready` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `EgnaKort` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx).

### B55. Trivia förvald, minigames förvalda plus frivilliga egna
- **Beslut:** Triviafrågorna är förvalda (de som finns i dag). Minigames: Tilda var osäker – Claude rekommenderade och byggde att de befintliga minigamesen följer med och att spelarna dessutom *kan* skriva egna, men det är frivilligt.
- **Tillägg (av Claude):** Egna minigames kommer alltid med och går före de förvalda. "Vems är bilden?"-korten är också förvalda och blandas in.

### B56. Beskrivning och exempel för varje korttyp
- **Beslut:** Varje korttyp har en beskrivning så att korten fylls i rätt.
- **Tillägg (av Claude):** Spelarna väljer typ för varje kort: **Vem i rummet?**, **Direkt fråga**, **Utmaning till en person**, **Utmaning för alla** och **Minigame (frivilligt)**, med beskrivning och exempel för den valda typen. Minigames har ett namnfält. Samma typer går nu också att välja under "Egna kort" i vanliga spel (frivilligt där).
- **Var i koden:** `CARD_TYPES` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx).

### B57. Längden styrs av hur många kort som skrivs (**Ersatt av B85**)
- **Tillägg (av Claude):** Ungefär 12 egna kort per del, 1–4 delar. Varje del får trivia (ungefär en per tre egna kort), en "Vems är bilden?" och ett minigame. Klunkarna ökar per del och trivian blir svårare per del, som i vanliga spel. Utmaningskorten man drar är de förvalda solo-utmaningarna.
- **Var i koden:** `buildCustomDeck()` i [`src/lib/deck.ts`](../../src/lib/deck.ts).

### B58. Värden väljer tillfälle i "Bygg eget spel": AW, Familjespel eller Fest
- **Beslut:** När man bygger ett eget spel väljer värden tillfälle, och korten anpassas efter det. Tillfällena är **AW**, **Familjespel** och **Fest**. Valet finns bara i "Bygg eget spel", inte i vanliga spel.
- **Alternativ:** båda spellägena · bara vanliga spel. Dejt valdes bort (kräver spel för 2 personer).
- **Tillägg (av Claude):** Tillfället väljs på samma skärm som namnet och syns i lobbyn ("Bygg eget spel · AW"). Fest använder de vanliga korten och blir vildare per del. Ändrar delvis B57.
- **Var i koden:** `occasion` i [`src/lib/types.ts`](../../src/lib/types.ts), `OCCASIONS` i [`src/components/NameForm.tsx`](../../src/components/NameForm.tsx).

### B59. Familjespel är alkoholfritt och för alla åldrar (**Poängen ersatta av B102**)
- **Beslut:** Barn ska kunna vara med i Familjespel, så det är alkoholfritt.
- **Tillägg (av Claude):** "Klunkar" blir **minuspoäng**, och den med minst minuspoäng vinner. Knappen "spara" och ERROR-skärmen finns inte i familjespel. Spelreglerna har en egen familjeversion. Om spelarna själva skriver "dricker 2 klunkar" skrivs det om till "får 2 minuspoäng". Användarvillkoren har ett undantag från 18-årsgränsen för Familjespel (tillsammans med en vuxen; barn under 13 behöver förälderns tillåtelse för att ladda upp bilder).
- **Var i koden:** `isFamily()`, `familyText()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), [`src/components/game/shared.tsx`](../../src/components/game/shared.tsx), `Regler` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx), avsnitt 2 i [`src/app/villkor/page.tsx`](../../src/app/villkor/page.tsx).

### B60. Claude skriver förvalda kort för AW och Familjespel
- **Beslut:** Det fanns för få lugna kort, så Claude skrev egna kort. Tilda godkände tonen utifrån exempel. AW-minigamesen ska vara enkla kategorilekar (bilmärken o.d.) i stället för kontorsord.
- **Tillägg (av Claude):** Per tillfälle: 25 "Vem i rummet?", 25 direkta frågor, 20 solo-utmaningar (används också som utmaningskort), 20 utmaningar för alla och 8 bilduppmaningar. Totalt 220 nya kort. Tilda kan ändra dem i Supabase eller i filerna.
- **Var i koden:** [`content/aw.txt`](../../content/aw.txt), [`content/familj.txt`](../../content/familj.txt), kolumnen `occasion` i tabellen `cards`.

### B61. Kategorilekar och passande vanliga minigames i alla tillfällen
- **Beslut:** Kategorileken (bilmärken, länder osv.) ska finnas i alla minigames. Vanliga minigames som passar, t.ex. Viskleken och Tumregeln, ska också finnas i AW och Familjespel.
- **Tillägg (av Claude):** AW får alla vanliga minigames plus 10 egna (AW-versionen vinner om namnet finns i båda). Familjespel har 14 alkoholfria minigames, bland andra Kategorier, Viskleken, Tumregeln, Nej-förbud, Frågemästaren och Jag har aldrig med minuspoäng. Minigames som går ut på att dricka (Vattenfall, Thunder, Vänsterhanden) är inte med i Familjespel.

### B62. Förvalda kort fyller på när spelarna skrivit få (**Antalet delar ersatt av B85**)
- **Tillägg (av Claude):** Varje del fylls upp till 12 frågor och utmaningar med förvalda kort för tillfället, så att spelet blir lagom långt även om alla bara skriver 3 kort. Spelet har minst 2 och högst 4 delar. Ersätter delvis B57 (som bara använde spelarnas egna kort).
- **Var i koden:** `buildCustomDeck()` i [`src/lib/deck.ts`](../../src/lib/deck.ts).

### B63. Supabase behöver uppdateras
- **Tillägg (av Claude):** Tabellen `cards` har fått kolumnen `occasion`. `supabase/schema.sql` och `supabase/seed.sql` (nu 800 kort) måste köras igen i Supabase. Tills dess fungerar spelet som vanligt, men AW och Familjespel får inga förvalda kort.

### B64. Supabase uppdaterad via Supabase-connectorn
- **Beslut:** Tilda kopplade Supabase-connectorn i Claude och bad Claude uppdatera databasen med den, i stället för att klistra in SQL själv.
- **Tillägg (av Claude):** Kolumnen `occasion` lades till som migreringen `add_cards_occasion`. Bara de 220 nya korten för AW och Familjespel lades in – de 580 befintliga korten rördes inte, så eventuella ändringar i dem finns kvar. Databasen har nu 800 kort. B63 är därmed klart. Supabases säkerhetsråd visar bara att tabellerna har RLS utan regler, vilket är avsiktligt: bara spelets server får läsa och skriva.

---

## 2026-11-05 – Fler justeringar

### B65. Ingen räknare på "Skriv dina kort"
- **Beslut:** Texten "3 av 3 kort skrivna" tas bort, eftersom man kan skriva fler än 3 kort och räknaren då blev missvisande.
- **Tillägg (av Claude):** Knappen längst ner visar fortfarande hur många kort som saknas ("Skriv 2 kort till") tills man har skrivit 3. I vanliga spel står "N egna kort i spelet" kvar under "Egna kort".
- **Var i koden:** `EgnaKort` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx).

### B66. Välj mottagare för egna direkta frågor
- **Beslut:** När man skriver en direkt fråga kan man välja vem den ska gå till. Bakgrund: ett kort som "Lucas, vem gillar du minst på sälj?" kunde hamna hos någon annan än Lucas, eftersom kortet gick till den vars tur det var.
- **Alternativ:** den som skrev frågan får den aldrig själv · visa frågan för alla.
- **Tillägg (av Claude):** Samma val finns för "Utmaning till en person". Man väljer "Vem som helst" (som tidigare) eller en av de andra spelarna – inte sig själv. Kortet går till den valda personen när det dyker upp. Är personen inte uppkopplad då går det till den vars tur det är, så att spelet inte fastnar. Listan över ens kort visar mottagaren ("Direkt fråga → Lucas"). Fungerar både i "Bygg eget spel" och under "Egna kort" i vanliga spel.
- **Var i koden:** `targetId` i [`src/lib/types.ts`](../../src/lib/types.ts), `add_custom` och `deal()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), "Till vem?" i `EgnaKort` ([`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx)).

### B67. 10 kort per del
- **Beslut:** Varje del har 10 kort i stället för 15, eftersom spelet blev för långt och tråkigt. Ersätter B10.
- **Tillägg (av Claude):** Vanliga spel: 3 "Vem i rummet?" (varav 1 Framtid), 1 "Vems är bilden?", 2 direkta frågor (varav 1 Framtid), 1 trivia, 2 utmaningar och 1 minigame per del. "Bygg eget spel": 7 frågor och utmaningar (egna, fyllda med förvalda om det behövs) plus minigame, trivia och bildkort. Har spelarna skrivit fler än 28 kort blir delarna längre, eftersom alla egna kort alltid kommer med. Ersätter delvis B29, B57 och B62.
- **Var i koden:** `CARDS_PER_PART`, `OWN_CARDS_PER_PART`, `buildDeck()` och `buildCustomDeck()` i [`src/lib/deck.ts`](../../src/lib/deck.ts).

### B68. Minigames har bara "Nästa" och "Hoppa över"
- **Beslut:** Knapparna "Jag dricker", "Jag vill spara" och "Dra ett utmaningskort" tas bort från minigames. Där finns bara "Nästa" och "Hoppa över". Ersätter B49 och B16 för minigames.
- **Tillägg (av Claude):** Båda knapparna är värdens (se B50) och går vidare till nästa kort. De andra ser "Väntar på att … (värd) trycker nästa…". Servern godkänner inte heller val på minigames.
- **Var i koden:** `canChoose()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `Challenge` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

### B69. Vem som får välja dricka/spara/utmaningskort (genomgång)
- **Beslut:** Tilda bad Claude dubbelkolla vem som får knapparna "Jag svarar", "Jag dricker", "Jag vill spara" och "Dra ett utmaningskort".
- **Tillägg (av Claude):** Genomgången visade att alla spelare fick knapparna på X och Y-kort, fast utmaningen bara gäller två personer. Nu får bara X och Y dem. Reglerna är:
  - **Direkt fråga:** bara den som frågan är till – "Jag svarar!" plus dricka/spara/utmaningskort.
  - **Trivia:** bara den som svarar, och bara efter fel svar (inte "Jag svarar").
  - **Utmaning till en person:** bara den personen, plus "Klar!".
  - **X och Y:** bara de två.
  - **Utmaning för alla och lag:** alla. *(Ersatt av B72: inga val på gruppkort.)*
  - **Alla röstar / Vems är bilden?:** bara de som förlorade röstningen (flest röster, eller gissade fel).
  - **Vems är bilden? (uppladdning):** den hemliga uppladdaren kan välja "Jag vägrar (och dricker)".
  - **Minigames:** ingen (B68).
- **Var i koden:** `canChoose()` i [`src/lib/engine.ts`](../../src/lib/engine.ts).

### B70. Minigames har bara "Nästa"
- **Beslut:** Länken "Hoppa över" tas bort från minigames – det räcker med "Nästa". Ersätter den delen av B68.
- **Var i koden:** `Challenge` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

## 2026-11-05 – Rubriker och fält

### B71. Ingen svart kant på fälten, rubrikerna behåller sitt typsnitt
- **Beslut:** Fälten får inte längre en svart kant runt sig när man skriver. Tilda valde att ta bort den.
- **Alternativ:** Tilda bad först om Knewave på alla rubriker (även i Bygg eget spel) men ändrade sig och ville inte ändra rubrikerna ändå. De är kvar i Glacial Indifference enligt B43.
- **Tillägg (av Claude):** I stället för kanten blir fältet en aning mörkare grönt när man skriver, så det syns vilket fält som är aktivt.
- **Var i koden:** `.input:focus-visible` i [`src/app/globals.css`](../../src/app/globals.css).

## 2026-11-05 – Stör ej och tillgänglig kontrast

### B72. Ny "stör ej"-skärm och kontrast enligt WCAG 2.1 AA
- **Beslut:** Tilda tyckte att "stör ej"-skärmen (gul varningstriangel på en korallröd ruta) inte var snygg och bad Claude göra om den och kontrollera kontrasten i hela spelet enligt WCAG.
- **Beslut:** Raden "Då slipper ni notiser mitt i spelet." ska inte vara med. Tilda ifrågasatte också om månikonen passade G.O.A.T.-temat. Den gjordes om i samma handritade streckstil som smileyn.
- **Tillägg (av Claude):** Ny skärm på cyan bakgrund med en sovande telefon: telefonen är ritad med lösa svarta streck utan fyllning, har slutna ögon, samma vågiga mun som ikonen och Z i Knewave. Rubriken har "stör ej" markerat med gult. Knappen heter fortfarande "Klar". B23 gäller: det är bara en påminnelse.
- **Mätning:** Claude mätte textkontrasten på 46 skärmar i alla delar och lägen (krav 4,5:1 för vanlig text och 3:1 för stor text). Ingen text föll igenom. Fem saker som mätningen inte nådde justerades efter beräkning:
  - Felmeddelandet i formulären var korall text på vitt (3,1:1). Nu svart text med korall kant.
  - Brödtexten på ERROR-skärmen var vit på röd (3,7:1). Nu svart (5,7:1). Själva ordet ERROR är stor text och är kvar vitt.
  - Textfälten (grönt på cyan, 1,3:1) fick en tunn mörk kant (ca 5:1), eftersom ett fälts kant måste synas mot bakgrunden (WCAG 1.4.11). Kanten är inte svart och ändras inte när man skriver. **Ersatt av B74.**
  - Spelare som är offline tonas inte längre ner så mycket (opacitet 0,5 gav under 4,5:1, nu 0,65). `.muted` höjdes från 0,7 till 0,75.
  - Toppytan visar nu också siffran ("Del 1 · 8/15"), så att framsteget inte bara visas med streck.
- **Var i koden:** `StorEj` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx), `.input`, `.error-text`, `.storej`, `.board-row.offline` i [`src/app/globals.css`](../../src/app/globals.css), [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx), `Hud` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

### B73. Alla ikoner och bilder i G.O.A.T.-stil, plus delningsbild
- **Beslut:** Tilda bad Claude gå igenom alla ikoner och bilder så att de passar temat.
- **Tillägg (av Claude):** Korttaggarnas sex ikoner ritades om i samma lösa, handritade streckstil som smileyn (runda ändar, inga fyllningar, lite sneda linjer) och samlades i en gemensam `Icon`-komponent. Emojis byttes mot ritade ikoner: 💼 → portfölj, 👨‍👩‍👧 → vuxen och barn, 🎉 → partyspruta på tillfälle-valen, 🏆 → pokal på slutskärmen och 🐐 → själva smileyn efter "RÄTT!". Emojin 🤫 i texten för bildkort och tecknen ✓ och ✕ är kvar.
- **Tillägg (av Claude):** Delningsbild (`opengraph-image.png`, 1200 × 630) och ikon för mobilens hemskärm (`apple-icon.png`) med smileyn, så att länken ser ut som G.O.A.T. när den delas.
- **Öppen fråga:** `index.html` och `smile.png` i repots rot (B34) används inte av spelet. De är kvar tills Tilda säger till.
- **Var i koden:** `Icon` och `KindTag` i [`src/components/ui.tsx`](../../src/components/ui.tsx), [`src/components/NameForm.tsx`](../../src/components/NameForm.tsx), [`src/components/game/shared.tsx`](../../src/components/game/shared.tsx), [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), [`src/app/opengraph-image.png`](../../src/app/opengraph-image.png), [`src/app/apple-icon.png`](../../src/app/apple-icon.png).

### B74. Ingen kant runt textfälten
- **Beslut:** Textfälten får ingen kant alls, varken vilande eller när man skriver. Tilda ville ta bort den svarta raden runt rutan. Fältet blir en aning mörkare grönt när man skriver.
- **Ersätter:** kanten som lades till i B72.
- **Obs (av Claude):** Utan kant är grönt fält mot cyan bakgrund bara 1,3:1, vilket inte når 3:1 för ett fälts kant (WCAG 1.4.11). Texten ovanför ("Vad heter du?") visar vad fältet är. Vill Tilda ha det strikt kan en kant eller understrykning läggas tillbaka.
- **Var i koden:** `.input` i [`src/app/globals.css`](../../src/app/globals.css).

### B75. Större namn och Knewave på "Del … är klar!"
- **Beslut:** Tilda ville ha större namn och ett annat typsnitt på "Del ett är klar!", "Del två är klar!" och så vidare. Namnet över en direktfråga eller solo-utmaning går från 28 px till upp till 52 px. "Elsas tur" går från mellan till stor rubrik. Bildägarens namn på resultatkortet och namnet på utmaningskortet blev större.
- **Tillägg (av Claude):** Claude valde Knewave för "Del … är klar!", eftersom det är det typsnitt Tilda redan valt för G.O.A.T och namn. Det gäller även slutskärmen ("Del fyra är klar!").
- **Var i koden:** `.heading.name-big` i [`src/app/globals.css`](../../src/app/globals.css), [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx).

### B76. Minigame-rubriken får egen stil
- **Beslut:** Tilda ville att rubriken på minigames (t.ex. "Vattenfall", "Jag har aldrig") skulle skilja sig från regeltexten och kanske få en effekt.
- **Tillägg (av Claude):** Rubriken är större (upp till 48 px), i Knewave, med en vit förskjuten skugga och en liten lutning. Den poppar in när kortet visas. Rörelsen stängs av för den som har "minska rörelse" påslaget.
- **Var i koden:** `.minigame-title` i [`src/app/globals.css`](../../src/app/globals.css), `Challenge` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

## 2026-11-05 – Texter

### B77. "Vad ska vi kalla dig?" i stället för "Vad heter du?"
- **Beslut:** Frågan över namnfältet heter "Vad ska vi kalla dig?" i alla versioner: Skapa, Joina och Bygg eget spel (AW, Familjespel och Fest).
- **Var i koden:** [`src/components/NameForm.tsx`](../../src/components/NameForm.tsx). Alla lägen använder samma formulär, så texten finns på ett ställe.

---

## 2026-11-12 – UX-genomgång med personas

### B71. UX-genomgång och rättning av allt som var fel
- **Beslut:** Tilda bad Claude utvärdera flödet genom att spela som olika personas, och sedan åtgärda allt som var fel.
- **Tillägg (av Claude):** 13 personas i 3 scenarier (förfest, familjespel, AW) på 6 mobilstorlekar, med riktiga klick i webbläsaren. Rättat:
  - **Röstningen stod still** när någon låste mobilen. Nu avgörs röstningen av sig själv när alla som är uppkopplade har röstat, och "Vems är bilden?" hoppas över om den hemliga uppladdaren försvinner. En spelare räknas som borta efter 25 sekunder (förut 45).
  - **Räknaren** kunde visa "4 av 1 har röstat". Nu räknas alla som har röstat.
  - **Samma namn:** en ny person som skrev ett namn som redan fanns tog över den spelarens plats. Nu är namnet upptaget så länge spelaren är uppkopplad ("Kalle är redan med i spelet. Lägg till en bokstav …"). Den som tappat uppkopplingen kan fortfarande komma tillbaka med sitt namn. Ändrar B22.
  - **"Skicka in" syntes inte** vid "Vems är bilden?" – bilden är mindre under röstningen.
  - **Fast i "Egna kort"** när värden startade spelet – nu hoppar man in direkt.
  - **Namn flödade ut** vid oavgjort – de radbryts, och blir alla lika står det "alla dricker!".
  - **Namnen kapades** på slutskärmen – rubriken står nu ovanför namnet.
  - **Ingen bekräftelse** när ett eget kort lagts till – nu står det "✓ Kortet är tillagt – du har skrivit N kort", och "Skriv minst 3 tecken" när texten är för kort.
  - **"1 gissning"** var otydligt – nu "1 gissade på Kalle".
  - **Felmeddelanden** när man tryckte på ett kort som just bytts: "Kortet har redan bytts – kolla skärmen" i stället för "Du kan inte välja just nu".
- **Inte ändrat:** att de som väntar inte ser frågan vid trivia och direkta frågor (Tildas beslut B4). Att man ibland måste scrolla på små mobiler (Spelregler, Egna kort, sista knappen på vissa kort). Att startsidan inte förklarar skillnaden mellan "Skapa ett spel" och "Bygg eget spel".
- **Var i koden:** `housekeeping()` och `addPlayer()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `getView()` i [`src/lib/game-service.ts`](../../src/lib/game-service.ts), [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx), [`src/components/game/shared.tsx`](../../src/components/game/shared.tsx).

### B72. Inga val på gruppkort
- **Beslut:** Knapparna "Vill du hoppa över? / Jag dricker / Jag vill spara / Dra ett utmaningskort" på gruppkort var fel (t.ex. "Den som har flest syskon *delar ut* 2 klunkar" – vad hoppar man över, och vem ska trycka?). Tilda bad Claude åtgärda allt som var fel.
- **Tillägg (av Claude):** Gruppkort och lagkort fungerar nu som minigames: ingen har val, värden trycker Nästa. Kvar med val: solo-utmaningar (personen) och X och Y (de två). Ersätter den delen av B69.
- **Var i koden:** `canChoose()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `Challenge` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

---

## 2026-11-12 – Fler justeringar

### B73. ERROR så fort man har 5 sparade klunkar
- **Beslut:** ERROR-skärmen kommer så fort man når 5/5 sparade klunkar. Blir det 6/5 eller 8/5 i ett enda sparande kommer den också direkt. Ersätter B8:s "fler än 5".
- **Tillägg (av Claude):** Spelreglerna och rutan "Sparade klunkar" säger nu "så fort du har 5 sparade pausas spelet tills du druckit dem".
- **Var i koden:** `pausedPlayers()` i [`src/lib/engine.ts`](../../src/lib/engine.ts).

### B74. Alla ser vad någon valde
- **Beslut:** Väljer någon "Jag dricker" (eller något annat) ska alla andra se det, så att man inte kan fuska.
- **Tillägg (av Claude):** En svart banner högst upp hos alla andra i 6 sekunder, t.ex. "Moa drack 2 klunkar", "Moa sparade 2 klunkar (har 4 sparade)", "Moa drog ett utmaningskort: ”…”", "Moa svarade på frågan", "Moa svarade rätt på trivian! 🧠", "Moa drack sina 5 sparade klunkar". Gäller alla kort och val. I familjespel: "tog 2 minuspoäng". Den som valde ser ingen banner om sig själv.
- **Var i koden:** `logEvent()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `EventBanner` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx).

### B75. Slutskärmen visar topp 3, en ruta per person
- **Beslut:** Slutskärmen visar bara topp 3, och varje person har bara en ruta.
- **Tillägg (av Claude):** 🥇🥈🥉 med flest klunkar överst (i familjespel: minst minuspoäng överst = vinnaren). Det personen vunnit ("Drack mest · Fick flest röster · Flest utmaningar") står i personens ruta i stället för som egna rader. Ersätter priserna och listan från B19/B41.
- **Var i koden:** `Stats` i [`src/components/game/shared.tsx`](../../src/components/game/shared.tsx).

### B76. Mer kaos för varje del
- **Beslut:** Tilda tyckte att man inte märker skillnad mellan delarna. Hon valde: kaoskort i del 3–4, fler klunkar och hårdare regler, en introskärm för varje del, och vildare kortmix i de sista delarna. Valdes bort: nedräkning för att svara och visuellt galnare kort.
- **Tillägg (av Claude):**
  - **Klunkar per kort:** 1, 2, 4, 6 (förut 1, 2, 3, 4). Siffror i utmaningar, minigames och kaoskort ökar med 0, 1, 3, 5 ("2 klunkar" blir 2, 3, 5, 7). Ersätter B6 och B28.
  - **Tak för sparade klunkar:** 5, 4, 3, 2 – når man taket kommer ERROR. Ändrar B73.
  - **Kortmix (10 per del):** del 1: 3 vem, 1 bild, 2 direkt, 2 trivia, 1 utmaning, 1 minigame. Del 2: 3, 1, 2, 1, 2, 1. Del 3: 2 vem, 1 bild, 2 direkt, 3 utmaningar (X och Y och lag först), 1 minigame, 1 kaos. Del 4: 2 vem, 1 direkt, 3 utmaningar, 2 minigames, 2 kaos. Ersätter B67:s mix. I "Bygg eget spel" får de sista delarna ett kaoskort i stället för trivia.
  - **Introskärm** när en del börjar: "Del 1 · Uppvärmning", "Del 2 · Nu kör vi", "Del 3 · Kaos", "Del 4 · Totalt kaos" (sista delen heter alltid Totalt kaos), nedräkning 3-2-1 och "4 klunkar per kort · max 3 sparade". Rubriken skakar i del 3–4. Tryck för att hoppa över.
- **Var i koden:** `SIPS_PER_PART`, `SAVED_CAP` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `PART_MIX` i [`src/lib/deck.ts`](../../src/lib/deck.ts), `PartIntro` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx).

### B77. Kaoskort
- **Tillägg (av Claude):** Ny korttyp "Kaos!" – oväntade händelser för alla ("Lägg alla mobiler i mitten. Den som rör sin först dricker 3 klunkar", "Alla byter plats med personen till vänster. NU!"). Svart kort med gul text som skakar till. Inga val, värden trycker Nästa. 19 vanliga kaoskort (de grova bara i del 4), 6 för AW och 6 alkoholfria för Familjespel. Lagt in i Supabase via connectorn (migreringen `allow_kaos_cards`, 31 nya kort, inga befintliga ändrade).
- **Var i koden:** [`content/kaos.txt`](../../content/kaos.txt), `kaos|` i [`content/aw.txt`](../../content/aw.txt) och [`content/familj.txt`](../../content/familj.txt).

### B78. Klunkar eller poäng i "Bygg eget spel" (**Hur poängen räknas ersatt av B102**)
- **Beslut:** När man bygger ett eget spel med AW eller Fest väljer värden om spelet ska vara om **klunkar** eller **poäng**. Familjespel är som tidigare (alltid minuspoäng).
- **Tillägg (av Claude):**
  - Klunkar är förvalt.
  - Valet visas under "Vilket tillfälle?" när AW eller Fest är valt, och syns i lobbyn ("Bygg eget spel · AW · Poäng").
  - Poäng fungerar som i Familjespel: klunkar blir minuspoäng, det finns ingen spara-knapp (och därmed inget ERROR) och den med minst minuspoäng vinner.
  - I AW och Fest skrivs bara siffrorna på utmaningar, minigames och kaoskort om ("tar 2 klunkar" → "får 2 minuspoäng"). Frågor som "Vem dricker mest?" står kvar.
  - Spelreglerna får en poängversion.
  - Vanligt spel har alltid klunkar.
- **Var i koden:** `scoring` i `GameState` och `usesPoints()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `SCORINGS` i [`src/components/NameForm.tsx`](../../src/components/NameForm.tsx).

---

## 2026-11-12 – Beslut efter UX-genomgången med sex personas

### B79. ERROR är en del av det roliga, slutskärmen visar topp 3 och din plats, startsidan förklarar valen
- **Beslut:** Efter Claudes UX-genomgång (sex personas, nio fynd) svarade Tilda på fyra frågor:
  1. **ERROR är en del av det roliga.** "Jag vill spara"-knappen döljs inte i del 3–4, även om den leder rakt till ERROR. Inget ändras.
  2. **Inget val för alkoholfritt.** Ingen "Jag dricker alkoholfritt" läggs till. Inget ändras.
  3. **Slutskärmen visar bara topp 3 och din plats.**
  4. **Startsidan förklarar de tre valen.** (**Ersatt av B88**)
- **Tillägg (av Claude):**
  - Slutskärmen: topp 3 som förut. Är du med i topp 3 får din ruta en svart ram och märket "Du". Är du inte det kommer en streckad ruta längst ned, "Din plats – Du blev 4:e av 6", med dina klunkar eller minuspoäng. Lika resultat delar plats ("Du blev delad 3:e av 6"). Ordningstalen skrivs på svenska (1:a, 2:a, 3:e, 4:e, 11:e, 21:a).
  - Startsidan: en rad under varje val. "Skapa ett spel: Färdiga kort, klara att köra", "Joina ett spel: Skriv koden du har fått", "Bygg eget spel: Ni skriver korten själva".
- **Inte byggt än:** övriga fynd i genomgången (bannern som täcker toppytan, huvudknappen under kanten på små mobiler, nykter-texten i reglerna, tryckytor och textstorlek, bilder och integritet, lobbyn med många spelare, felmeddelandet vid upptaget namn). Tilda har inte sagt om de ska göras.
- **Var i koden:** `Stats` och `ordinal` i [`src/components/game/shared.tsx`](../../src/components/game/shared.tsx), `Finished` och `Ended` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx), [`src/app/page.tsx`](../../src/app/page.tsx), `.podium`, `.choices` i [`src/app/globals.css`](../../src/app/globals.css).

---

## 2026-11-12 – Kontrast

### B80. Kontrastgenomgång: kant nederst på textfälten och skugga på knapparna i korten
- **Beslut:** Tilda bad Claude gå igenom kontrasten i spelet och valde sedan Claudes rekommendationer: skugga på knapparna i korten och en kant nederst på textfälten.
- **Mätning (av Claude):** 368 textstilar på 77 skärmar (vanligt spel, Familjespel, AW med poäng, ERROR, banner, del-intro, slutskärm) klarar alla kontrastkraven (WCAG 2.1 AA). Det som var svagt var avgränsningen: textfält mot bakgrunden 1,2–1,6 : 1 och gula knappar på grönt eller cyan kort 1,1–1,2 : 1.
- **Tillägg (av Claude):**
  - Textfälten får en mörk kant nederst (insida, 5 px, ca 5 : 1 mot cyan) i stället för ingen kant alls. Det syns som en kant längs undersidan, inte som en ram runt hela fältet. Ersätter B74.
  - Knapparna i korten har skuggan kvar. Den hade tagits bort inne i korten. Skuggan är svag och uppfyller inte 3 : 1, men ger knappen en kant mot kortet.
- **Inte ändrat:** Fältets markering när man skriver är fortfarande bara en aningen mörkare grön. Bläddringsfokus med tangentbord syns på knappar och länkar (webbläsarens ram, 12–19 : 1).
- **Var i koden:** `.input` och `.card .actions .btn` i [`src/app/globals.css`](../../src/app/globals.css).

---

## 2026-11-12 – Egna kort

### B81. Alla korttyper räknas mot de 3 egna korten
- **Beslut:** Man ska kunna gå vidare när man skrivit tre kort, oavsett typ. Det ska till exempel gå att skriva tre kort av samma kategori.
- **Varför:** Tilda hade skrivit tre kort (Vem i rummet?, Direkt fråga och ett minigame) men knappen var fortfarande grå, eftersom minigames inte räknades.
- **Tillägg (av Claude):**
  - Egna minigames räknas nu också mot kravet. Det ändrar Claudes eget tillägg i B54 ("Egna minigames räknas inte till de 3").
  - Typen heter nu bara "Minigame", inte "Minigame (frivilligt)".
- **Var i koden:** `ownCardCount()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `CARD_TYPES` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx).

### B82. Alla ser kortet, utom "Vems är bilden?"
- **Beslut:** Man ska se vilket kort de andra får, så länge det inte är ett "Vems är bilden?"-kort. Ersätter B4 ("kortet visas bara hos den vars tur det är").
- **Tillägg (av Claude):**
  - När det är någon annans tur på en direkt fråga, en trivia eller en utmaning till en person ser de andra samma kort med namnet, men utan knappar.
  - På trivia ser de svarsalternativen. När frågan är besvarad ser de vad som var rätt och fel.
  - Under kortet står vad personen valde, t.ex. "Tuva drack 2 klunkar" eller "Tilda svarade rätt!".
  - Ställningen visas under kortet som förut.
  - Bildkorten är fortfarande hemliga.
- **Var i koden:** `Waiting` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

### B83. Klunkar och minuspoäng räknas även när ingen väljer något (**Vem som får dela ut ersatt av B95**)
- **Beslut:** Tilda märkte att kort som säger att någon får minuspoäng (t.ex. "Den som har lägst batteri i mobilen får 2 minuspoäng") aldrig räknades, eftersom ingen aktivt valde något. På sådana kort ska man välja vem som får poängen.
- **Tillägg (av Claude):**
  - **Gruppkort, lagkort, minigames och kaoskort:** under kortet står "Vem fick 2 minuspoäng?" (eller "Vem fick dricka 2 klunkar?") med alla spelare. Tryck på namnet för att ge personen kortets klunkar eller minuspoäng. Man kan trycka flera gånger, t.ex. i ett minigame, och "−" tar bort en gång.
  - Vem som helst kan trycka. Alla ser det i bannern ("Tuva gav Elsa 2 minuspoäng"), så att ingen kan fuska. Ingen måste få något – värden kan trycka Nästa direkt om kortet inte gällde någon.
  - **Förlorare som inte väljer:** den som förlorar en röstning (Vem i rummet? eller Vems är bilden?) eller svarar fel på trivia, men inte trycker på något innan kortet går vidare, får klunkarna eller minuspoängen automatiskt.
  - Gäller både klunkar och poäng.
- **Inte byggt:** regler som gäller flera kort ("Ny regel! … de kommande 5 korten") kan bara registreras på kortet där regeln kom.
- **Var i koden:** `canTake()`, `autoDrink()` och åtgärderna `take`/`untake` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `TakeButtons` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), `.take-*` i [`src/app/globals.css`](../../src/app/globals.css).

---

## 2026-11-12 – Bildkort

### B84. "Jag vägrar" är en knapp, och valen kommer efteråt
- **Beslut:** "Jag vägrar" på "Vems är bilden?" ska vara en knapp i samma gula stil som alla andra knappar, inte en länk.
- **Beslut:** När man trycker på den ska man få upp valen: dricka eller ta minuspoäng, spara och dra ett utmaningskort (som på andra kort). Tilda ville först att straffet inte skulle upprepas efteråt, och förtydligade sedan att valen ska komma upp.
- **Tillägg (av Claude):** Claude tolkade första önskemålet som att straffet skulle tas direkt och byggde det, men det ersattes av detta. Knappen heter nu bara "Jag vägrar". Texten "(och dricker 1 klunk)" togs bort ur knappen, eftersom valen kommer efteråt och texten annars nämnde straffet två gånger. Resultatkortet och valen är oförändrade.
- **Obs (av Claude):** Om spelaren inte väljer något efter "Jag vägrar" får hen klunkarna automatiskt när någon trycker Nästa, enligt B83.
- **Var i koden:** `PhotoUpload` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

### B85. Alltid 4 delar i alla typer av spel
- **Beslut:** Alla spel har 4 delar: vanliga spel och "Bygg eget spel" med AW, Familjespel och Fest. Ersätter B57 och antalet delar i B62.
- **Varför:** I "Bygg eget spel" berodde antalet delar på hur många egna kort som skrivits (7 per del, minst 2 delar). Skrev få personer bara 3 kort var blev det 2 delar, så kaoset i del 3–4 kom aldrig.
- **Tillägg (av Claude):**
  - De egna korten sprids över alla fyra delarna. Resten av varje del fylls med förvalda kort för tillfället, upp till 10 kort.
  - Del 1–4 blir vildare som i vanliga spel: trivia i del 1–2, kaoskort i del 3–4, och klunkarna och sparataket ändras per del.
  - Har spelarna skrivit fler än 28 kort blir delarna längre än 10 kort, eftersom alla egna kort alltid kommer med.
  - Spelreglerna säger "4 delar" även i eget spel.
- **Var i koden:** `buildCustomDeck()` i [`src/lib/deck.ts`](../../src/lib/deck.ts), `Regler` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx).

---

## 2026-11-12 – Arbetssätt

### B86. Alla jobbar i en egen gren och slår ihop via pull request
- **Beslut:** Ny regel: alla jobbar i en egen gren och slår ihop via pull request, eller så skriver bara en session i beslutsloggen åt gången.
- **Varför:** Två sessioner pushade till `main` samtidigt och tog samma beslutsnummer två gånger (B79 och B84).
- **Tillägg (av Claude):**
  - Regeln står i CLAUDE.md, så att alla Claude-sessioner följer den.
  - Ingen pushar direkt till `main` längre.
  - Innan en pull request öppnas hämtar man senaste `main`, lägger sin gren ovanpå och kör testerna.
  - Har någon annan tagit samma beslutsnummer byter man till nästa lediga.
- **Var i koden:** [`CLAUDE.md`](../../CLAUDE.md).
## 2026-11-12 – Spelreglerna

### B87. Kortare spelregler med en egen version för varje typ av spel
- **Beslut:** Tilda ville se över spelreglerna för alla typer av spel. De var cirka 130 ord, nästan likadana i alla lägen, och många läste dem inte.
- **Tillägg (av Claude):**
  - Reglerna är nu en kort rad i lägets ton och tre numrerade punkter med en fetstilt rubrik var.
  - Det blir cirka 40–45 ord, och allt får plats på en liten mobil (iPhone SE) utan att man scrollar.
  - Det finns fem versioner:
    - **Vanligt spel och Fest med klunkar:** "Börjar oskyldigt. Slutar i fullständigt kaos." 1. Ett kort i taget (4 delar, vildare för varje del). 2. Vill du inte? (drick, spara eller dra ett utmaningskort). 3. Spara klunkar (max 5, sedan 4, 3 och 2, fullt = ERROR).
    - **AW med klunkar:** samma punkter, men introt "AW-versionen: lugnare frågor, samma kaos i slutet."
    - **AW och Fest med poäng:** "I kväll spelar ni om poäng" (AW: "AW – i kväll spelar ni om poäng."). Punkt 2 blir minuspoäng eller utmaningskort, och punkt 3 blir "Minst vinner".
    - **Familjespel:** "G.O.A.T. för hela familjen – utan alkohol." "Lite svårare" i stället för "vildare", plus minuspoäng och Minst vinner.
  - I "Bygg eget spel" säger punkt 1 "Era egna kort blandas in."
  - Borttaget: "Är du nykter? Tråkigt." och "Det här är ett dryckesspel, inte en sparbank". Det var också ett av fynden i UX-genomgången (B79).
- **Var i koden:** `rulesFor()` och `Regler` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx), `.rules` i [`src/app/globals.css`](../../src/app/globals.css).

### B88. Inga små texter under knapparna på startsidan
- **Beslut:** Tilda ville ta bort de små texterna under de tre knapparna på startsidan ("Färdiga kort, klara att köra", "Skriv koden du har fått" och "Ni skriver korten själva"). Ersätter punkt 4 i B79.
- **Var i koden:** [`src/app/page.tsx`](../../src/app/page.tsx), `.choices` i [`src/app/globals.css`](../../src/app/globals.css).

### B89. Spelreglerna: läs ditt kort högt
- **Beslut:** Spelreglerna ska säga att man läser sitt kort högt, så länge det inte står något annat på kortet.
- **Tillägg (av Claude):** Det är en ny första punkt, "Läs högt – Läs ditt kort högt för alla – om det inte står något annat.", i alla fem versionerna av reglerna. Reglerna har nu fyra punkter och får fortfarande plats på en iPhone SE. Ändrar B87.
- **Var i koden:** `rulesFor()` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx).

---

## 2026-11-12 – Inför AW med kollegor

### B90. AW stegrar lugnare (**Max antal klunkar ändrat av B93**)
- **Beslut:** I AW ska det inte bli lika mycket att dricka mot slutet. Det gäller AW-versionen i "Bygg eget spel". Fest och vanligt spel är som förut.
- **Alternativ:** samma stegring i alla lägen · spela AW med poäng i stället.
- **Varför:** I ett testspel med fem kollegor drack den som drack mest 71 klunkar, och korten i del 4 sa 6–7 klunkar.
- **Tillägg (av Claude):**
  - AW har 1, 2, 3 och 3 klunkar per kort i del 1–4, i stället för 1, 2, 4 och 6.
  - Siffrorna på utmaningar, minigames och kaoskort ökar med som mest 2 (0, +1, +2, +2), i stället för +5.
  - Sparataket är oförändrat: 5, 4, 3, 2.
  - Gäller AW med både klunkar och poäng.
  - I ett nytt testspel blev det som mest 5 klunkar på ett kort och 52 klunkar för den som drack mest.
- **Var i koden:** `AW_SIPS_PER_PART`, `sipsForPart()` och `scaleSips()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `PartIntro` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx).

### B91. En notis i taget
- **Beslut:** Notiserna högst upp ("Tilda gav Johan 6 klunkar") visas en i taget och kortare tid, så att de inte täcker kortet.
- **Alternativ:** flytta dem längst ned · lämna som det är.
- **Tillägg (av Claude):**
  - Bara den senaste notisen syns, med mindre text, i 4 sekunder i stället för 6. Tidigare kunde tre ligga staplade i 6 sekunder.
  - Kommer flera samtidigt står det "+1 till" efter texten.
  - Rättar också ett fel: när notiser kom tätt kunde en notis bli kvar, eftersom tidtagningen nollställdes.
- **Var i koden:** `EventBanner` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx), `.event-banner` i [`src/app/globals.css`](../../src/app/globals.css).

### B92. Inga privata bilder i AW
- **Beslut:** AW-korten som ber kollegor visa privata saker ur mobilen byts ut.
- **Tillägg (av Claude):**
  - "Ladda upp den senaste skärmdumpen du tog" → "Ladda upp en bild från en konsert, match eller annat evenemang du har varit på."
  - "Ladda upp den 10:e senaste bilden i din kamerarulle" → "Ladda upp en bild från i somras."
  - "Ladda upp den äldsta bilden du har i mobilen" → "Ladda upp en bild på något du har lagat eller bakat."
  - Utmaningen "Visa den senaste skärmdumpen du tog" → "Visa din favoritbild från i somras och berätta om den."
  - De fyra korten är uppdaterade direkt i Supabase via connectorn (bara de fyra raderna ändrades). Familjespel och vanligt spel är inte ändrade.
- **Var i koden:** [`content/aw.txt`](../../content/aw.txt), [`supabase/seed.sql`](../../supabase/seed.sql).

### B93. Max 4 klunkar på ett kort i AW
- **Beslut:** I AW ska det vara som mest 4 klunkar på ett kort.
- **Tillägg (av Claude):**
  - Alla siffror före "klunk" eller "minuspoäng" stoppas vid 4 i AW. Det gäller förvalda kort, utmaningskort man drar, minigames, kaoskort och spelarnas egna kort (t.ex. "Alla tar 10 klunkar" blir "Alla tar 4 klunkar").
  - Vanliga kort ger redan som mest 3 klunkar per kort (B90).
  - Fest och vanligt spel är oförändrade.
  - Testerna kontrollerar att inget AW-kort har mer än 4.
- **Var i koden:** `AW_MAX_SIPS` och `scaleSips()` i [`src/lib/engine.ts`](../../src/lib/engine.ts).

---

## 2026-11-24 – Efter första riktiga spelet (sju spelare, AW med poäng)

### B94. Spelledare på minigames, kaoskort och gruppkort
- **Beslut:** Minigames och utmaningar för alla ska riktas till en person, t.ex. "Sabina! Byt namn med personen till vänster". Är det lekar där alla är med ska någon vara spelledare, så att det blir struktur.
- **Tillägg (av Claude):**
  - Den som drog kortet blir spelledare. Kortet visar "Spelledare Sabina!", eller "Spelledare Du!" hos den som är spelledare.
  - Spelledaren läser kortet och leder leken.
  - Spelledaren kan också trycka Nästa, inte bara värden.
  - Gäller minigames, kaoskort, utmaningar för alla och lagkort.
- **Var i koden:** `isLeaderCard()` och `canPressNext()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `Challenge` och `NextButton` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

### B95. Bara spelledaren och värden delar ut klunkar och poäng
- **Beslut:** Bara spelledaren och värden får dela ut klunkar eller poäng på kort där flera kan få dem. Ersätter "vem som helst kan trycka" i B83.
- **Varför:** När alla kunde ge alla poäng blev det kaos.
- **Alternativ:** bara värden · alla, som förut.
- **Tillägg (av Claude):**
  - Alla andra ser vem som fått något ("PH +4 · Sabbe +2") och kan inte trycka. Servern stoppar också försök.
  - Är värden borta längre än 25 sekunder kan vem som helst dela ut, så att spelet inte fastnar.
- **Var i koden:** `canGive()`, `canTake()` och `isTakeCard()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `GiveList` i [`src/components/game/shared.tsx`](../../src/components/game/shared.tsx).

### B96. Regelkoll när delen är slut (**Ersatt av B106**)
- **Beslut:** Regler som gäller en stund ("byt namn resten av delen", "de kommande 5 korten") räknas i en regelkoll när delen är slut, inte direkt på kortet.
- **Varför:** Det blev konstigt när kortet sa "resten av delen" men man skulle dela ut poäng direkt, och det var oklart hur länge regeln gällde.
- **Alternativ:** poäng direkt, men regeln syns · ta bort sådana kort.
- **Tillägg (av Claude):**
  - Kortet säger "Regeln gäller resten av delen" (eller "de kommande korten") och att den räknas i regelkollen.
  - Så länge regeln gäller syns den under toppytan, t.ex. "Frågemästaren · 5 kort till" eller "Kaos · resten av delen".
  - När delen är slut finns rutan "Regelkoll" på "Del ett är klar!" (och på slutskärmen efter del 4). Där trycker spelledaren för regeln eller värden på vilka som bröt den ("Vem bröt regeln?"), med "−" för att ångra.
  - Reglerna försvinner när nästa del börjar.
- **Var i koden:** `ActiveRule` i [`src/lib/types.ts`](../../src/lib/types.ts), `isLastingRule()`, `deal()` och åtgärderna `rule_take`/`rule_untake` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `RuleCheck` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx), `ActiveRules` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx).

### B97. "Dricker" står kvar i AW och Fest med poäng
- **Tillägg (av Claude):** I AW och Fest med poäng skrevs "Den som dricker med höger" om till "Den som får minuspoäng med höger" (Vänsterhanden). Nu byts bara siffror med klunkar ut mot poäng. Ordet "dricker" står kvar, eftersom man fortfarande dricker där. Familjespel skriver om allt som förut.
- **Var i koden:** `familyText()` i [`src/lib/engine.ts`](../../src/lib/engine.ts).

### B98. ERROR syns hos alla, och prickarna för röster fylls på i ordning
- **Beslut:** ERROR syntes inte på allas skärmar, och prickarna för röster fylldes inte i ordning. Båda ska rättas.
- **Tillägg (av Claude):**
  - **ERROR:** det fanns två orsaker.
    - Utmaningskortet låg i samma lager och kunde täcka ERROR. Nu ligger ERROR alltid överst.
    - Drack personen direkt hann ERROR försvinna innan de andras mobiler hämtade läget. Nu sparas ERROR som en händelse, och alla ser ERROR i minst 4 sekunder ("OVVE SPARADE FÖR MÅNGA KLUNKAR – OCH HAR DRUCKIT DEM!").
    - Sjunker sparataket vid ny del och någon då har för många, får också det en ERROR-händelse.
  - **Prickarna:** varje prick hörde till en bestämd spelare, så fyllda och tomma blandades. Nu kommer de fyllda först.
- **Var i koden:** `PauseOverlay` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx), `logEvent()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `VoteCard` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), `.overlay.solid-error` i [`src/app/globals.css`](../../src/app/globals.css).

### B99. Ställningslistan: ledaren överst och kortare med många spelare
- **Tillägg (av Claude):**
  - Med poäng leder den som har minst, så den personen står nu överst. Tidigare stod flest minuspoäng överst.
  - Med fler än 5 spelare blir raderna lägre, så att sidan inte behöver scrolla lika mycket. När den scrollade hamnade toppytan under mobilens klocka.
- **Var i koden:** `Board` i [`src/components/game/shared.tsx`](../../src/components/game/shared.tsx), `.board.compact` i [`src/app/globals.css`](../../src/app/globals.css).

### B100. Ingen pensionstext när personen redan har druckit (**Ersatt av B101**)
- **Beslut:** När ERROR visas för att någon redan har druckit ska texten "DET HÄR ÄR INTE DITT PENSIONSSPARANDE!" inte vara med. Den passar bara medan personen fortfarande har klunkarna sparade.
- **Tillägg (av Claude):** Den korta ERROR-skärmen (4 sekunder) visar nu bara "ERROR – OVVE SPARADE FÖR MÅNGA KLUNKAR – OCH HAR DRUCKIT DEM!". Den vanliga ERROR-skärmen, medan personen inte har druckit än, är oförändrad. Ändrar B98.
- **Var i koden:** `PauseOverlay` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx).

### B101. Grön skärm när någon dricker sitt straff
- **Beslut:** Det ska bli större och tydligare när någon dricker efter ERROR. Det blir en grön skärm med texten "XXX sparade för mycket, nu dricker XXX sitt straff". Ersätter den korta röda ERROR-skärmen i B98 och B100.
- **Tillägg (av Claude):**
  - När personen trycker "Jag har druckit" ser alla i 4 sekunder: **SKÅL!** OVVE SPARADE FÖR MYCKET – NU DRICKER OVVE SITT STRAFF: 4 KLUNKAR!
  - Personen själv ser "DU SPARADE FÖR MYCKET – NU DRICKER DU DITT STRAFF".
  - Även de som missade den röda ERROR-skärmen ser den gröna, eftersom den sparas som en händelse.
  - Claude använder namnet i stället för "han", eftersom spelet inte vet vilket pronomen spelarna har.
  - Den vanliga röda ERROR-skärmen, medan personen inte har druckit än, är oförändrad.
- **Var i koden:** `PauseOverlay` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx), `drink_saved` och `logEvent()` (händelsen `punish`) i [`src/lib/engine.ts`](../../src/lib/engine.ts), `.overlay.solid-punish` i [`src/app/globals.css`](../../src/app/globals.css).

### B102. Pluspoäng: flest poäng vinner
- **Beslut:** Minuspoäng förvirrade spelarna. Familjespel och AW/Fest med poäng använder i stället **pluspoäng**, och flest poäng vinner (alternativ A). Den som får flest röster på "Vem i rummet?" förlorar poäng. Vägrar man får man 0 poäng.
- **Alternativ:** straffpoäng där minst vinner (som golf) · alla börjar med poäng och tappar dem. För Vem i rummet?: inga poäng, eller att den med flest röster vinner poäng. För att vägra: att man förlorar poängen.
- **Varför:** "Minuspoäng" och "minst vinner" var svårt att förstå mitt i spelet.
- **Tillägg (av Claude):**
  - Kortet är värt lika mycket som klunkarna skulle ha varit, och värdet ökar per del.
  - **Får poäng:**
    - "Jag svarar! +2" på direkta frågor.
    - Rätt svar på trivia.
    - "Klar! +2" på utmaningar till en person.
    - "Vi gjorde den! +2" på X och Y.
    - Ett utmaningskort som man gör.
    - Alla som gissar rätt på "Vems är bilden?". Gissar ingen rätt får ägaren poängen, eftersom hen lurade alla.
  - **Förlorar poäng:**
    - Den som får flest röster på "Vem i rummet?".
    - Den spelledaren eller värden trycker på, på gruppkort, minigames och kaoskort ("Vem förlorade 2 poäng?").
    - Den som bröt en regel i regelkollen.
  - **0 poäng:** "Hoppa över (0 poäng)", att vägra ladda upp en bild och fel svar på trivia (då kan man dra ett utmaningskort och ändå få poäng).
  - Efter röstningar finns inga val. Poängen delas ut direkt.
  - Korttexterna skrivs om:
    - "får 2 minuspoäng" och "tar 2 klunkar" blir "förlorar 2 poäng".
    - "delar ut 2 klunkar" blir "väljer någon som förlorar 2 poäng".
  - Poängen kan bli under noll.
  - Toppen visar "POÄNG 18".
  - Ställningslistan och slutskärmen har flest poäng överst, och "Vinnare" (eller "Delad vinnare" vid lika).
  - Spelreglerna har punkterna "Samla poäng" och "Flest vinner".
  - Ingen spara-knapp och inget ERROR, som förut.
  - Ändrat också i valet "Poäng" när man skapar spelet, Familjespel-texten, korttypernas förklaringar i Familjespel och användarvillkoren.
- **Var i koden:** `Player.points` i [`src/lib/types.ts`](../../src/lib/types.ts), `pointsText()`, `addPoints()`, `resolveVotes()`, `choose`, `trivia_answer`, `dismiss_overlay`, `next`, `take` och `rule_take` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `sipsText`, `choiceText`, `ChoiceButtons`, `Board`, `Stats` och `GiveList` i [`src/components/game/shared.tsx`](../../src/components/game/shared.tsx), `Hud`, `Direct`, `Trivia`, `Challenge` och `ResultCard` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), `rulesFor()` och `FAMILY_TYPE_TEXT` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx), `SCORINGS` i [`src/components/NameForm.tsx`](../../src/components/NameForm.tsx).

### B103. Buggar från persona-testet (**Flytande Fortsätt ersatt av B104**)
- **Beslut:** Tilda bad Claude spela spelet med olika personas och leta buggar.
- **Tillägg (av Claude):**
  - Claude spelade tre hela spel i riktiga webbläsare: AW med klunkar, Familjespel med pluspoäng och vanligt spel. Sex personas på olika mobiler var med: värd, sparare, utmanare, vägrare, en som alltid röstar på samma, en som laddar om sidan mitt i och en som kommer in sent.
  - Inga fel i webbläsaren, inga "undefined"/"NaN" och inga dryckesord i Familjespel. Spelet tog slut ordentligt i alla tre.
  - Det här rättades:
    - **Regelkollens kort** var grönt på grön bakgrund och såg nästan genomskinligt ut. Nu är det vitt med grå namnknappar.
    - **"Fortsätt spela"** (och "Börja om!") hamnade långt ner när regelkollen gjorde sidan lång. Nu flyter knappen längst ner på skärmen när det finns en regelkoll.
    - **Fel felmeddelande när två trycker Nästa samtidigt:** det stod "Bara värden kan gå vidare på gruppkort" fast kortet bara hade bytts. Nu skickar mobilen med vilket kort den såg, och servern svarar "Kortet har redan bytts – kolla skärmen".
    - **Poängtexter:** några kort blev konstiga med poäng, t.ex. "tar hen 4 poäng", "dricker du 2 poäng" och "måste dricka 3 poäng". Nu står det "förlorar hen 4 poäng", "förlora 3 poäng" och "ta 3 poäng från andra". Ett test går igenom alla kort.
- **Inte ändrat:** Med många spelare hamnar valknapparna ("Jag dricker …", "Dra ett utmaningskort") ibland under kanten även på en iPhone 13, så man får scrolla. I testet med pluspoäng hade flera spelare minus i slutet, eftersom straff på gruppkort och röstningar ofta drar mer än man hinner samla. Tilda har inte tagit ställning till någon av dem.
- **Var i koden:** `next` (seq) i [`src/lib/engine.ts`](../../src/lib/engine.ts) och [`src/lib/types.ts`](../../src/lib/types.ts), `pointsText()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `PartEnd` och `Finished` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx), `.rule-check-card` och `.part-end-actions` i [`src/app/globals.css`](../../src/app/globals.css).

---

## 2026-11-26 – Knappar och etiketter

### B104. Fast knappfält längst ned, och etiketten "Spelledare" syns
- **Beslut:** Efter Claudes UX-genomgång (omgång två) bestämde Tilda tre saker:
  1. "Avsluta" ska inte gömmas bakom "Fortsätt spela". Båda knapparna ligger i samma fasta fält längst ned.
  2. Textfärgen på etiketten "Spelledare" sätts uttryckligen till svart.
  3. Kortets huvudknapp ligger i samma fasta knappfält, och kortet skrollar bakom. Det löser också de skärmar där knappen hamnade under kanten på små mobiler.
- **Varför:** I mätningen låg den flytande "Fortsätt spela" (768–828 px) över "Avsluta" (760–820 px) även längst ned, så värden kunde inte avsluta spelet när regelkollen gjorde sidan lång. Etiketten "Spelledare" var vit text på vit pill (1 : 1) på svarta kaoskort. På 360×640 låg huvudknappen under kanten på 15 av 39 skärmar.
- **Tillägg (av Claude):**
  - Ett nytt knappfält (`ActionBar`) som sitter fast längst ned med en nedtonad kant mot innehållet. Det används på korten (Nästa och Klar!), "Del … är klar!" (Fortsätt spela och Avsluta), slutskärmen (Börja om! och Avsluta), lobbyn (Nästa), Spelregler, selfiesidan, Egna kort och "Är ni redo?" (Starta spelet).
  - Det ersätter den flytande knappen från B103.
  - Valen inne i korten ("Jag dricker …", "Jag vill spara …") ligger kvar i kortet och skrollar med det. De är inte kortets huvudknapp.
  - Mätt på 360×640 och 390×844: alla huvudknappar ligger inom skärmen, "Fortsätt spela" och "Avsluta" överlappar inte, och etiketten är svart på vit.
- **Inte ändrat:** Stör ej-skärmen, namnformuläret och den lilla "Hoppa över"-länken på selfiesidan. Valknapparna inne i korten kan fortfarande hamna under kanten på en liten mobil.
- **Var i koden:** `ActionBar` i [`src/components/ui.tsx`](../../src/components/ui.tsx), `.action-bar` och `.chip` i [`src/app/globals.css`](../../src/app/globals.css), `PartEnd` och `Finished` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx), `CardScreen` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), [`src/components/game/Lobby.tsx`](../../src/components/game/Lobby.tsx) och [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx).
## 2026-11-26 – Svar på Claudes frågor

### B105. Positiva frågor ger poäng, och några saker får vara som de är
- **Beslut:**
  1. Minus är en del av det roliga. Straffen är lika stora som vinsterna.
  2. "Klar!" på en utmaning fungerar som idag: man trycker själv.
  3. Positiva frågor ska ge positiva poäng.
  4. Det räcker att värden ser vem spelledaren är. Ingen påminnelse.
  6. Fest är bra som det är.
- **Tillägg (av Claude):**
  - **Positiva "Vem i rummet?"-frågor:** med poäng får den som får flest röster poäng i stället för att förlora ("fick flest röster – och får +2 poäng"). Med klunkar är allt som förut.
  - Claude har valt ut 28 positiva frågor:
    - 6 vanliga, t.ex. "Vem kommer att starta ett eget framgångsrikt företag?".
    - 9 för AW, t.ex. "Vem bakar godast till fikat?" och "Vem blir VD först?".
    - 13 för Familjespel, t.ex. "Vem har bäst humor?".
  - Övriga frågor är negativa eller neutrala och gör att man förlorar poäng.
  - I textfilerna markeras de med `+kategori|` (vanliga) och `vem+|` (AW och Familjespel).
  - Skriver man ett eget "Vem i rummet?"-kort i ett poängspel väljer man "Dåligt – förlorar poäng" eller "Bra – får poäng".
  - Databasen har fått kolumnen `positive`. Den är tillagd i Supabase via connectorn (migreringen `add_positive_vem`, 28 kort markerade, inget borttaget).
- **Var i koden:** `positive` i [`src/lib/types.ts`](../../src/lib/types.ts), [`src/lib/content.ts`](../../src/lib/content.ts) och [`src/lib/deck.ts`](../../src/lib/deck.ts), `resolveVotes()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `ResultCard` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), `EgnaKort` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx), [`supabase/schema.sql`](../../supabase/schema.sql), [`content/`](../../content/).

### B106. Regelkollen kommer när som helst
- **Beslut:** Regelkort kan komma när som helst i spelet. Regelkollen för regeln ska också komma när som helst: inte alltid efter ett visst antal kort, och inte alltid i slutet av delen eller spelet. Ersätter B96.
- **Tillägg (av Claude):**
  - När ett regelkort dras läggs ett **"Regelkoll!"-kort** in 2–6 kort senare, slumpat. Det kan hamna i nästa del.
  - Korttexten säger inte längre hur länge regeln gäller. "Resten av delen" och "de kommande 5 korten" byts mot "tills regelkollen dyker upp", och under kortet står "det kan dröja några kort, ingen vet när".
  - Så länge regeln gäller syns "Regel: Frågemästaren" under toppytan.
  - På regelkoll-kortet trycker spelledaren för regeln eller värden på dem som bröt den. Sedan trycker hen Nästa, och regeln slutar gälla.
  - Hinner spelet ta slut innan regelkollen kommer görs den på slutskärmen.
  - Räknaren visar regelkoll-kortet också, t.ex. "5/11".
- **Var i koden:** `untilCheck()`, `scheduleCheck()`, `deal()` och `next` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `RuleCheckCard` och `ActiveRules` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), `RuleCheck` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx).

### B107. Allt ryms på skärmen utan att man scrollar
- **Beslut:** Allt ska rymmas på skärmen utan att man behöver scrolla. Det bygger på det fasta knappfältet i B104: knappfältet räknas in, så inget hamnar bakom det. Lobbyn är ett undantag: är det många deltagare får värden scrolla för att trycka på Starta.
- **Tillägg (av Claude):**
  - Inne i korten är avstånden kortare och knapparna lägre.
  - "Vem fick …?" och "Vem bröt regeln?" visar namnen i två kolumner.
  - Röstresultat och val visas som korta etiketter bredvid varandra.
  - När man väntar på någon annan visas ställningen som en rad med namn och siffror i stället för en lång lista.
  - Blir en skärm ändå för hög krymps den automatiskt tills den får plats (som minst 60 %).
  - Testat med personas på den yta som syns i Safari på iPhone 13 (390×664) och iPhone SE (375×553) i AW, Familjespel och vanligt spel: ingen skärm behövde scrollas. Ett par skärmar krymptes till cirka 73 % på iPhone SE.
  - Undantag utöver lobbyn: formulären där man skriver ("Skapa", "Joina", "Skriv dina kort") och användarvillkoren. Där kommer tangentbordet upp och täcker ändå halva skärmen, och text i krympta textfält får iPhone att zooma.
- **Var i koden:** `Screen` i [`src/components/ui.tsx`](../../src/components/ui.tsx), `Board` (`mini`) i [`src/components/game/shared.tsx`](../../src/components/game/shared.tsx), "Allt ska rymmas" i [`src/app/globals.css`](../../src/app/globals.css).

### B108. "Börja om!" tar nya kort
- **Beslut:** När man trycker "Börja om!" ska spelet undvika kort som redan har varit med i samma spel, tills de tar slut.
- **Varför:** Varje ny omgång blandade en ny kortlek, men spelet kom inte ihåg vad man redan hade haft. Minigames (11 st) och "Vems är bilden?" (8 st) kom därför ofta igen redan i andra omgången.
- **Tillägg (av Claude):**
  - Spelet sparar vilka förvalda kort som har varit med (`playedIds`). Vid "Börja om!" byggs den nya kortleken av kort som inte har varit med.
  - Har en sort tagit slut, dvs. det finns färre oanvända kort kvar än förra omgången behövde, får den sortens kort komma igen från början. Det gäller per sort och tillfälle, t.ex. AW:s minigames.
  - Egna kort och utmaningskortet man drar räknas inte.
  - Listan skickas inte till mobilerna.
  - Testat med tolv omgångar i rad i vanligt spel, AW, Familjespel och Fest. I andra omgången kommer ingen "Vem i rummet?", utmaning eller trivia igen.
- **Var i koden:** `freshDeck()` och `presetIds()` i [`src/lib/deck.ts`](../../src/lib/deck.ts), `startPlaying()` och `toPublic()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `performAction()` i [`src/lib/game-service.ts`](../../src/lib/game-service.ts).
### B109. Skärmen "Korten" efter spelreglerna
- **Beslut:** Efter spelreglerna kommer en skärm som förklarar korten. Den ska vara kort och tydlig, så att alla förstår.
- **Tillägg (av Claude):**
  - Tilda skrev "bortförklaringar". Claude tolkade det som förklaringar av korttyperna.
  - Skärmen heter **KORTEN** och har en rad per korttyp, med samma ikon som i spelet och en mening var:
    - Vem i rummet?
    - Direkt fråga
    - Trivia
    - Utmaning
    - Minigame
    - Kaos!
    - Vems är bilden?
    - Regelkoll
  - Texterna följer spelläget: med klunkar t.ex. "En fråga till dig. Svara – eller drick.", med poäng "En fråga till dig. Svara och få poäng.".
  - Ordningen i introt är nu: Stör ej → Spelregler → Korten → Selfie → Egna kort.
  - Testat på Safari-ytan för iPhone SE och iPhone 13: skärmen ryms utan att man scrollar.
- **Var i koden:** `Korten` och `kortTexter()` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx), `.kort-*` i [`src/app/globals.css`](../../src/app/globals.css).

### B110. Skärmen "Korten" är rosa (**Färgerna ersatta av B111**)
- **Beslut:** Skärmen "Korten" (B109) ska ha rosa färg.
- **Tillägg (av Claude):** Det är en ny färg i paletten, `--pink` (#ff9ed2). Bakgrunden är rosa och kortet med förklaringarna är grönt som förut. Färgen används bara på den här skärmen.
- **Var i koden:** `--pink` och `.screen.pink` i [`src/app/globals.css`](../../src/app/globals.css), `Color` i [`src/components/ui.tsx`](../../src/components/ui.tsx), `Korten` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx).

### B111. "Korten": rosalila bakgrund och ljusrosa kort (**Färgerna ersatta av B112**)
- **Beslut:** Skärmen "Korten" ska ha en rosa/lila bakgrund och en annan rosa på kortet där texten ligger. Kontrasten ska vara bra. Ersätter färgerna i B110.
- **Tillägg (av Claude):**
  - Bakgrunden är rosalila (`--pink`, #cf9bff) och kortet ljusrosa (`--pink-light`, #ffd6ec).
  - Kontrast:
    - Svart text på kortet: 16 : 1.
    - Svart rubrik på bakgrunden: 9,8 : 1.
    - Ikonerna är vita på svart.
    - Kortet mot bakgrunden: 1,6 : 1, och kortet har skugga. Det är mer än de andra skärmarna, där t.ex. grönt kort på gult är cirka 1,1 : 1.
- **Var i koden:** `--pink`, `--pink-light`, `.screen.pink` och `.card.pink` i [`src/app/globals.css`](../../src/app/globals.css), `Korten` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx).

### B112. "Korten": knallrosa bakgrund och ljusare rosa kort
- **Beslut:** Skärmen "Korten" ska ha en mer knallrosa bakgrund och en ljusare rosa som kortfärg. Ersätter färgerna i B111.
- **Tillägg (av Claude):**
  - Bakgrunden är knallrosa (`--pink`, #ff4fb8) och kortet ljust rosa (`--pink-light`, #ffe0f1).
  - Kontrast:
    - Svart text på kortet: 17 : 1.
    - Svart rubrik på bakgrunden: 7,1 : 1.
    - Ikonerna är vita på svart (21 : 1).
    - Kortet mot bakgrunden: 2,4 : 1.
- **Var i koden:** `--pink` och `--pink-light` i [`src/app/globals.css`](../../src/app/globals.css).

### B113. "Korten" har rubriken i det andra typsnittet
- **Beslut:** Rubriken på skärmen "Korten" ska vara i det andra typsnittet.
- **Tillägg (av Claude):** Rubriken använder Knewave, samma typsnitt som "Del ett är klar!" och minigamenas namn. Den skrivs "Korten" med vit skugga mot den knallrosa bakgrunden.
- **Var i koden:** `Korten` i [`src/components/game/Intro.tsx`](../../src/components/game/Intro.tsx), `.kort-title` i [`src/app/globals.css`](../../src/app/globals.css).

### B114. Större rubrik på "Korten"
- **Beslut:** Texten "Korten" ska vara större.
- **Tillägg (av Claude):** Rubriken är cirka 70 px på en iPhone 13 (`clamp(60px, 18vw, 88px)`). Tidigare var den cirka 47 px. Skärmen ryms fortfarande utan att man scrollar.
- **Var i koden:** `.display.kort-title` i [`src/app/globals.css`](../../src/app/globals.css).

### B115. Introt för en ny del fastnade
- **Tillägg (av Claude):** När Claude tog skärmbilder av hela spelet hittades en bugg. Trycktes Nästa inom cirka 3 sekunder efter att en ny del började, avbröts nedräkningen (3-2-1). Introt ("Del 1 Uppvärmning 2") låg då kvar och täckte skärmen tills någon tryckte på det. Nu går nedräkningen alltid klart och introt försvinner av sig självt.
- **Var i koden:** `PartIntro` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx).
### B116. Ingen spelledare på utmaningar för alla – värden delar ut
- **Beslut:** Utmaningar för alla (t.ex. "Den som senast var på bio delar ut 2 klunkar") ska inte ha någon spelledare. Det är värden som markerar vilka som får straff. Ändrar B94 och B95 för de korten.
- **Tillägg (av Claude):**
  - Etiketten "Spelledare" visas inte längre på utmaningar för alla eller lagkort.
  - Bara värden kan trycka på namnen. Är värden borta längre än 25 sekunder kan vem som helst, så att spelet inte fastnar. De andra ser "Tilda (värd) delar ut klunkar." och vem som fått något.
  - Värden trycker Nästa.
  - Gäller också regelkollen för regler från sådana kort.
  - Minigames och kaoskort har kvar sin spelledare.
- **Var i koden:** `isLeaderCard()`, `isGroupChallenge()` och `giverOf()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `TakeButtons` i [`src/components/game/Playing.tsx`](../../src/components/game/Playing.tsx), `GiveList` i [`src/components/game/shared.tsx`](../../src/components/game/shared.tsx).

### B117. "Du fick 2 klunkar!" – man väljer själv
- **Beslut:** När värden eller spelledaren delar ut klunkar ska spelaren få upp "Du har fått 2 klunkar" och välja: spara, drick eller dra en utmaning. Det ska fungera som på alla andra kort.
- **Tillägg (av Claude):**
  - När någon trycker på ditt namn kommer en ruta upp på din mobil: **Du fick 2 klunkar!** med *Jag dricker*, *Jag sparar* och *Dra ett utmaningskort*. Under knapparna står hur många sparade du har av max.
  - Valet syns för alla i notisen.
  - Får flera klunkar samtidigt väljer alla på en gång, och värden behöver inte vänta.
  - Har någon inte valt när kortet går vidare dricker hen klunkarna, som efter röstningar.
  - Sparar man upp till taket blir det ERROR som vanligt.
  - Ångrar värden ("−") försvinner rutan. Har personen redan valt tas det personen valde bort: sparade klunkar från de sparade och druckna från de druckna.
  - Gäller också regelkollen.
  - Med poäng kommer ingen ruta, för där finns inget att spara. Poängen dras direkt som förut.
  - Testat i persona-spel i AW, vanligt spel och Familjespel på Safari-ytan för iPhone 13 och iPhone SE: inga fel, ingen skärm behövde scrollas.
- **Var i koden:** `giveSips()`, `takeBackSips()`, `flushPending()` och åtgärden `resolve_given` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `pending` och `givenChoice` i [`src/lib/types.ts`](../../src/lib/types.ts), `GivenPrompt` i [`src/components/game/Screens.tsx`](../../src/components/game/Screens.tsx), `.given-overlay` i [`src/app/globals.css`](../../src/app/globals.css).

---

## 2026-12-25 – Databasen pausades

### B118. Daglig väckning så att databasen inte pausas
- **Beslut:** Tilda märkte två gånger (10 och 25 december) att sidan visade "Något gick fel, försök igen" när man skulle skapa ett spel.
- **Varför:** Supabase gratisplan pausar databasen när den inte har använts på ungefär en vecka. Då svarar den inte förrän någon startar den igen, och det tar ett par minuter.
- **Tillägg (av Claude):**
  - Claude startade databasen via Supabase-connectorn.
  - Vercel anropar nu `/api/keepalive` en gång om dygnet (06:17 UTC). Anropet läser korten i databasen, så den räknas som använd och pausas inte. Samtidigt rensas spel och bilder som är äldre än 12 timmar.
  - Det kostar inget: dagliga cron-jobb ingår i Vercels gratisplan.
  - Alternativet är att uppgradera Supabase till en betald plan, där databasen aldrig pausas.
- **Var i koden:** [`vercel.json`](../../vercel.json), [`src/app/api/keepalive/route.ts`](../../src/app/api/keepalive/route.ts), `keepAlive()` i [`src/lib/game-service.ts`](../../src/lib/game-service.ts).
### B119. Två versioner av vanligt spel: Original och Dirty
- **Beslut:** När man skapar ett spel väljer man mellan två versioner, Original och Dirty. Dirty har bara kort från del 3 och 4, men är uppdelat i fyra delar som vanligt. Upplägget är detsamma, med egna frågor och allt annat. Det enda som skiljer är vilka kort som väljs.
- **Tillägg (av Claude):**
  - På "Skapa G.O.A.T." finns valet **Vilken version?** med två rutor:
    - Original: "Börjar lugnt och blir vildare för varje del." Det är förvalt.
    - Dirty: "Bara de vildaste korten – från första kortet."
  - Lobbyn visar "Dirty ·" när man spelar Dirty.
  - I Dirty tar del 1–2 korten från del 3 (cheeky) och del 3–4 korten från del 4 (dirty). Trivia, minigames och "framtid"-frågor är med som vanligt.
  - Stegringen av klunkar, sparataket och kortmixen per del är som i Original.
  - Utmaningskorten man drar är också bara från del 3–4.
  - Gäller bara vanligt spel, inte "Bygg eget spel".
  - Det finns få utmaningar (12) och bildkort (3) från del 3–4. Ett Dirty-spel räcker, men vid "Börja om!" kommer samma utmaningar och bildkort snabbt igen. Skriv gärna fler sådana kort.
- **Var i koden:** `GameVersion` och `version` i [`src/lib/types.ts`](../../src/lib/types.ts), `buildDeck()` (`dirty`) och `freshDeck()` i [`src/lib/deck.ts`](../../src/lib/deck.ts), `newGameState()` i [`src/lib/engine.ts`](../../src/lib/engine.ts), `VERSIONS` i [`src/components/NameForm.tsx`](../../src/components/NameForm.tsx), [`src/app/api/games/route.ts`](../../src/app/api/games/route.ts).
