# 🚀 SpaceVerbs

Werkwoordspelling oefenen voor de basisschool, tussen de sterren.

Leerlingen reizen met hun eigen **blob** van de Aarde naar Pluto. Elke planeet is één leerdoel met 100 vragen en een toets van 10 vragen. Ondertussen verdienen ze **munten** voor sterren op hun **spaarkaart**, en spaart de hele klas samen voor een **aliendierentuin**.

Welk leerdoel bij welke planeet hoort, staat in [LEERDOELEN.md](LEERDOELEN.md).

## Wat zit erin?

**Voor leerlingen**
- Een eigen inlog (gebruikersnaam + makkelijk wachtwoord). De voortgang wordt bewaard, dus ze gaan de volgende keer verder waar ze gebleven waren.
- Een eigen **blob** die ze zelf maken (kleur, ogen, naam). Bij elke gehaalde planeet krijgt de blob een nieuw spulletje, zoals antennes, een ruimtehelm, een jetpack of een gouden kroon. De blob kan alle spulletjes tegelijk dragen, en de zonnebril heeft net zoveel glazen als de blob ogen heeft.
- **Ruimtekaart** met 9 planeten en 8 herhalingssterren ertussen. Een planeet gaat pas open als de vorige planeet én de herhalingsster daarna gehaald zijn.
- **Uitlegfilm per planeet**: een interactieve film waarin de eigen blob van het kind de regel uitlegt. Woorden worden in beeld opgebouwd (*fiets + t = fietst*) en de blob praat met **de stem van de leerkracht**: die spreekt de zinnen zelf in via **🎙️ Stem inspreken** (het tekstwolkje is altijd mee te lezen; niet-ingesproken zinnen staan alleen als tekst in beeld). Tussendoor stopt de film voor vragen die het kind goed moet beantwoorden om verder te gaan. De film is altijd terug te kijken vanaf het planeetscherm.
- **Dagstart**: de eerste keer per dag dat een kind gaat oefenen, doet het eerst een **dagstart-herhaling**: 10 gemengde vragen over alle planeten die het al gehaald heeft, met uitleg na elke vraag. Daarna kijkt het de uitlegfilm van de planeet waar het mee bezig is. Pas dan mag het verder oefenen. Op de Aarde (nog niets gehaald) begint het meteen met de film. Een kind dat vandaag net een herhalingsster heeft gehaald, slaat de dagstart over.
- **🪐 Blobtopia**: wie Pluto haalt, vliegt (met een raketanimatie) naar een eigen ronde planeet in de ruimte en woont daar met zijn of haar blob. Alles wat het kind verdient, komt rondom op de planeet te staan; de eigen maan draait om de planeet heen. Bij aankomst kiest het kind eenmalig de kleur van de planeet. Daarna kiest het steeds een **doel** (waar het voor spaart) en vliegt het op een **Sterrenmissie**: 100 vragen goed, dan een toets van 10 (alles goed). Lukt dat, dan komt het voorwerp op de planeet. Er zijn **18 voorwerpen** te verdienen, waaronder een **zelf samengesteld huis** (muren, dak, deur, ramen, schoorsteen) en een **huisdier** (soort en naam kies je één keer; hoofdkleur, tweede kleur en patroon kun je later nog aanpassen) dat meevliegt op de missies. Een kind op Blobtopia komt bij het inloggen direct op zijn planeet terecht, zonder uitlegfilm of dagstart. De oude sterrenkaart blijft bereikbaar. Blobtopia is een **3D-planeet** (three.js, staat in `public/lib`, werkt dus ook zonder internet) die je met de muis of je vinger rond kunt draaien; de voorwerpen staan aan alle kanten van de bol, de vijver ligt plat in het oppervlak en de maan draait eromheen. Op een computer zonder 3D-ondersteuning verschijnt vanzelf de platte versie. Blobtopia vult de hele schermbreedte; het kind kan zijn blob over de planeet laten lopen (klikken op de planeet, de blob met de muis verslepen, de pijlknoppen of de pijltjestoetsen; slepen op de planeet zelf draait de planeet) en het huisdier loopt mee. De sterrenbeelden die het kind eerder in de winkel kocht, staan aan de hemel achter de planeet. Het doel kiezen gebeurt in een ruimte met zwevende bellen, en bij elke Sterrenmissie (en naar de oude sterrenkaart) vliegt de blob er met de raket heen en weer terug.
- **16 Sterrenmissies in 4 rondes**, gemengde werkwoorden met de tijd erbij zoals op de werkbladen: *(krijgen, vt)*, *(bijten, tt)*, *(verwerven, vd)*. Ronde 1: bijzondere werkwoorden (tt, vt) → sterke werkwoorden (tt, vt, vd) → zwakke werkwoorden (tt, vt, vd) → zwak en sterk gemengd. Ronde 2 t/m 4 volgen dezelfde opbouw, maar steeds moeilijker: met jij/je en vraagzinnen, met bijzinnen (werkwoord achteraan) en woorden die hetzelfde klinken, en als expert het voltooid deelwoord als bijvoeglijk naamwoord en Engelse werkwoorden. Waar twee vormen goed zijn (jij kunt/kan, wilde/wou), tellen ze allebei.
- **Oefenen** in rondes van 10 vragen: 70% zelf invullen in de zin, 30% meerkeuze. Na elke vraag volgt direct uitleg met de regel. Foute vragen komen terug tot ze goed zijn.
- **Toets**: zijn alle 100 vragen goed gemaakt, dan volgt een toets van 10 vragen. Alle 10 goed? Dan is de planeet gehaald.
- **Herhalingsster**: na elke planeet (behalve Pluto) volgt een herhalingsster met 10 gemengde vragen van alle planeten tot nu toe. Minstens 9 goed? Dan gaat de volgende planeet open. Leerlingen kunnen eerst oefenen met gemengde vragen. Het aantal vragen en de grens stel je in met `HERHALING_AANTAL` en `HERHALING_NODIG` in `lib/spel.js`.
- **Munten**: 2 voor een goed ingevulde vraag, 1 voor meerkeuze of herhaling, 5 bonus per 5 goed op rij, 50 voor een gehaalde toets, 30 voor een herhalingsster, 10 voor de dagstart en 10 voor het kijken van de uitlegfilm.
- **Sterrenwinkel**: met munten kopen leerlingen sterren (los, of in één keer een heel sterrenbeeld) voor 24 sterrenbeelden (spaarkaarten, samen 198 sterren, 5 tot 16 munten per ster). Is een kaart vol, dan gaat het sterrenbeeld stralen en opent de volgende kaart.
- **Aliendierentuin (hele klas)**: elke 30 minuten dat de klas samen oefent **tijdens een oefenles**, komt er een nieuw aliendier bij (24 in totaal). Thuis oefenen kan altijd, maar dat telt niet mee voor de dierentuin. Per vraag tellen maximaal 60 seconden mee, zodat stilzitten niet telt.

**Voor de leerkracht**
- Een eigen account (e-mail + wachtwoord). De **eerste** leerkracht die een account maakt, wordt **beheerder**. Daarna kan een nieuwe leerkracht alleen een account maken met een **uitnodigingscode** van de beheerder (eenmalig te gebruiken, 14 dagen geldig). Zo kunnen leerlingen geen leerkracht-account aanmaken.
- De beheerder ziet onder **Collega's** alle leerkrachten. Daar kan de beheerder codes maken en intrekken, collega's verwijderen en ook andere collega's beheerder maken.
- **Gegevens van een collega toevoegen** (beheerder, onder **Collega's**): gebruikte een collega SpaceVerbs op een eigen computer, dan kun je het bestand `spaceverbs.db` van die collega (met `spaceverbs.db-wal` erbij als die er staat), of een zip van de map `data`, toevoegen. Groepen, leerlingen, voortgang, munten, sterren, toetsen, Blobtopia en ingesproken uitleg komen erbij; de eigen gegevens blijven staan. Kies of de groepen onder een eigen account van de collega komen (die logt in met het eigen e-mailadres en wachtwoord) of onder je eigen account. Er wordt eerst automatisch een reservekopie gemaakt in `data/reservekopie-….db`. Is een inlognaam van een leerling al bezet, dan krijgt die leerling een nieuwe inlognaam (die zie je meteen in een lijstje). Hetzelfde bestand twee keer toevoegen wordt geweigerd.
- **Oefenles** per groep: start een oefenles van 30, 45, 60 of 90 minuten (verlengen kan). Alleen tijdens de oefenles groeit de aliendierentuin. Na de ingestelde tijd stopt de les vanzelf.
- Groepen maken, hernoemen en verwijderen.
- Leerlingen toevoegen (meerdere tegelijk: één naam per regel), verwijderen (ook meerdere tegelijk via de vinkjes), een nieuw wachtwoord geven, of naar een andere groep, planeet of herhalingsster zetten.
- **Inlogkaartjes** om te printen en uit te knippen, met het volledige websiteadres erop (2 per rij op A4).
- **📺 Dierentuin op het digibord**: een groot, live scherm van de klassendierentuin. De minutenbalk loopt mee, de blob van elk kind dat aan het oefenen is verschijnt in beeld, en bij een nieuw dier volgt een feestje. De dierentuin van de leerlingen en het groepsoverzicht verversen ook vanzelf.
- De leerlingenlijst is te **sorteren** op naam, planeet, % goed, oefentijd en laatst actief (klik op de kolomkop).
- Per groep een overzicht van planeet (of Blobtopia-missie), voortgang, percentage goed, meest gemaakte soort fout, oefentijd en laatst actief. Daarnaast de foutsoorten van de hele groep en de moeilijkste vragen.
- Per leerling: hoe vaak de uitlegfilm per planeet bekeken is (🎬), de uitslagen van de dagstart-herhalingen, voortgang per leerdoel, soorten fouten, toetsuitslagen en de laatste 40 fouten (wat de leerling schreef en wat het had moeten zijn).
- **🎙️ Stem inspreken**: spreek per uitlegfilm de zinnen van de blob in, luister ze terug en neem opnieuw op als je wilt. Leerlingen horen de stem van hun eigen leerkracht; heeft die een zin niet ingesproken, dan die van de beheerder. Opnemen werkt in Chrome, Edge of Safari op de computer waar SpaceVerbs draait (`http://localhost:3000`) of online via https.
- Per groep stel je in hoeveel minuten de klas samen moet oefenen voor een nieuw aliendier (standaard 30).

De fouten worden automatisch ingedeeld in soorten: *t vergeten*, *t te veel*, *d en t verwisseld*, *te/de verwisseld ('t kofschip)*, *enkele/dubbele letter*, *ge- vergeten of te veel*, *sterk werkwoord zwak vervoegd*, *verkeerde vorm of tijd* en *enkelvoud/meervoud verwisseld*.

## Starten

Je hebt alleen **Node.js 22.13 of nieuwer** nodig. Voor gebruik op je eigen computer zijn geen extra pakketten nodig. Alleen voor de online database (Turso) is `npm install` nodig.

```bash
npm start
```

Open daarna http://localhost:3000 en maak eerst een leerkracht-account aan via het tabblad *Leerkracht*. Dat eerste account wordt de beheerder.

Instellingen via omgevingsvariabelen:

| Variabele | Standaard | Betekenis |
|---|---|---|
| `PORT` | `3000` | Poort van de webserver |
| `DATA_DIR` | `./data` | Map voor de database |
| `DB_PATH` | `./data/spaceverbs.db` | Exacte plek van de database |
| `TURSO_DATABASE_URL` | – | Adres van een Turso-database (online, zie hieronder) |
| `TURSO_AUTH_TOKEN` | – | Token voor die Turso-database |

## Online zetten (gratis)

SpaceVerbs kan gratis online met twee diensten:

- **Render** (gratis web service) draait de website.
- **Turso** (gratis database) bewaart alle accounts en voortgang. Dit is nodig omdat de gratis server van Render geen blijvende schijf heeft.

Stappen:

1. Maak bij **turso.tech** een database aan (kies een Europese locatie) en maak een token aan. Je krijgt een adres (`libsql://...`) en een lange token.
2. Maak bij **render.com** een **Web Service** van deze GitHub-repository met:
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance Type: **Free**
   - Environment Variables: `NODE_VERSION` = `22`, `TURSO_DATABASE_URL` = het adres, `TURSO_AUTH_TOKEN` = de token
3. Open het adres dat Render geeft en maak meteen het eerste leerkracht-account aan (dat wordt de beheerder).

Let op: de gratis server gaat slapen als er 15 minuten niemand op de site is. De eerste bezoeker daarna wacht ongeveer een minuut. Open de site dus even voor de les begint.

Zonder `TURSO_DATABASE_URL` gebruikt SpaceVerbs een lokaal databasebestand in `data/` (of `DATA_DIR`). Dat is handig op je eigen computer of op een server met een blijvende schijf.

## Vragen aanpassen

Alle 900 vragen staan in `data/vragen.json`. Ze worden gemaakt door `scripts/maak-vragen.js`, op basis van een lijst van ruim 90 werkwoorden met al hun vormen. Je kunt op twee manieren vragen aanpassen:

- Pas `data/vragen.json` direct aan en herstart de server, **of**
- pas de werkwoorden en zinnen aan in `scripts/maak-vragen.js` en draai `npm run vragen`.

De 1600 vragen van de Sterrenmissies staan in `data/missies.json` en worden gemaakt door `scripts/maak-missies.js` (`npm run missies`). De missies, voorwerpen en huisdieren zelf staan in `lib/blobtopia.js`.

Let op: de vraag-id's (`p1-001` enzovoort) koppelen de voortgang van leerlingen aan de vragen. Maak je de vragenbank opnieuw terwijl er al leerlingen oefenen, dan kan hun voortgang per planeet veranderen.

## Privacy

- Wachtwoorden van leerkrachten worden versleuteld opgeslagen (scrypt).
- Wachtwoorden van leerlingen worden **leesbaar** opgeslagen. Zo kan de leerkracht ze altijd terugzien en inlogkaartjes printen. Het zijn simpele oefenwachtwoorden zoals `raket42`.
- Van leerlingen wordt alleen de naam bewaard die de leerkracht invult (een voornaam is genoeg), plus de oefengegevens.

## Bestanden

```
server.js              webserver + API
lib/planeten.js        de 9 planeten en hun leerdoel en uitleg
lib/spel.js            munten, sterrenbeelden, aliendieren, blob-spulletjes
lib/blobtopia.js       Blobtopia: de 16 Sterrenmissies, 18 voorwerpen, huisdieren, planeetkleuren
lib/fouten.js          indeling van fouten in soorten
lib/db.js              database (SQLite, ingebouwd in Node.js)
scripts/maak-vragen.js maakt de vragenbank
data/vragen.json       de 900 vragen
public/                de website (HTML, CSS, JavaScript, alle tekeningen als SVG)
```
