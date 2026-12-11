# SpaceVerbs: overdracht voor Claude

Dit bestand wordt automatisch gelezen aan het begin van elk Claude Code-gesprek in deze map.
Het vat samen wat in de eerdere (online) gesprekken is gebouwd en afgesproken, zodat je zonder uitleg verder kunt.
De volledige functionele beschrijving staat in `README.md`, de leerdoelen in `LEERDOELEN.md`.

## Over de gebruiker en hoe je communiceert

- De gebruiker is **leerkracht op een basisschool** en is **niet technisch**. SpaceVerbs is haar of zijn eigen project voor de eigen klas.
- **Antwoord altijd in het Nederlands.** Leg alles **stap voor stap** uit, in eenvoudige woorden, zonder vaktermen (of leg ze kort uit).
- Geef na elke wijziging kort aan **wat er anders is** (per punt van het verzoek) en **wat de gebruiker moet doen** om het te zien. Meestal is dat:
  1. het zwarte venster van SpaceVerbs sluiten (de server stoppen),
  2. SpaceVerbs opnieuw starten met `Start SpaceVerbs (Windows).bat` of `Start SpaceVerbs (Mac).command`,
  3. de pagina in de browser verversen.
- Wees eerlijk over beperkingen en over wat niet getest kon worden.
- De gebruiker stuurt vaak een schermafbeelding met feedback ("niet mooi", "harde overgang"). Neem vormgeving serieus: het moet er verzorgd en kindvriendelijk uitzien, niet "AI-achtig" (geen standaard-emoji als hoofdbeeld, liever zelfgetekende svg's).

## Privacy: belangrijk

- De map `data/` bevat **echte gegevens van leerlingen** (namen, inlognamen, wachtwoorden, voortgang) en de ingesproken stem van de leerkracht. Open of lees deze database alleen als de gebruiker daarom vraagt. Zet er nooit iets van in git, in een bericht naar buiten of in een schermafbeelding die gedeeld wordt.
- `data/*.db*` staat in `.gitignore`. Houd dat zo.
- Wachtwoorden van leerlingen worden bewust **leesbaar** bewaard (de leerkracht print ze op inlogkaartjes). Wachtwoorden van leerkrachten zijn gehasht (scrypt).
- Test **nooit** op `data/spaceverbs.db`. Gebruik een eigen testdatabase, bijvoorbeeld:
  `PORT=3999 DB_PATH=/tmp/sv-test.db node --disable-warning=ExperimentalWarning server.js`
  Poort 3000 is van de echte SpaceVerbs van de gebruiker; gebruik voor tests een andere poort.
- Maak bij een riskante wijziging aan de database eerst een reservekopie (`VACUUM INTO`), zoals `lib/samenvoegen.js` doet.

## Hoe het in elkaar zit

- **Node.js 22.13+**, geen framework, geen build-stap. `server.js` gebruikt alleen ingebouwde modules (`http`, `node:sqlite`).
  Enige npm-pakket: `@libsql/client`, en dat alleen voor online hosting met Turso (wordt pas geladen als `TURSO_DATABASE_URL` is gezet).
- **Database** (`lib/db.js`): lokaal SQLite (`data/spaceverbs.db`) of Turso. Alle functies zijn async (`db.get/all/run/exec/batch`).
  Nieuwe kolommen of tabellen voeg je toe als migratie in `db.klaar` (kijk of de kolom bestaat, anders `ALTER TABLE`), zodat oude databases blijven werken.
  Verwijderen gebeurt met expliciete cascades via `db.batch` (Turso doet geen `ON DELETE CASCADE` zonder pragma).
- **Server** (`server.js`): eigen mini-router `route(methode, patroon, rol, async fn)`; rol is `'leerling'`, `'leerkracht'` of `null`. Antwoorden zijn JSON, of `{ bytes, type }` voor geluid. Fouten met `throw new Fout(status, 'Nederlandse melding')`.
  Een route die ruwe bytes ontvangt, krijgt `.ruw = true` (zie `/api/lk/samenvoegen`).
  `/blobtopia.js` wordt door de server gemaakt uit `lib/blobtopia.js` (zelfde gegevens voor server en browser).
- **Browser** (`public/`): één pagina met hash-routing (`#/planeet/3`, `#/missie/0`, ...) in `public/app.js`.
  - `public/art.js`: alle tekeningen als svg-strings (planeten, blob, alien-dieren, huis, huisdieren, voorwerpen, raket). Staat in een IIFE en exporteert `window.Art`.
  - `public/planeet3d.js`: Blobtopia als 3D-bol (ES-module, three.js uit `public/lib/three.module.min.js`, versie 0.170, MIT). Wordt met `import()` geladen; lukt 3D niet, dan valt `startWereld()` in `app.js` terug op de platte svg-planeet.
  - `public/uitleg-inhoud.js` + `uitleg-speler.js`: de interactieve uitlegfilms per planeet.
- **Vragen**: `scripts/maak-vragen.js` maakt `data/vragen.json` (900 vragen: 9 planeten x 100) en `scripts/maak-missies.js` maakt `data/missies.json` (1600 vragen: 16 missies x 100). Ze zijn deterministisch (vaste seed). Ontbreken de json-bestanden, dan maakt de server ze bij het starten. Missievragen kunnen een veld `ook` hebben met andere goede antwoorden (jij kunt/kan, wilde/wou).
  In de database is `planeet` voor missies `10 + missienummer` (`MISSIE_BASIS`).
- **Spelregels en getallen** staan in `lib/spel.js` (munten, herhalingsster 9 van 10 goed, 24 sterrenbeelden, 24 dieren, accessoires).
  Blobtopia (16 missies, 18 voorwerpen, huisdieren, kleuren, huis-opties) staat in `lib/blobtopia.js`.
- Code, namen van variabelen en commentaar zijn **Nederlands**. Houd dat aan.

## Afspraken en keuzes uit eerdere gesprekken

- Planeten = leerdoelen, van Aarde tot Pluto. Per planeet 100 vragen (vooral invullen in een zin, deels meerkeuze), dan een toets van 10: **alles goed** om verder te mogen.
- Tussen de planeten een **herhalingsster**: 10 gemengde vragen, **9 van de 10** goed is genoeg.
- **Dagstart** (eerste keer per dag): korte herhaling, dan de uitlegfilm van de huidige planeet. Niet op Blobtopia.
- **Uitlegfilm** met de **eigen opgenomen stem van de leerkracht** (geen computerstem: dat vond de gebruiker niet prettig).
- **Aliendierentuin** voor de hele klas: elke 30 minuten oefentijd een nieuw dier, maar **alleen tijdens een oefenles** die de leerkracht start. Er is een live digibordscherm.
- **Winkel**: sterren los kopen of een heel sterrenbeeld in één keer.
- **Leerkracht-accounts** alleen met een **uitnodigingscode** van de beheerder (de eerste leerkracht is beheerder).
- **Blobtopia** (na Pluto): eigen 3D-planeet, kleur kies je **één keer**. Doel kiezen in een ruimte met zwevende bellen, dan met de **raket** naar een Sterrenmissie (met afkortingen tt/vt/vd zoals op de werkbladen). Huisdier: soort en naam één keer kiezen, kleuren later aanpasbaar. Huis is zelf samen te stellen. De blob draagt alle verdiende accessoires tegelijk; de zonnebril past zich aan het aantal ogen aan.
- De raket vliegt ook bij: Pluto → Blobtopia, Blobtopia ↔ missie, Blobtopia ↔ oude sterrenkaart.
- Gekochte sterrenbeelden staan aan de hemel achter Blobtopia; de hemel loopt zacht over in de pagina.
- De gebruiker wilde **geen palmboom/eiland-icoon** (🏝️) bij Blobtopia.
- **Gegevens van een collega samenvoegen** kan onder Collega's (beheerder): `lib/samenvoegen.js`.
- Leerlingenlijst sorteerbaar (o.a. op planeet), meerdere leerlingen tegelijk verwijderen, inlogkaartjes met het volledige websiteadres.

## Waar SpaceVerbs draait

- Op dit moment draait het **op de computer van de gebruiker**, en leerlingen gebruiken het via de **link op het schoolnetwerk** (wifi). De server toont die link bij het starten (`netwerkLinks()` in `server.js`).
- Online hosting is voorbereid maar **niet** in gebruik: Render (gratis) + Turso, zie `render.yaml` en de README. Een Turso-token hoort nooit in de chat of in git, alleen in de instellingen van Render.
- Er is een GitHub-repository (`origin`, branch `main`). Commit en push alleen als de gebruiker daarom vraagt of ermee instemt, en nooit iets uit `data/`.

## Testen

- Snel controleren of de code klopt: `node --check` op `server.js`, `public/app.js`, `public/art.js` en `public/planeet3d.js` (een waarschuwing over het moduletype bij die laatste is normaal).
- Voor echte tests is Playwright handig (alleen als het op deze computer beschikbaar is): start een server met een testdatabase op een andere poort, maak een leerkracht en leerlingen aan, en loop het traject door.
  Voor de 3D-planeet in een headless browser: `chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })`.
- Bekijk schermafbeeldingen zelf voordat je zegt dat iets mooi is, ook op telefoonbreedte (390 px).
