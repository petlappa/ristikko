(function () {
  "use strict";

  const FINNISH_MAP = {
    a: "A",
    ä: "Ä",
    å: "Å",
    b: "B",
    c: "C",
    d: "D",
    e: "E",
    f: "F",
    g: "G",
    h: "H",
    i: "I",
    j: "J",
    k: "K",
    l: "L",
    m: "M",
    n: "N",
    o: "O",
    ö: "Ö",
    p: "P",
    q: "Q",
    r: "R",
    s: "S",
    t: "T",
    u: "U",
    v: "V",
    w: "W",
    x: "X",
    y: "Y",
    z: "Z",
  };

  const LETTER_RE = /^[A-ZÄÖÅ]$/;

  const els = {
    puzzleSelect: document.getElementById("puzzle-select"),
    grid: document.getElementById("grid"),
    cluesAcross: document.getElementById("clues-across"),
    cluesDown: document.getElementById("clues-down"),
    activeClue: document.getElementById("active-clue"),
    checkResult: document.getElementById("check-result"),
    btnCheck: document.getElementById("btn-check"),
    btnClearWord: document.getElementById("btn-clear-word"),
    btnClearAll: document.getElementById("btn-clear-all"),
  };

  /** @type {{ puzzle: object, rows: number, cols: number, cells: object[][], entries: object[], direction: 'A'|'D', r: number, c: number } | null} */
  let state = null;

  function normalizeLetter(ch) {
    if (!ch) return "";
    const lower = ch.toLowerCase();
    if (FINNISH_MAP[lower]) return FINNISH_MAP[lower];
    const upper = ch.toUpperCase();
    return LETTER_RE.test(upper) ? upper : "";
  }

  function entryKey(entry) {
    return entry.dir + ":" + entry.n;
  }

  function cellsForEntry(entry) {
    const coords = [];
    for (let i = 0; i < entry.answer.length; i++) {
      const r = entry.dir === "A" ? entry.r : entry.r + i;
      const c = entry.dir === "A" ? entry.c + i : entry.c;
      coords.push([r, c]);
    }
    return coords;
  }

  function buildEntries(puzzle) {
    const across = puzzle.across.map((e) => ({ ...e, dir: "A" }));
    const down = puzzle.down.map((e) => ({ ...e, dir: "D" }));
    return [...across, ...down];
  }

  function buildNumberMap(puzzle) {
    const map = new Map();
    const add = (r, c, n) => {
      const k = r + "," + c;
      if (!map.has(k)) map.set(k, n);
    };
    for (const e of [...puzzle.across, ...puzzle.down]) {
      add(e.r, e.c, e.n);
    }
    return map;
  }

  function loadPuzzle(puzzle) {
    const gridRows = puzzle.grid;
    const rows = gridRows.length;
    const cols = gridRows[0].length;
    const numbers = buildNumberMap(puzzle);
    const cells = [];

    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        const ch = gridRows[r][c];
        row.push({
          r,
          c,
          block: ch === "#",
          solution: ch === "#" ? "" : ch,
          value: "",
          number: numbers.get(r + "," + c) || 0,
        });
      }
      cells.push(row);
    }

    state = {
      puzzle,
      rows,
      cols,
      cells,
      entries: buildEntries(puzzle),
      direction: "A",
      r: 0,
      c: 0,
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!cells[r][c].block) {
          state.r = r;
          state.c = c;
          break;
        }
      }
      if (!cells[state.r][state.c].block) break;
    }

    render();
    updateActiveClue();
    clearCheckResult();
  }

  function getEntriesAt(r, c) {
    if (!state) return [];
    return state.entries.filter((e) =>
      cellsForEntry(e).some(([rr, cc]) => rr === r && cc === c)
    );
  }

  function getActiveEntry() {
    if (!state) return null;
    const at = getEntriesAt(state.r, state.c);
    const preferred = at.find((e) => e.dir === state.direction);
    return preferred || at[0] || null;
  }

  function setDirectionFromEntries() {
    const at = getEntriesAt(state.r, state.c);
    if (at.length === 1) state.direction = at[0].dir;
    else if (at.length === 2 && !at.find((e) => e.dir === state.direction)) {
      state.direction = at[0].dir;
    }
  }

  function render() {
    if (!state) return;
    els.grid.innerHTML = "";
    els.grid.style.gridTemplateColumns = `repeat(${state.cols}, var(--cell-size))`;

    const activeEntry = getActiveEntry();
    const highlight = new Set();
    if (activeEntry) {
      for (const [r, c] of cellsForEntry(activeEntry)) {
        highlight.add(r + "," + c);
      }
    }

    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const cell = state.cells[r][c];
        const div = document.createElement("div");
        div.className = "cell";
        div.setAttribute("role", "gridcell");
        if (cell.block) {
          div.classList.add("cell--block");
          els.grid.appendChild(div);
          continue;
        }

        const key = r + "," + c;
        if (highlight.has(key)) div.classList.add("cell--highlight");
        if (r === state.r && c === state.c) div.classList.add("cell--cursor");

        if (cell.number) {
          const num = document.createElement("span");
          num.className = "cell-num";
          num.textContent = String(cell.number);
          div.appendChild(num);
        }

        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = window.matchMedia("(max-width: 800px)").matches ? "none" : "text";
        input.enterKeyHint = "next";
        input.autocomplete = "off";
        input.autocapitalize = "characters";
        input.maxLength = 1;
        input.className = "cell-input";
        input.value = cell.value;
        input.setAttribute("aria-label", `Ruutu rivi ${r + 1} sarake ${c + 1}`);
        input.dataset.r = String(r);
        input.dataset.c = String(c);

        input.addEventListener("focus", () => {
          state.r = r;
          state.c = c;
          setDirectionFromEntries();
          render();
          updateActiveClue();
        });

        input.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (state.r === r && state.c === c) {
            const at = getEntriesAt(r, c);
            if (at.length === 2) {
              state.direction = state.direction === "A" ? "D" : "A";
              render();
              updateActiveClue();
              focusCell(r, c);
            }
          }
        });

        input.addEventListener("keydown", (ev) => onCellKeyDown(ev, r, c));
        input.addEventListener("input", (ev) => onCellInput(ev, r, c));

        div.appendChild(input);
        els.grid.appendChild(div);
      }
    }

    renderClueLists();
    focusCell(state.r, state.c);
  }

  function focusCell(r, c) {
    const input = els.grid.querySelector(`input[data-r="${r}"][data-c="${c}"]`);
    if (input) {
      input.focus();
      input.select();
    }
  }

  function nextCell(r, c, dir, entry) {
    const coords = cellsForEntry(entry);
    const idx = coords.findIndex(([rr, cc]) => rr === r && cc === c);
    if (idx < 0) return null;
    const next = coords[idx + (dir === "forward" ? 1 : -1)];
    return next || null;
  }

  function moveTo(r, c) {
    if (!state) return;
    if (r < 0 || c < 0 || r >= state.rows || c >= state.cols) return;
    if (state.cells[r][c].block) return;
    state.r = r;
    state.c = c;
    setDirectionFromEntries();
    render();
    updateActiveClue();
  }

  function onCellInput(ev, r, c) {
    const input = ev.target;
    const letter = normalizeLetter(input.value.slice(-1));
    state.cells[r][c].value = letter;
    input.value = letter;
    clearCheckResult();

    if (!letter) return;

    const entry = getActiveEntry();
    if (!entry) return;
    const nxt = nextCell(r, c, "forward", entry);
    if (nxt) moveTo(nxt[0], nxt[1]);
  }

  function onCellKeyDown(ev, r, c) {
    const entry = getActiveEntry();

    if (ev.key === "Backspace") {
      ev.preventDefault();
      if (state.cells[r][c].value) {
        state.cells[r][c].value = "";
        render();
        focusCell(r, c);
      } else if (entry) {
        const prev = nextCell(r, c, "back", entry);
        if (prev) {
          state.cells[prev[0]][prev[1]].value = "";
          moveTo(prev[0], prev[1]);
        }
      }
      clearCheckResult();
      return;
    }

    if (ev.key === "Delete") {
      ev.preventDefault();
      state.cells[r][c].value = "";
      render();
      focusCell(r, c);
      clearCheckResult();
      return;
    }

    if (ev.key === "ArrowRight") {
      ev.preventDefault();
      moveTo(r, c + 1);
      return;
    }
    if (ev.key === "ArrowLeft") {
      ev.preventDefault();
      moveTo(r, c - 1);
      return;
    }
    if (ev.key === "ArrowDown") {
      ev.preventDefault();
      state.direction = "D";
      moveTo(r + 1, c);
      return;
    }
    if (ev.key === "ArrowUp") {
      ev.preventDefault();
      state.direction = "A";
      moveTo(r - 1, c);
      return;
    }

    if (ev.key === " " && entry) {
      ev.preventDefault();
      const at = getEntriesAt(r, c);
      if (at.length === 2) {
        state.direction = state.direction === "A" ? "D" : "A";
        render();
        updateActiveClue();
        focusCell(r, c);
      }
    }

    if (ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      const letter = normalizeLetter(ev.key);
      if (letter) {
        ev.preventDefault();
        state.cells[r][c].value = letter;
        clearCheckResult();
        const ent = getActiveEntry();
        if (ent) {
          const nxt = nextCell(r, c, "forward", ent);
          if (nxt) moveTo(nxt[0], nxt[1]);
          else {
            render();
            focusCell(r, c);
          }
        } else render();
      }
    }
  }

  function readWord(entry) {
    let word = "";
    for (const [r, c] of cellsForEntry(entry)) {
      word += state.cells[r][c].value || "";
    }
    return word;
  }

  function isEntryFilled(entry) {
    return readWord(entry).length === entry.answer.length && ![...readWord(entry)].includes("");
  }

  function checkPuzzle() {
    if (!state) return;
    let filled = 0;
    let correct = 0;
    const results = new Map();

    for (const entry of state.entries) {
      const word = readWord(entry);
      const full = word.length === entry.answer.length && ![...word].some((ch) => !ch);
      if (!full) {
        results.set(entryKey(entry), null);
        continue;
      }
      filled++;
      const ok = word === entry.answer;
      if (ok) correct++;
      results.set(entryKey(entry), ok);
    }

    els.checkResult.textContent = `Oikein ${correct} / ${filled}`;
    els.checkResult.classList.remove("check-result--ok", "check-result--partial");
    if (filled > 0 && correct === filled) {
      els.checkResult.classList.add("check-result--ok");
      els.checkResult.textContent += " — kaikki täytetyt sanat ovat oikein!";
    } else {
      els.checkResult.classList.add("check-result--partial");
    }

    state._checkResults = results;
    renderClueLists();

    if (filled === 0) {
      els.checkResult.textContent = "Täytä ensin vähintään yksi sana kokonaan.";
    }
  }

  function clearCheckResult() {
    els.checkResult.textContent = "";
    els.checkResult.classList.remove("check-result--ok", "check-result--partial");
    if (state) state._checkResults = null;
    renderClueLists();
  }

  function clearActiveWord() {
    const entry = getActiveEntry();
    if (!entry || !state) return;
    for (const [r, c] of cellsForEntry(entry)) {
      state.cells[r][c].value = "";
    }
    clearCheckResult();
    render();
    focusCell(entry.r, entry.c);
    state.direction = entry.dir;
    updateActiveClue();
  }

  function clearAll() {
    if (!state) return;
    for (const row of state.cells) {
      for (const cell of row) {
        if (!cell.block) cell.value = "";
      }
    }
    clearCheckResult();
    render();
    updateActiveClue();
  }

  function updateActiveClue() {
    const entry = getActiveEntry();
    if (!entry) {
      els.activeClue.textContent = "Valitse ruutu ja täytä sana.";
      return;
    }
    const arrow = entry.dir === "A" ? "→" : "↓";
    els.activeClue.textContent = `${entry.n} ${arrow} ${entry.clue}`;
  }

  function renderClueLists() {
    if (!state) return;
    const results = state._checkResults || new Map();

    function fillList(container, dir) {
      container.innerHTML = "";
      const list = state.entries.filter((e) => e.dir === dir).sort((a, b) => a.n - b.n);
      for (const entry of list) {
        const li = document.createElement("li");
        li.textContent = `${entry.n}. ${entry.clue}`;
        li.tabIndex = 0;
        const res = results.get(entryKey(entry));
        li.classList.remove("clue--active", "clue--checked-ok", "clue--checked-wrong");
        const active = getActiveEntry();
        if (active && entryKey(active) === entryKey(entry)) {
          li.classList.add("clue--active");
        }
        if (res === true) li.classList.add("clue--checked-ok");
        if (res === false) li.classList.add("clue--checked-wrong");

        li.addEventListener("click", () => {
          state.r = entry.r;
          state.c = entry.c;
          state.direction = entry.dir;
          render();
          updateActiveClue();
        });
        container.appendChild(li);
      }
    }

    fillList(els.cluesAcross, "A");
    fillList(els.cluesDown, "D");
  }

  function initPuzzleSelect() {
    const puzzles = window.PUZZLES || [];
    els.puzzleSelect.innerHTML = "";
    for (const p of puzzles) {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.title;
      els.puzzleSelect.appendChild(opt);
    }
    els.puzzleSelect.addEventListener("change", () => {
      const id = els.puzzleSelect.value;
      const puzzle = puzzles.find((x) => x.id === id);
      if (puzzle) loadPuzzle(puzzle);
    });
    if (puzzles[0]) loadPuzzle(puzzles[0]);
  }

  function typeLetter(letter) {
    if (!state) return;
    const r = state.r;
    const c = state.c;
    if (state.cells[r][c].block) return;
    state.cells[r][c].value = letter;
    clearCheckResult();
    const entry = getActiveEntry();
    if (entry && letter) {
      const nxt = nextCell(r, c, "forward", entry);
      if (nxt) {
        moveTo(nxt[0], nxt[1]);
        return;
      }
    }
    render();
    focusCell(r, c);
  }

  function setupScreenKeys() {
    const board = document.getElementById("screen-keys");
    if (!board) return;
    board.querySelectorAll(".key-row[data-keys]").forEach((row) => {
      const letters = row.dataset.keys || "";
      for (const ch of letters) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "key";
        btn.textContent = ch;
        btn.addEventListener("click", () => typeLetter(ch));
        row.appendChild(btn);
      }
    });
    board.querySelector('[data-key="Backspace"]').addEventListener("click", () => {
      if (!state) return;
      const r = state.r;
      const c = state.c;
      const entry = getActiveEntry();
      if (state.cells[r][c].value) {
        state.cells[r][c].value = "";
        clearCheckResult();
        render();
        focusCell(r, c);
      } else if (entry) {
        const prev = nextCell(r, c, "back", entry);
        if (prev) {
          state.cells[prev[0]][prev[1]].value = "";
          clearCheckResult();
          moveTo(prev[0], prev[1]);
        }
      }
    });
    board.querySelector('[data-key="Toggle"]').addEventListener("click", () => {
      if (!state) return;
      state.direction = state.direction === "A" ? "D" : "A";
      setDirectionFromEntries();
      render();
      updateActiveClue();
    });
  }

  setupScreenKeys();

  els.btnCheck.addEventListener("click", checkPuzzle);
  els.btnClearWord.addEventListener("click", clearActiveWord);
  els.btnClearAll.addEventListener("click", () => {
    if (window.confirm("Tyhjennetäänkö koko ristikko?")) clearAll();
  });

  if (!window.PUZZLES || !window.PUZZLES.length) {
    els.checkResult.textContent = "Ei ristikoita. Tarkista puzzles.js.";
  } else {
    initPuzzleSelect();
  }
})();