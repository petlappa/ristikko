# Sanaristikko

Selaimessa toimiva suomenkielinen sanaristikko — suuret ruudut ja selkeä käyttöliittymä paperiristikon tapaan.

## Käynnistäminen

Tiedostot ovat staattisia (HTML, CSS, JavaScript). Ei tarvita asennusta.

**Helpoin tapa:** avaa `index.html` suoraan selaimessa (kaksoisnapsautus tai vetäminen selaimen ikkunaan).

Jos selain estää skriptit paikallisesta tiedostosta, käynnistä pieni paikallinen palvelin:

```bash
cd ristikko
python3 -m http.server 8080
```

Avaa sitten selaimessa osoite: [http://localhost:8080](http://localhost:8080)

## Käyttö

1. Valitse ristikko alasvetovalikosta.
2. Napsauta ruutua ja kirjoita kirjaimia (myös **Ä**, **Ö**, **Å**).
3. **Tyhjennä sana** poistaa aktiivisen sanan kirjaimet.
4. **Tarkista** näyttää tuloksen muodossa **Oikein 3 / 7** — eli seitsemän sanaa on täytetty kokonaan ja niistä kolme on oikein.
5. Vihjelistasta voi siirtyä suoraan haluamaansa sanaan.

## GitHub

Voit tallentaa projektin GitHubiin:

```bash
cd ristikko
git init
git add .
git commit -m "Suomenkielinen sanaristikko selaimessa"
# Luo tyhjä repo GitHubissa, sitten:
git remote add origin git@github.com:KÄYTTÄJÄ/ristikko.git
git push -u origin main
```

Julkaisu GitHub Pages -sivustona: asetuksista **Pages** → lähde **main** → kansio **/ (root)**. Sivusto tulee osoitteeseen `https://KÄYTTÄJÄ.github.io/ristikko/`.

## Ristikot ja laajennus

Valmiit ristikot ovat tiedostossa `puzzles.js`. Uusia voi lisätä kopioimalla saman rakenteen (`grid`, `across`, `down`).

Vapaaehtoinen generaattori: `scripts/generate.mjs` (Node.js). Se voi etsiä ruudukkoja sanalistasta; huomioi että automaattiset täytöt voivat tuottaa harvinaisia sanoja.

## Vihjedata (`data/`)

Kansiossa `data/vihjeet.json` on noin 3 300 avoimesti lisensoitua **vihje–vastaus-paria** (ei valmiita sanomalehtien ristikoita). Lähde: [Sanuli.net](https://sanuli.net) / FinnWordNet 2.0, lisenssi **CC BY 3.0** — katso `data/LISENSSI.txt`.

Tiedostoa voi käyttää uusien ristikkojen vihjeiden etsimiseen. Valmiit pelattavat ruudukot pysyvät `puzzles.js`:ssä.

## Tiedostot

| Tiedosto        | Kuvaus                          |
|-----------------|----------------------------------|
| `index.html`    | Sivu ja painikkeet               |
| `styles.css`    | Ulkoasu (isot ruudut)            |
| `app.js`        | Täyttö, tarkistus, navigointi    |
| `puzzles.js`    | Ristikkojen ruudukot ja vihjeet  |
| `data/vihjeet.json` | CC BY -vihjesanasto (3300+ paria) |
| `scripts/generate.mjs` | Vapaaehtoinen generaattori |