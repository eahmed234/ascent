/* Ascent Study Guide — plain JS, no build step. */
(() => {
  "use strict";

  /* ---------- helpers ---------- */
  const app = document.getElementById("app");
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "html") n.innerHTML = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "class") n.className = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    kids.flat().forEach((c) => c != null && c !== false && n.append(c.nodeType ? c : document.createTextNode(c)));
    return n;
  };
  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const uniq = (a) => [...new Set(a)];
  const hash = (s) => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };
  const strip = (html) => html.replace(/<[^>]+>/g, " ");

  /* answer normalisation for fill-in-the-blank */
  const NUMS = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, forty: 40 };
  const norm = (s) => {
    s = String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    s = s.replace(/[ʿʾ'’‘`ʻ]/g, "").replace(/[-–—_.,;:!?()%"“”]/g, " ");
    s = s.split(/\s+/).filter((w) => w && !["al", "the", "a", "an", "imam", "ah"].includes(w)).map((w) => (w in NUMS ? String(NUMS[w]) : w)).join("");
    return s.replace(/^al(?=[a-z]{4,})/, "");
  };
  const lev = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };
  const answerOk = (given, accepted) => {
    const g = norm(given);
    if (!g) return false;
    return accepted.some((a) => {
      const n = norm(a);
      if (g === n) return true;
      if (/^\d/.test(n) || n.length < 5) return false;
      return lev(g, n) <= (n.length >= 9 ? 2 : 1);
    });
  };

  /* ---------- build topics ---------- */
  const TOPICS = [buildTextsTopic(), ...BOOK_TOPICS].map((t) => {
    const raw = t.raw;
    const Q = [], B = [], C = [];
    const addQ = (q, a, o, x) => {
      o = uniq(o).filter((w) => w !== a);
      if (o.length >= 3) Q.push({ id: t.id + ":q:" + hash(q + a), q, a, o, x, topic: t });
    };
    (t.mcq || []).forEach((m) => (raw ? addQ(m.q, m.a, m.o, m.x) : addQ(m[0], m[1], m.slice(2, 5), m[5])));
    (t.blanks || []).forEach((b) => {
      const o = raw ? b : { t: b[0], a: b[1].split("|") };
      B.push({ id: t.id + ":b:" + hash(o.t), t: o.t, a: o.a, topic: t });
    });
    (t.cards || []).forEach((c) => (raw ? C.push({ f: c.f, b: c.b }) : C.push({ f: c[0], b: c[1] })));
    (t.sorts || []).forEach((s) => {
      const names = Object.keys(s.b);
      names.forEach((name) => {
        if (!s.nocard && s.b[name].length > 1) C.push({ f: `${s.p}<br><strong>${name}</strong>`, b: "• " + s.b[name].join("<br>• ") });
        if (s.noq) return;
        const others = names.filter((n) => n !== name).flatMap((n) => s.b[n]);
        s.b[name].forEach((item) => addQ(`<small>${s.p}</small>Which of these is: <strong>${name}</strong>?`, item, others));
        // dedupe: the question text is identical for every item in a bucket, so the id uses q+a
      });
      // reverse direction: given the item, pick the bucket
      if (!s.noq && names.length >= 4) s.b && names.forEach((name) => s.b[name].forEach((item) => addQ(`<small>${s.p}</small>${item}`, name, names.filter((n) => n !== name))));
    });
    (t.pairs || []).forEach((p) => {
      const rights = uniq(p.items.map((i) => i[1]));
      p.items.forEach(([l, r]) => {
        if (!p.nocard && !raw) C.push({ f: `<small>${p.p}</small>${l}`, b: r });
        if (!p.noq) addQ(`<small>${p.p}</small>${l}`, r, rights.filter((x) => x !== r));
      });
    });
    if (!raw) Q.filter((q) => !q.q.includes("<small>") && !/NOT|Which of these|Which is/.test(q.q)).forEach((q) => C.push({ f: q.q, b: q.a + (q.x ? `<br><small>${q.x}</small>` : "") }));
    C.forEach((c) => { c.id = t.id + ":c:" + hash(c.f); c.topic = t; });
    return Object.assign(t, { Q, B, C, P: (t.pairs || []).filter((p) => p.items.length >= 3), S: t.sorts || [] });
  });
  const GROUPS = uniq(TOPICS.map((t) => t.group));

  /* ---------- persistent state ---------- */
  const KEY = "ascent-study-v1";
  let store = { sel: TOPICS.map((t) => t.id), done: {}, known: {}, len: 15, best: {} };
  try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
  store.sel = store.sel.filter((id) => TOPICS.some((t) => t.id === id));
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
  const selected = () => TOPICS.filter((t) => store.sel.includes(t.id));
  const topicProgress = (t) => {
    const total = t.Q.length + t.B.length;
    const done = t.Q.filter((q) => store.done[q.id]).length + t.B.filter((b) => store.done[b.id]).length;
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  };
  const pool = (k) => selected().flatMap((t) => t[k]);
  const take = (items) => (store.len === 0 ? shuffle(items) : sample(items, store.len));
  // prefer questions not yet answered correctly
  const takeFresh = (items) => {
    const fresh = shuffle(items.filter((i) => !store.done[i.id]));
    const seen = shuffle(items.filter((i) => store.done[i.id]));
    const all = fresh.concat(seen);
    return shuffle(store.len === 0 ? all : all.slice(0, store.len));
  };

  /* ---------- shell ---------- */
  let cleanup = null;
  const mount = (...nodes) => {
    if (cleanup) { cleanup(); cleanup = null; }
    app.replaceChildren(...nodes.flat().filter(Boolean));
    window.scrollTo(0, 0);
  };
  const topbar = (title, right) =>
    el("header", { class: "topbar" },
      el("button", { class: "ghost", onclick: home, "aria-label": "Back to home" }, "← Home"),
      el("div", { class: "topbar-title" }, title),
      el("div", { class: "topbar-right" }, right || ""));
  const progressBar = (i, n) => el("div", { class: "bar" }, el("span", { style: `width:${(i / n) * 100}%` }));
  const tag = (t) => el("div", { class: "tag" }, t.title);
  const empty = (msg) => mount(topbar(""), el("div", { class: "card center" }, el("p", {}, msg), el("button", { class: "btn", onclick: home }, "Back to topics")));

  /* ---------- home ---------- */
  function home() {
    const modes = [
      ["Flashcards", "Flip, then sort into known and unknown", "C", flashcards, "cards"],
      ["Multiple choice", "Four options, instant feedback", "Q", quiz, "questions"],
      ["Fill in the blank", "Type the missing word or number", "B", fill, "blanks"],
      ["Match", "Pair up the two columns against the clock", "P", match, "sets"],
      ["Sort", "Drop each item into the right category", "S", sortGame, "sets"],
      ["Cheat sheet", "Everything laid out to read through", null, sheet, ""],
    ];
    const totals = selected().reduce((a, t) => { const p = topicProgress(t); a.d += p.done; a.t += p.total; return a; }, { d: 0, t: 0 });
    const all = TOPICS.reduce((a, t) => { const p = topicProgress(t); a.d += p.done; a.t += p.total; return a; }, { d: 0, t: 0 });

    const groupBlocks = GROUPS.map((g) => {
      const ts = TOPICS.filter((t) => t.group === g);
      const allOn = ts.every((t) => store.sel.includes(t.id));
      return el("section", { class: "group" },
        el("div", { class: "group-head" },
          el("h2", {}, g),
          el("button", { class: "link", onclick: () => {
            store.sel = allOn ? store.sel.filter((id) => !ts.some((t) => t.id === id)) : uniq(store.sel.concat(ts.map((t) => t.id)));
            save(); home();
          } }, allOn ? "Clear" : "Select all")),
        el("div", { class: "topics" }, ts.map((t) => {
          const p = topicProgress(t), on = store.sel.includes(t.id);
          return el("button", { class: "topic" + (on ? " on" : ""), "aria-pressed": String(on), onclick: () => {
            store.sel = on ? store.sel.filter((id) => id !== t.id) : store.sel.concat(t.id);
            save(); home();
          } },
            el("span", { class: "check", "aria-hidden": "true" }, on ? "✓" : ""),
            el("span", { class: "topic-main" }, el("span", { class: "topic-title" }, t.title), el("span", { class: "topic-sub" }, `${t.sub} · ${p.done}/${p.total} answered`)),
            el("span", { class: "ring", style: `--p:${p.pct}`, title: p.pct + "% answered correctly" }, el("span", {}, p.pct + "%")));
        })));
    });

    mount(
      el("header", { class: "hero" },
        el("div", { class: "hero-ar ar", lang: "ar" }, "مراقي السعادات"),
        el("h1", {}, "Ascent Study Guide"),
        el("p", {}, "Ḥanafī books and authors, plus Purification and Prayer from ", el("em", {}, "Ascent to Felicity"), " — up to Catching the Congregational Prayer."),
        el("div", { class: "overall" },
          el("div", { class: "bar big" }, el("span", { style: `width:${all.t ? (all.d / all.t) * 100 : 0}%` })),
          el("span", {}, `${all.d} of ${all.t} questions answered correctly so far`))),
      el("h2", { class: "step" }, el("span", {}, "1"), "Pick what to study"),
      el("div", { class: "quick" },
        el("button", { class: "link", onclick: () => { store.sel = TOPICS.map((t) => t.id); save(); home(); } }, "Everything"),
        el("button", { class: "link", onclick: () => { store.sel = []; save(); home(); } }, "Nothing")),
      groupBlocks,
      el("h2", { class: "step" }, el("span", {}, "2"), "Pick how to study"),
      el("div", { class: "len" }, el("span", {}, "Round length"),
        [[10, "10"], [15, "15"], [25, "25"], [0, "All"]].map(([n, label]) =>
          el("button", { class: "pill" + (store.len === n ? " on" : ""), onclick: () => { store.len = n; save(); home(); } }, label))),
      el("div", { class: "modes" }, modes.map(([name, desc, key, fn, unit]) => {
        const count = key ? pool(key).length : null;
        const dis = store.sel.length === 0 || count === 0;
        return el("button", { class: "mode", disabled: dis, onclick: fn },
          el("strong", {}, name), el("span", {}, desc),
          count != null ? el("span", { class: "count" }, `${count} ${unit}`) : null);
      })),
      store.sel.length === 0 ? el("p", { class: "muted center" }, "Select at least one topic above.") : el("p", { class: "muted center" }, `${store.sel.length} topic${store.sel.length === 1 ? "" : "s"} selected · ${totals.d}/${totals.t} answered`),
      el("footer", {},
        el("button", { class: "link", onclick: () => { if (confirm("Reset all progress on this device?")) { store.done = {}; store.known = {}; store.best = {}; save(); home(); } } }, "Reset progress"),
        el("span", { class: "muted" }, "Progress is saved on this device only.")));
  }

  /* ---------- results ---------- */
  function results(title, right, total, missed, again, retryMissed) {
    const pct = total ? Math.round((right / total) * 100) : 0;
    const msg = pct === 100 ? "Perfect round." : pct >= 85 ? "Strong round." : pct >= 60 ? "Getting there — review the misses." : "Go over the cheat sheet, then try again.";
    mount(topbar(title),
      el("div", { class: "card center" },
        el("div", { class: "score ring xl", style: `--p:${pct}` }, el("span", {}, pct + "%")),
        el("h2", {}, `${right} / ${total}`), el("p", { class: "muted" }, msg),
        el("div", { class: "row" },
          el("button", { class: "btn", onclick: again }, "New round"),
          missed.length && retryMissed ? el("button", { class: "btn alt", onclick: () => retryMissed(missed) }, `Retry ${missed.length} missed`) : null,
          el("button", { class: "btn ghost", onclick: home }, "Topics"))),
      missed.length ? el("div", { class: "card" }, el("h3", {}, "Review"), missed.map((m) =>
        el("div", { class: "review" }, el("div", { html: m.q }), el("div", { class: "good", html: "✓ " + m.a }), m.given ? el("div", { class: "bad", html: "✗ " + m.given }) : null))) : null);
  }

  /* ---------- multiple choice ---------- */
  function quiz(_, preset) {
    const qs = Array.isArray(preset) ? preset : takeFresh(pool("Q"));
    if (!qs.length) return empty("No questions for this selection.");
    let i = 0, right = 0; const missed = [];
    const show = () => {
      const q = qs[i];
      const opts = shuffle([q.a, ...sample(q.o, 3)]);
      let answered = false;
      const fb = el("div", { class: "feedback", "aria-live": "polite" });
      const next = el("button", { class: "btn next", hidden: true, onclick: () => (++i < qs.length ? show() : results("Multiple choice", right, qs.length, missed, quiz, (m) => quiz(null, m.map((x) => x.src)))) }, i + 1 < qs.length ? "Next →" : "See results");
      const buttons = opts.map((o, n) => el("button", { class: "opt", html: `<kbd>${n + 1}</kbd><span>${o}</span>`, onclick: () => choose(o, n) }));
      const choose = (o, n) => {
        if (answered) return; answered = true;
        const ok = o === q.a;
        buttons.forEach((b, k) => { b.disabled = true; if (opts[k] === q.a) b.classList.add("right"); });
        if (ok) { right++; store.done[q.id] = 1; fb.innerHTML = "<strong>Correct.</strong>" + (q.x ? " " + q.x : ""); fb.classList.add("ok"); }
        else { buttons[n].classList.add("wrong"); delete store.done[q.id]; missed.push({ q: q.q, a: q.a, given: o, src: q }); fb.innerHTML = `<strong>Not quite.</strong> ${q.x || "The answer is: " + q.a}`; fb.classList.add("no"); }
        save(); next.hidden = false; next.focus();
      };
      mount(topbar("Multiple choice", `${i + 1} / ${qs.length}`), progressBar(i, qs.length),
        el("div", { class: "card" }, tag(q.topic), el("div", { class: "question", html: q.q }), el("div", { class: "opts" }, buttons), fb, next));
      const onKey = (e) => {
        const n = "1234".indexOf(e.key);
        if (n > -1 && !answered) choose(opts[n], n);
      };
      document.addEventListener("keydown", onKey);
      cleanup = () => document.removeEventListener("keydown", onKey);
    };
    show();
  }

  /* ---------- fill in the blank ---------- */
  function fill(_, preset) {
    const qs = Array.isArray(preset) ? preset : takeFresh(pool("B"));
    if (!qs.length) return empty("No fill-in questions for this selection.");
    let i = 0, right = 0; const missed = [];
    const show = () => {
      const q = qs[i];
      const [pre, post] = q.t.split("___");
      const input = el("input", { type: "text", class: "blank", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Your answer", size: Math.max(6, Math.min(22, q.a[0].length + 3)) });
      const fb = el("div", { class: "feedback", "aria-live": "polite" });
      let answered = false;
      const done = (ok, given) => {
        answered = true; input.disabled = true; check.hidden = true; skip.hidden = true; next.hidden = false;
        if (ok) { right++; store.done[q.id] = 1; input.classList.add("right"); fb.innerHTML = `<strong>Correct.</strong> ${q.a[0]}`; fb.classList.add("ok"); }
        else { delete store.done[q.id]; input.classList.add("wrong"); missed.push({ q: q.t.replace("___", "<u>&nbsp;?&nbsp;</u>"), a: q.a[0], given, src: q }); fb.innerHTML = `<strong>Answer:</strong> ${q.a[0]}`; fb.classList.add("no"); }
        save(); next.focus();
      };
      const submit = () => { if (!answered && input.value.trim()) done(answerOk(input.value, q.a), input.value.trim()); };
      const check = el("button", { class: "btn", onclick: submit }, "Check");
      const skip = el("button", { class: "btn ghost", onclick: () => done(false, "") }, "Show answer");
      const next = el("button", { class: "btn next", hidden: true, onclick: () => (++i < qs.length ? show() : results("Fill in the blank", right, qs.length, missed, fill, (m) => fill(null, m.map((x) => x.src)))) }, i + 1 < qs.length ? "Next →" : "See results");
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
      mount(topbar("Fill in the blank", `${i + 1} / ${qs.length}`), progressBar(i, qs.length),
        el("div", { class: "card" }, tag(q.topic),
          el("p", { class: "question fillq" }, pre, input, post),
          el("p", { class: "muted small" }, "Spelling is forgiving — accents and “al-” don't matter."),
          fb, el("div", { class: "row" }, check, skip, next)));
      input.focus();
    };
    show();
  }

  /* ---------- flashcards ---------- */
  function flashcards() {
    let deck = take(pool("C"));
    if (!deck.length) return empty("No cards for this selection.");
    const total = deck.length; let known = 0, again = [];
    const show = () => {
      if (!deck.length) {
        if (again.length) { deck = shuffle(again); again = []; return show(); }
        return mount(topbar("Flashcards"), el("div", { class: "card center" }, el("h2", {}, "Deck complete"), el("p", { class: "muted" }, `You went through all ${total} cards.`),
          el("div", { class: "row" }, el("button", { class: "btn", onclick: flashcards }, "New deck"), el("button", { class: "btn ghost", onclick: home }, "Topics"))));
      }
      const c = deck[0];
      const card = el("button", { class: "flash", "aria-label": "Flip card", onclick: () => flip() },
        el("div", { class: "flash-inner" },
          el("div", { class: "face front" }, tag(c.topic), el("div", { class: "flash-text", html: c.f }), el("span", { class: "hint" }, "Tap to flip")),
          el("div", { class: "face back" }, tag(c.topic), el("div", { class: "flash-text", html: c.b }))));
      const flip = () => { card.classList.toggle("flipped"); actions.classList.add("show"); };
      const rate = (ok) => { deck.shift(); if (ok) { known++; store.known[c.id] = 1; } else { again.push(c); delete store.known[c.id]; } save(); show(); };
      const actions = el("div", { class: "row rate" },
        el("button", { class: "btn bad", onclick: () => rate(false) }, "Still learning"),
        el("button", { class: "btn good", onclick: () => rate(true) }, "Got it"));
      mount(topbar("Flashcards", `${known} / ${total}`), progressBar(known, total), card, actions,
        el("p", { class: "muted center small" }, "Space flips · ← still learning · → got it"));
      const onKey = (e) => {
        if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
        else if (e.key === "ArrowRight") rate(true);
        else if (e.key === "ArrowLeft") rate(false);
      };
      document.addEventListener("keydown", onKey);
      cleanup = () => document.removeEventListener("keydown", onKey);
    };
    show();
  }

  /* ---------- match ---------- */
  function match() {
    const sets = pool("P");
    if (!sets.length) return empty("No matching sets for this selection.");
    const ROUNDS = Math.min(5, Math.max(3, sets.length));
    let round = 0, mistakes = 0; const start = Date.now();
    const show = () => {
      const set = sets[Math.floor(Math.random() * sets.length)];
      const picked = [], usedL = new Set(), usedR = new Set();
      shuffle(set.items).forEach(([l, r]) => { if (picked.length < 5 && !usedL.has(l) && !usedR.has(r)) { picked.push([l, r]); usedL.add(l); usedR.add(r); } });
      if (picked.length < 3) return show();
      let sel = null, left = picked.length;
      const topic = TOPICS.find((t) => t.P.includes(set));
      const mk = (text, side, key) => {
        const b = el("button", { class: "tile", html: text, onclick: () => tap(b, side, key) });
        return b;
      };
      const tap = (b, side, key) => {
        if (b.classList.contains("done")) return;
        if (!sel || sel.side === side) { if (sel) sel.b.classList.remove("sel"); sel = { b, side, key }; b.classList.add("sel"); return; }
        if (sel.key === key) {
          [b, sel.b].forEach((x) => { x.classList.remove("sel"); x.classList.add("done"); x.disabled = true; });
          sel = null;
          if (--left === 0) setTimeout(() => (++round < ROUNDS ? show() : finish()), 450);
        } else {
          mistakes++; const a = sel.b; sel = null;
          [a, b].forEach((x) => { x.classList.remove("sel"); x.classList.add("shake"); setTimeout(() => x.classList.remove("shake"), 400); });
        }
      };
      mount(topbar("Match", `Round ${round + 1} / ${ROUNDS}`), progressBar(round, ROUNDS),
        el("div", { class: "card" }, tag(topic), el("p", { class: "question small-q" }, set.p),
          el("div", { class: "matchgrid" },
            el("div", { class: "col" }, shuffle(picked).map(([l], k) => mk(l, "l", l))),
            el("div", { class: "col" }, shuffle(picked).map(([l, r]) => mk(r, "r", l))))),
        el("p", { class: "muted center small" }, "Tap one on the left, then its partner on the right."));
    };
    const finish = () => {
      const secs = Math.round((Date.now() - start) / 1000);
      mount(topbar("Match"), el("div", { class: "card center" }, el("h2", {}, "All matched"),
        el("p", {}, `${secs} seconds · ${mistakes} mistake${mistakes === 1 ? "" : "s"}`),
        el("div", { class: "row" }, el("button", { class: "btn", onclick: match }, "Play again"), el("button", { class: "btn ghost", onclick: home }, "Topics"))));
    };
    show();
  }

  /* ---------- sort ---------- */
  function sortGame() {
    const sets = shuffle(pool("S"));
    if (!sets.length) return empty("No sorting sets for this selection.");
    let si = 0, right = 0, total = 0; const missed = [];
    const playSet = () => {
      const set = sets[si];
      const topic = TOPICS.find((t) => t.S.includes(set));
      const names = Object.keys(set.b);
      const items = sample(names.flatMap((n) => set.b[n].map((item) => ({ item, n }))), 12);
      let i = 0;
      const show = () => {
        if (i >= items.length) return between();
        const it = items[i]; let answered = false;
        const fb = el("div", { class: "feedback", "aria-live": "polite" });
        const btns = names.map((n) => el("button", { class: "bucket", onclick: () => {
          if (answered) return; answered = true; total++;
          btns.forEach((b, k) => { b.disabled = true; if (names[k] === it.n) b.classList.add("right"); });
          if (n === it.n) { right++; setTimeout(() => { i++; show(); }, 500); }
          else {
            btns[names.indexOf(n)].classList.add("wrong");
            missed.push({ q: `<small>${set.p}</small>${it.item}`, a: it.n, given: n });
            fb.innerHTML = `It belongs under <strong>${it.n}</strong>.`; fb.classList.add("no");
            fb.after(el("button", { class: "btn next", onclick: () => { i++; show(); } }, "Next →"));
          }
        } }, n));
        mount(topbar("Sort", `${i + 1} / ${items.length}`), progressBar(i, items.length),
          el("div", { class: "card" }, tag(topic), el("p", { class: "question small-q" }, set.p),
            el("div", { class: "sortitem", html: it.item }),
            el("div", { class: "buckets n" + names.length }, btns), fb));
      };
      show();
    };
    const between = () => {
      si++;
      if (si >= sets.length || si >= 4) return results("Sort", right, total, missed, sortGame, null);
      playSet();
    };
    playSet();
  }

  /* ---------- cheat sheet ---------- */
  function sheet() {
    const ts = selected();
    if (!ts.length) return empty("Select a topic first.");
    mount(topbar("Cheat sheet"),
      el("nav", { class: "toc card" }, ts.map((t) => el("a", { href: "#s-" + t.id, onclick: (e) => { e.preventDefault(); document.getElementById("s-" + t.id).scrollIntoView({ behavior: "smooth" }); } }, t.title))),
      ts.map((t) => {
        const sec = el("section", { class: "card sheet", id: "s-" + t.id }, el("div", { class: "tag" }, t.group + " · " + t.sub), el("h2", {}, t.title));
        if (t.sheet) { sec.append(el("div", { html: t.sheet })); return sec; }
        t.S.forEach((s) => {
          sec.append(el("h3", {}, s.p), el("div", { class: "cols" }, Object.keys(s.b).map((n) => el("div", { class: "listbox" }, el("h4", {}, n), el("ul", {}, s.b[n].map((x) => el("li", { html: x })))))));
        });
        (t.pairs || []).forEach((p) => {
          sec.append(el("h3", {}, p.p), el("div", { class: "tablewrap" }, el("table", {}, el("tbody", {}, p.items.map(([l, r]) => el("tr", {}, el("td", { html: l }), el("td", { html: r })))))));
        });
        const facts = (t.cards || []);
        if (facts.length) sec.append(el("h3", {}, "Key points"), el("dl", {}, facts.flatMap((c) => [el("dt", { html: c[0] }), el("dd", { html: c[1] })])));
        const qa = t.Q.filter((q) => !q.q.includes("<small>"));
        const det = el("details", {}, el("summary", {}, `All ${qa.length} question-and-answer pairs`), el("dl", { class: "qa" }, qa.flatMap((q) => [el("dt", { html: q.q }), el("dd", { html: q.a })])));
        sec.append(det);
        return sec;
      }));
  }

  home();
})();
