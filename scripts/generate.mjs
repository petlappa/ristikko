/** Build a few checked Finnish mini-crosswords and write puzzles.js */
import { writeFileSync } from "fs";

const RAW = `
AAMU|Päivän alku
AITA|Pihaa kiertävä rakenne
APILA|Niityn kolmilehtinen kasvi
ASTIA|Kulho tai vati
AURINKO|Taivaan päivänvalo
AUTO|Nelipyöräinen ajoneuvo
HAUKI|Petokala
HIIRI|Pieni jyrsijä
HUONE|Asunnon tila
HYPPY|Loikka
ILTA|Päivän loppu
JALKA|Sillä kävellään
JOKI|Virtaava vesi
JOUSI|Ammutaan nuoli
JÄRVI|Suuri sisävesi
KAALI|Kerävihannes
KAHVI|Tumma aamujuoma
KAIVO|Kuoppa josta nostetaan vettä
KALA|Uiskentelee vedessä
KAMPA|Sillä siistitään tukka
KANA|Kanalan lintu
KATTO|Talon ylin osa
KELLO|Näyttää ajan
KENKÄ|Jalkine
KEPPI|Kävelykeppi
KETTU|Punaturkkinen eläin
KIELO|Tuoksuva valkoinen kukka
KIRJA|Sitä luetaan
KISSA|Naukkuva lemmikki
KOIRA|Haukkuva lemmikki
KOIVU|Valkorunkoinen puu
KORVA|Sillä kuullaan
KOTI|Paikka jossa asutaan
KOULU|Siellä opitaan
KUKKA|Kasvin värikäs osa
KULMA|Kahden seinän kohta
KUNTA|Kaupunkia pienempi alue
KUPPI|Kahvia juodaan siitä
KURKI|Pitkäjalkainen lintu
KÄSI|Sillä tartutaan
LAIVA|Kulkee merellä
LAKKI|Päähine
LAMPI|Pieni järvi
LAPSI|Nuori ihminen
LASSI|Poika nimi
LAULU|Lauletaan
LEHMÄ|Antaa maitoa
LEHTI|Puussa ja sanomalehtenä
LEIPÄ|Leivotaan jauhoista
LENTO|Matka lentokoneella
LINTU|Sillä on siivet ja nokka
LIPPU|Liehuu salossa
LUUMU|Sinipunainen hedelmä
MAITO|Valkoinen juoma
MAJAKKA|Ohjaa laivoja rannikolla
MAKSA|Sisäelin
MARJA|Mustikka tai mansikka
MATKA|Kuljetaan paikasta toiseen
MERI|Suolainen suuri vesi
METSÄ|Paljon puita yhdessä
MUMMO|Isoäiti
MÖKKI|Pieni kesäasunto
NAUHA|Kapea kangassuikale
NISKA|Kaulan takaosa
NOITA|Satuolento luudalla
NUOLI|Jousesta ammuttava
OLKI|Kuivunut viljan korsi
OMENA|Pyöreä hedelmä
ONNI|Hyvä onni
ORAVA|Puueläin tuuhea häntä
OVI|Siitä kuljetaan huoneeseen
PAITA|Ylävartalon vaate
PALLO|Pyöreä lelu
PEILI|Siitä näkee itsensä
PELTO|Viljelysmaa
PERHE|Vanhemmat ja lapset
PILVI|Taivaan harmaa tai valkoinen hattara
PIHA|Talon ympärillä
POLKU|Kapea kulkutie
PORO|Lapin sarvieläin
POSTI|Kirjeet ja paketit
PUU|Kasvaa metsässä
PUURO|Aamupuuro
PYÖRÄ|Kaksipyöräinen kulkupeli
PÄIVÄ|Valoisa aika vuorokaudesta
PÖYTÄ|Sen ääressä syödään
RADIO|Kuunnellaan ohjelmia
RANTA|Veden ja maan raja
RAUHA|Rauhallisuus, ei sotaa
RINNE|Viettävä mäki
RUUSU|Piikikäs kukka
SAARI|Maa veden keskellä
SANKO|Vesisanko
SAUNA|Siellä heitetään löylyä
SEINÄ|Huoneen pystysuora raja
SEPPÄ|Takoja pajassa
SILTA|Ylittää joen
SILMÄ|Sillä nähdään
SISAR|Sisar tai sisko
SORMI|Käden osa
SUKKA|Jalkaan puettava
SULKA|Linnun höyhen
SUOMI|Kotimaamme
SYDÄN|Lyö rinnassa
SYKSY|Lehtien kellastumisaika
TALVI|Lumen ja pakkasen aika
TARHA|Aidattu alue
TORNI|Korkea kapea rakennus
TUOLI|Istuin selkänojalla
TULI|Liekki ja lämpö
TUPA|Vanhan talon huone
TYTTÖ|Nuori nainen
VAARI|Isoisä
VAATE|Paita tai housut
VARIS|Musta lintu
VARJO|Valon puute esineen takana
VARSA|Hevosen poikanen
VENE|Pieni vesikulkuneuvo
VERSO|Kasvin nuori alku
VESI|Juodaan ja uidaan
VILLA|Lampaan karva
VIRSI|Kirkkolaulu
ÄÄNI|Kuullaan korvalla
AJO|Matka autolla
ARI|Miehen nimi
ASE|Työkalu tai väline
EMO|Eläimen äiti
ENO|Äidin veli
ESA|Miehen nimi
IHO|Peittää kehon
ILO|Iloinen mieli
ISÄ|Lapsen miespuolinen vanhempi
JÄÄ|Järven talvinen kansi
KUU|Yön valo taivaalla
MAA|Maa ja multa
OJA|Pieni vesiuoma
OSA|Osanen kokonaisuudesta
PUU|Metsän puu
SUU|Sillä puhutaan
TEE|Juoma lehdistä
TIE|Maantie
TYÖ|Päivän aherrus
UJO|Arka ja hiljainen
UNI|Nähdään nukkuessa
YÖ|Pimeä aika
`.trim();

const dict = RAW.split("\n").map((line) => {
  const [w, c] = line.split("|");
  return { w, c, letters: [...w] };
});
const byLen = new Map();
const wordSet = new Set();
for (const e of dict) {
  if (wordSet.has(e.w)) continue;
  wordSet.add(e.w);
  const L = e.letters.length;
  if (!byLen.has(L)) byLen.set(L, []);
  byLen.get(L).push(e);
}

function patternSlots(rows) {
  const H = rows.length;
  const W = rows[0].length;
  const slots = [];
  for (let r = 0; r < H; r++) {
    let c = 0;
    while (c < W) {
      if (rows[r][c] === "#") {
        c++;
        continue;
      }
      const s = c;
      while (c < W && rows[r][c] !== "#") c++;
      const len = c - s;
      if (len === 1) return null;
      if (len >= 2) slots.push({ dir: "A", r, c: s, len });
    }
  }
  for (let c = 0; c < W; c++) {
    let r = 0;
    while (r < H) {
      if (rows[r][c] === "#") {
        r++;
        continue;
      }
      const s = r;
      while (r < H && rows[r][c] !== "#") r++;
      const len = r - s;
      if (len === 1) return null;
      if (len >= 2) slots.push({ dir: "D", r: s, c, len });
    }
  }
  return slots;
}

function cellIndex(slot, i) {
  return slot.dir === "A"
    ? [slot.r, slot.c + i]
    : [slot.r + i, slot.c];
}

function solve(template, seed, limit) {
  const grid = template.map((row) => [...row]);
  const slots = patternSlots(grid);
  if (!slots) {
    console.log("no slots");
    return null;
  }
  const usedWords = new Set();
  const origin = new Map();
  let nodes = 0;
  let rngState = seed;
  const rand = () => {
    rngState = (Math.imul(rngState, 1664525) + 1013904223) >>> 0;
    return rngState / 4294967296;
  };

  function pattern(slot) {
    let p = "";
    for (let i = 0; i < slot.len; i++) {
      const [r, c] = cellIndex(slot, i);
      p += grid[r][c];
    }
    return p;
  }

  function options(slot) {
    const p = pattern(slot);
    if (![...p].includes(".")) {
      const hit = dict.find((e) => e.w === p);
      return hit && !usedWords.has(hit.w) ? [hit] : hit ? [] : [];
    }
    const list = byLen.get(slot.len) || [];
    const out = [];
    for (const e of list) {
      if (usedWords.has(e.w)) continue;
      let ok = true;
      for (let i = 0; i < slot.len; i++) {
        if (p[i] !== "." && p[i] !== e.letters[i]) {
          ok = false;
          break;
        }
      }
      if (ok) out.push(e);
    }
    return out;
  }

  function put(slot, e) {
    for (let i = 0; i < slot.len; i++) {
      const [r, c] = cellIndex(slot, i);
      grid[r][c] = e.letters[i];
    }
  }
  function clearTo(slot, prev) {
    for (let i = 0; i < slot.len; i++) {
      const [r, c] = cellIndex(slot, i);
      grid[r][c] = prev[i];
    }
  }

  function step() {
    if (++nodes > limit) return false;
    const reserved = [];
    const release = () => {
      for (const w of reserved) {
        usedWords.delete(w);
        origin.delete(w);
      }
    };
    let best = null;
    for (let s = 0; s < slots.length; s++) {
      const slot = slots[s];
      const p = pattern(slot);
      const filled = [...p].filter((ch) => ch !== ".").length;
      if (filled === slot.len) {
        const key = slot.dir + slot.r + "," + slot.c;
        if (!wordSet.has(p) || (usedWords.has(p) && origin.get(p) !== key)) {
          release();
          return false;
        }
        if (!usedWords.has(p)) {
          usedWords.add(p);
          origin.set(p, key);
          reserved.push(p);
        }
        continue;
      }
      const opts = options(slot);
      if (opts.length === 0) {
        release();
        return false;
      }
      const rank = filled === 0 ? 5000 - slot.len : opts.length;
      if (!best || rank < best.rank) {
        best = { slot, opts, rank };
        if (opts.length === 1 && filled > 0) break;
      }
    }
    if (!best) return true;
    if (nodes < 3) {
      console.log(
        "pick",
        best.slot.dir,
        best.slot.r,
        best.slot.c,
        "opts",
        best.opts.length,
        "pat",
        pattern(best.slot)
      );
    }
    const prev = pattern(best.slot);
    const arr = best.opts.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const cap = arr.length;
    for (let i = 0; i < cap; i++) {
      const e = arr[i];
      const placedKey = best.slot.dir + best.slot.r + "," + best.slot.c;
      usedWords.add(e.w);
      origin.set(e.w, placedKey);
      put(best.slot, e);
      if (step()) return true;
      clearTo(best.slot, prev);
      usedWords.delete(e.w);
      origin.delete(e.w);
    }
    release();
    return false;
  }

  if (!step()) {
    console.log("giveup nodes", nodes, "slots", slots.length);
    return null;
  }
  return grid.map((r) => r.join(""));
}

function numberEntries(rows) {
  const slots = patternSlots(rows.map((r) => [...r]));
  const starts = [];
  const seen = new Set();
  for (const s of slots) {
    const k = `${s.r},${s.c}`;
    if (!seen.has(k)) {
      seen.add(k);
      starts.push(k);
    }
  }
  starts.sort((a, b) => {
    const [ar, ac] = a.split(",").map(Number);
    const [br, bc] = b.split(",").map(Number);
    return ar - br || ac - bc;
  });
  const num = new Map(starts.map((k, i) => [k, i + 1]));
  const across = [];
  const down = [];
  for (const s of slots) {
    let answer = "";
    for (let i = 0; i < s.len; i++) {
      const [r, c] = cellIndex(s, i);
      answer += rows[r][c];
    }
    const clue = dict.find((e) => e.w === answer).c;
    const entry = { n: num.get(`${s.r},${s.c}`), r: s.r, c: s.c, answer, clue };
    (s.dir === "A" ? across : down).push(entry);
  }
  const byN = (a, b) => a.n - b.n || a.c - b.c;
  across.sort(byN);
  down.sort(byN);
  return { across, down };
}

const templates = [
  { title: "Pikku", rows: [".....", ".....", "....."] },
  { title: "Koti", rows: ["....", "....", "....", "...."] },
  { title: "Helppo", rows: [".....", ".....", ".....", ".....", "....."] },
];

// Fix templates that create 1-letter slots before solving
console.log("lens", [...byLen.entries()].map(([k,v]) => k+":"+v.length).join(" "));
const puzzles = [];
for (const t of templates) {
  if (!patternSlots(t.rows.map((r) => [...r]))) {
    console.error("bad template", t.title);
    continue;
  }
  let grid = null;
  for (let seed = 1; seed <= 1 && !grid; seed++) {
    grid = solve(t.rows, seed * 97 + t.title.length, 800000);
    if (grid) console.log("seed", seed, t.title);
  }
  if (!grid) {
    console.error("FAILED", t.title);
    continue;
  }
  console.log("\n==", t.title, "==");
  grid.forEach((r) => console.log(r));
  const { across, down } = numberEntries(grid);
  console.log(
    "words",
    across.length + down.length,
    across.map((a) => a.answer).join(" "),
    "|",
    down.map((a) => a.answer).join(" ")
  );
  puzzles.push({
    id: String(puzzles.length + 1),
    title: t.title,
    size: "helppo",
    grid,
    across,
    down,
  });
}

if (puzzles.length) {
  writeFileSync(
    new URL("../puzzles.js", import.meta.url),
    "window.PUZZLES = " + JSON.stringify(puzzles, null, 2) + ";\n"
  );
}
console.log("count", puzzles.length);
