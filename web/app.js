"use strict";

const PER_SONG = 25;      // matches stored for each song
const MAX_OPTIONS = 60;   // suggestions shown at once
const $ = (id) => document.getElementById(id);
const input = $("song"), list = $("options"), count = $("count");

let songs = [];           // [title, artist]
let searchable = [];
let matches;              // Uint8Array holding little-endian 16-bit song numbers
let chosen = -1;
let options = [];
let active = -1;
let run = 0;              // goes up with each new set of results, so late covers are dropped

// Rainbow title, one hue per letter
const name = "MeLoVerse ☊";
$("title").replaceChildren(...[...name].map((letter, i) => {
  const span = document.createElement("span");
  span.textContent = letter;
  span.style.color = `hsl(${(i * 360) / name.length} 65% 62%)`;
  return span;
}));

const simplify = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, " ").trim();

/* ---------- choosing a song ---------- */

function openList() {
  const words = simplify(input.value).split(" ").filter(Boolean);
  const label = chosen >= 0 ? songs[chosen][0] : "";
  const all = !words.length || input.value === label;   // an untouched field lists everything
  options = [];
  for (let i = 0; i < songs.length && options.length < MAX_OPTIONS; i++) {
    if (all || words.every((w) => searchable[i].includes(` ${w}`))) options.push(i);
  }
  active = options.length && !all ? 0 : -1;
  list.replaceChildren(...options.map((song, row) => {
    const li = document.createElement("li");
    li.id = `option-${row}`;
    li.setAttribute("role", "option");
    const artist = document.createElement("span");
    artist.textContent = ` by ${songs[song][1]}`;
    li.append(songs[song][0], artist);
    return li;
  }));
  if (!options.length) {
    const li = document.createElement("li");
    li.className = "note";
    li.textContent = "Not in this list of 10,000 songs. Try another title or artist.";
    list.append(li);
  }
  list.hidden = false;
  list.scrollTop = 0;
  input.setAttribute("aria-expanded", "true");
  highlight();
}

function closeList() {
  list.hidden = true;
  input.setAttribute("aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
}

function highlight() {
  [...list.querySelectorAll("[role=option]")].forEach((li, i) => li.setAttribute("aria-selected", String(i === active)));
  if (active < 0) return input.removeAttribute("aria-activedescendant");
  input.setAttribute("aria-activedescendant", `option-${active}`);
  list.children[active].scrollIntoView({ block: "nearest" });
}

input.addEventListener("input", openList);
input.addEventListener("click", () => { if (list.hidden) { input.select(); openList(); } });
input.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    if (list.hidden) return openList();
    if (!options.length) return;
    const step = e.key === "ArrowDown" ? 1 : -1;
    active = active < 0 ? (step > 0 ? 0 : options.length - 1) : (active + step + options.length) % options.length;
    highlight();
  } else if (e.key === "Enter" && !list.hidden && active >= 0) {
    e.preventDefault();
    choose(options[active]);
  } else if (e.key === "Escape") {
    closeList();
  }
});
input.addEventListener("blur", () => {
  closeList();
  if (chosen >= 0) input.value = songs[chosen][0];
});
list.addEventListener("mousedown", (e) => e.preventDefault());   // keep focus in the field
list.addEventListener("click", (e) => {
  const li = e.target.closest("[role=option]");
  if (li) choose(options[[...list.children].indexOf(li)]);
});
count.addEventListener("change", () => { if (chosen >= 0) show(); });
$("random").addEventListener("click", () => choose(Math.floor(Math.random() * songs.length)));

function choose(song) {
  chosen = song;
  input.value = songs[song][0];
  closeList();
  show();
}

/* ---------- results ---------- */

function matchesFor(song, n) {
  return Array.from({ length: n }, (_, k) => {
    const at = (song * PER_SONG + k) * 2;
    return matches[at] | (matches[at + 1] << 8);
  });
}

function emptyCover(box, song) {
  box.replaceChildren();
  box.style.setProperty("--hue", String((song * 47) % 360));
}

function show() {
  const thisRun = ++run;
  const [title, artist] = songs[chosen];
  $("chosen-title").textContent = title;
  $("chosen-artist").textContent = artist;
  emptyCover($("chosen-cover"), chosen);
  const wanted = [[chosen, $("chosen-cover")]];

  $("matches").replaceChildren(...matchesFor(chosen, Number(count.value)).map((song) => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.title = `Find songs like ${songs[song][0]}`;
    const cover = document.createElement("div");
    cover.className = "cover";
    emptyCover(cover, song);
    const strong = document.createElement("strong");
    strong.textContent = songs[song][0];
    const by = document.createElement("span");
    by.textContent = songs[song][1];
    button.append(cover, strong, by);
    button.addEventListener("click", () => {
      choose(song);
      $("results").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    li.append(button);
    wanted.push([song, cover]);
    return li;
  }));
  $("results").hidden = false;
  loadCovers(wanted, thisRun);
}

/* ---------- album covers ---------- */

const covers = new Map();   // song number -> image address, or null when there is none

async function findCover(song) {
  if (covers.has(song)) return covers.get(song);
  const [title, artist] = songs[song];
  const query = new URLSearchParams({ term: `${artist} ${title}`, entity: "song", limit: "8" });
  const reply = await fetch(`https://itunes.apple.com/search?${query}`);
  if (!reply.ok) throw new Error(String(reply.status));
  const want = simplify(artist), wantTitle = simplify(title);
  // Only accept a cover by the same artist, preferring the same title
  const same = (await reply.json()).results.filter((r) => {
    const got = simplify(r.artistName || "");
    return r.artworkUrl100 && got && (got.includes(want) || want.includes(got));
  });
  const best = same.find((r) => simplify(r.trackName || "").startsWith(wantTitle)) || same[0];
  const url = best ? best.artworkUrl100.replace("100x100", "400x400") : null;
  covers.set(song, url);
  return url;
}

async function loadCovers(wanted, thisRun) {
  const queue = [...wanted];
  let pauses = 0;
  const worker = async () => {
    while (queue.length && thisRun === run) {
      const [song, box] = queue.shift();
      let url;
      try {
        url = await findCover(song);
      } catch {
        // Apple limits how often one visitor can search, so wait and try this one again
        if (++pauses > 12) return;
        queue.unshift([song, box]);
        await new Promise((done) => setTimeout(done, 15000));
        continue;
      }
      if (!url || thisRun !== run) continue;
      const img = new Image();
      img.alt = "";
      img.onload = () => { if (thisRun === run) box.replaceChildren(img); };
      img.src = url;
    }
  };
  await Promise.all([worker(), worker(), worker()]);
}

/* ---------- start ---------- */

(async () => {
  try {
    const reply = await fetch("songs.json");
    if (!reply.ok) throw new Error(String(reply.status));
    const data = await reply.json();
    songs = data.songs;
    matches = Uint8Array.from(atob(data.matches), (c) => c.charCodeAt(0));
    if (matches.length !== songs.length * PER_SONG * 2) throw new Error("songs.json is incomplete");
    searchable = songs.map((s) => ` ${simplify(s.join(" "))}`);
    input.disabled = $("random").disabled = false;
    input.placeholder = "Search 10,000 songs";
    choose(0);
  } catch {
    input.placeholder = "Songs unavailable";
    $("message").textContent = "The song list didn't load. Check your connection, then reload the page.";
  }
})();
