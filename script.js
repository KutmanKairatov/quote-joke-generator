// ===== Random Quote and Joke Generator =====
const API = "https://dummyjson.com/quotes";
const FAV_KEY = "quotes.favorites";

const $ = (id) => document.getElementById(id);
const quoteTextEl = $("quote-text");
const quoteAuthorEl = $("quote-author");
const button = $("btn");
const errorEl = $("error");

let current = null;          // текущая цитата { id, quote, author }
let allQuotes = null;        // все цитаты (для категорий, поиска и цитаты дня)
let allPromise = null;
let favorites = loadFavs();

// Слова-подсказки для категорий (в API категорий нет, фильтруем по тексту)
const CATEGORIES = {
  motivation: ["dream", "goal", "believe", "never give", "courage", "brave", "action", "begin", "start", "persist", "effort", "achieve", "strive", "try", "work hard", "inspire"],
  love: ["love", "heart", "friend", "kind", "passion", "romance", "beloved", "affection"],
  life: ["life", "live", "living", "death", "time", "day", "world", "experience", "journey"],
  success: ["success", "succeed", "win", "victory", "fail", "wealth", "money", "fortune", "achievement", "ambition", "opportunity"],
  philosophy: ["truth", "wisdom", "mind", "knowledge", "soul", "reason", "think", "thought", "virtue", "nature", "know", "universe", "god"]
};

// ---------- localStorage ----------
function loadFavs() {
  try {
    const v = JSON.parse(localStorage.getItem(FAV_KEY));
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}
function saveFavs() {
  try { localStorage.setItem(FAV_KEY, JSON.stringify(favorites)); } catch { /* хранилище выключено */ }
}

// ---------- API ----------
async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Network error: " + res.status);
  return res.json();
}

function getAll() {
  if (!allPromise) {
    allPromise = fetchJson(API + "?limit=0&select=quote,author")
      .then((d) => (allQuotes = d.quotes))
      .catch((e) => { allPromise = null; throw e; });
  }
  return allPromise;
}

const showError = (m) => { errorEl.textContent = m; errorEl.classList.remove("hidden"); };
const clearError = () => { errorEl.textContent = ""; errorEl.classList.add("hidden"); };

function notice(msg) {
  const n = $("notice");
  n.textContent = msg;
  n.classList.remove("hidden");
  clearTimeout(notice.t);
  notice.t = setTimeout(() => n.classList.add("hidden"), 2500);
}

// ---------- 1. Случайная цитата с автором ----------
function show(q) {
  current = q;
  quoteTextEl.textContent = q.quote;
  quoteAuthorEl.textContent = q.author ? "— " + q.author : "— Неизвестный автор";
  updateShare();
  updateFavButton();
}

async function loadQuote() {
  clearError();
  quoteTextEl.textContent = "Загрузка...";
  quoteAuthorEl.textContent = "—";
  button.disabled = true;
  try {
    const category = $("category").value;
    if (category === "all") {
      const data = await fetchJson(API + "/random");
      if (typeof data.quote !== "string" || !data.quote.trim()) throw new Error("Invalid API response");
      show(data);
    } else {
      // ---------- 2. Фильтрация по категориям ----------
      const list = byCategory(await getAll(), category);
      if (!list.length) throw new Error("В этой категории нет цитат");
      show(list[Math.floor(Math.random() * list.length)]);
    }
  } catch (err) {
    console.error(err);
    showError("Не удалось загрузить цитату. Попробуйте ещё раз.");
    quoteTextEl.textContent = "Ошибка.";
  } finally {
    button.disabled = false;
  }
}

function byCategory(quotes, category) {
  const words = CATEGORIES[category];
  return quotes.filter((q) => {
    const t = q.quote.toLowerCase();
    return words.some((w) => t.includes(w));
  });
}

button.addEventListener("click", loadQuote);
$("category").addEventListener("change", loadQuote);

// ---------- 3. Избранные цитаты (LocalStorage, можно удалять) ----------
const sameQuote = (a, b) => a.quote === b.quote && a.author === b.author;
const isFav = (q) => !!q && favorites.some((f) => sameQuote(f, q));

function updateFavButton() {
  $("fav-btn").textContent = isFav(current) ? "★ В избранном" : "☆ В избранное";
}

$("fav-btn").addEventListener("click", () => {
  if (!current) return;
  if (isFav(current)) favorites = favorites.filter((f) => !sameQuote(f, current));
  else favorites.unshift({ quote: current.quote, author: current.author });
  saveFavs();
  updateFavButton();
  renderFavs();
});

$("clear-fav").addEventListener("click", () => {
  favorites = [];
  saveFavs();
  updateFavButton();
  renderFavs();
});

function quoteItem(q, onDelete) {
  const li = document.createElement("li");
  const box = document.createElement("div");
  const p = document.createElement("p");
  p.textContent = q.quote;
  const a = document.createElement("small");
  a.textContent = "— " + (q.author || "Неизвестный автор");
  box.append(p, a);
  li.appendChild(box);
  if (onDelete) {
    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "✕";
    del.title = "Удалить";
    del.addEventListener("click", onDelete);
    li.appendChild(del);
  } else {
    box.classList.add("clickable");
    box.title = "Показать вверху";
    box.addEventListener("click", () => { show(q); window.scrollTo({ top: 0, behavior: "smooth" }); });
  }
  return li;
}

function renderFavs() {
  const ul = $("favorites");
  ul.innerHTML = "";
  if (!favorites.length) {
    ul.innerHTML = '<li class="empty">Пока пусто. Нажмите «☆ В избранное».</li>';
    return;
  }
  favorites.forEach((q) =>
    ul.appendChild(quoteItem(q, () => {
      favorites = favorites.filter((f) => f !== q);
      saveFavs();
      updateFavButton();
      renderFavs();
    }))
  );
}

// ---------- 4. Поиск по автору или ключевому слову ----------
$("search-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const q = $("search-input").value.trim().toLowerCase();
  const ul = $("search-results");
  clearError();
  if (!q) { ul.innerHTML = '<li class="empty">Введите автора или слово.</li>'; return; }
  ul.innerHTML = '<li class="empty">Поиск...</li>';
  try {
    const found = (await getAll()).filter((x) => x.author.toLowerCase().includes(q) || x.quote.toLowerCase().includes(q));
    ul.innerHTML = "";
    if (!found.length) { ul.innerHTML = '<li class="empty">Ничего не найдено.</li>'; return; }
    found.slice(0, 20).forEach((x) => ul.appendChild(quoteItem(x)));
    if (found.length > 20) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = `Показано 20 из ${found.length}. Уточните запрос.`;
      ul.appendChild(li);
    }
  } catch (err) {
    console.error(err);
    ul.innerHTML = "";
    showError("Не удалось выполнить поиск.");
  }
});

// ---------- 5. Поделиться цитатой ----------
const fullText = () => (current ? `«${current.quote}» — ${current.author || "Неизвестный автор"}` : "");

function updateShare() {
  const t = encodeURIComponent(fullText());
  $("share-tg").href = "https://t.me/share/url?url=%20&text=" + t;
  $("share-wa").href = "https://wa.me/?text=" + t;
  $("share-x").href = "https://twitter.com/intent/tweet?text=" + t;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");   // запасной способ
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { /* нет доступа */ }
    ta.remove();
    return ok;
  }
}

$("copy-btn").addEventListener("click", async () => {
  if (!current) return;
  notice((await copyText(fullText())) ? "Цитата скопирована" : "Не удалось скопировать");
});

$("share-btn").addEventListener("click", async () => {
  if (!current) return;
  if (navigator.share) {
    try { await navigator.share({ text: fullText() }); return; } catch { /* отменено */ }
  }
  $("share-links").classList.toggle("hidden");
});

// ---------- 6. Цитата дня (одна и та же весь день) ----------
async function loadDaily() {
  try {
    const list = await getAll();
    const d = new Date();
    const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    const q = list[day % list.length];
    $("daily-text").textContent = q.quote;
    $("daily-author").textContent = "— " + (q.author || "Неизвестный автор");
  } catch (e) {
    console.error(e);
    $("daily-text").textContent = "Не удалось загрузить цитату дня.";
  }
}

renderFavs();
loadQuote();
loadDaily();


// =====================================================
//                      ШУТКИ (JokeAPI)
// =====================================================
const JOKE_API = "https://v2.jokeapi.dev/joke/";
const JOKE_FAV_KEY = "jokes.favorites";
let joke = null;                       // { setup, delivery }
let jokeFavs = loadJokeFavs();

function loadJokeFavs() {
  try {
    const v = JSON.parse(localStorage.getItem(JOKE_FAV_KEY));
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}
function saveJokeFavs() {
  try { localStorage.setItem(JOKE_FAV_KEY, JSON.stringify(jokeFavs)); } catch { /* хранилище выключено */ }
}

// Переключение вкладок
function switchTab(name) {
  const jokes = name === "jokes";
  $("quotes-view").classList.toggle("hidden", jokes);
  $("jokes-view").classList.toggle("hidden", !jokes);
  $("tab-quotes").classList.toggle("active", !jokes);
  $("tab-jokes").classList.toggle("active", jokes);
  $("tab-quotes").setAttribute("aria-selected", String(!jokes));
  $("tab-jokes").setAttribute("aria-selected", String(jokes));
  if (jokes && !joke) loadJoke();
}
$("tab-quotes").addEventListener("click", () => switchTab("quotes"));
$("tab-jokes").addEventListener("click", () => switchTab("jokes"));

const jokeText = (j) => (j.delivery ? j.setup + "\n" + j.delivery : j.setup);
const sameJoke = (a, b) => a.setup === b.setup && (a.delivery || "") === (b.delivery || "");
const isJokeFav = (j) => !!j && jokeFavs.some((f) => sameJoke(f, j));

function showJoke(j, category) {
  joke = j;
  $("joke-setup").textContent = j.setup;
  const d = $("joke-delivery");
  d.textContent = j.delivery || "";
  d.classList.add("hidden");                       // ответ скрыт, пока не нажмут «Показать ответ»
  $("joke-reveal").classList.toggle("hidden", !j.delivery);
  $("joke-cat").textContent = category ? "Категория: " + category : "";
  updateJokeFav();
}

async function loadJoke() {
  const err = $("joke-error");
  err.classList.add("hidden");
  $("joke-setup").textContent = "Загрузка...";
  $("joke-delivery").classList.add("hidden");
  $("joke-cat").textContent = "";
  $("joke-btn").disabled = true;
  try {
    // safe-mode убирает 18+ шутки; blacklistFlags — нежелательные темы
    const url = JOKE_API + $("joke-category").value +
      "?safe-mode&blacklistFlags=nsfw,religious,political,racist,sexist,explicit&type=single,twopart";
    const data = await fetchJson(url);
    if (data.error) throw new Error(data.message || "API error");
    if (data.type === "twopart") {
      if (!data.setup || !data.delivery) throw new Error("Invalid API response");
      showJoke({ setup: data.setup, delivery: data.delivery }, data.category);
    } else {
      if (!data.joke) throw new Error("Invalid API response");
      showJoke({ setup: data.joke, delivery: "" }, data.category);
    }
  } catch (e) {
    console.error(e);
    err.textContent = "Не удалось загрузить шутку. Попробуйте ещё раз.";
    err.classList.remove("hidden");
    $("joke-setup").textContent = "Ошибка.";
    joke = null;
  } finally {
    $("joke-btn").disabled = false;
  }
}

$("joke-btn").addEventListener("click", loadJoke);
$("joke-category").addEventListener("change", loadJoke);
$("joke-reveal").addEventListener("click", () => $("joke-delivery").classList.remove("hidden"));

// Избранные шутки
function updateJokeFav() {
  $("joke-fav").textContent = isJokeFav(joke) ? "★ В избранном" : "☆ В избранное";
}
$("joke-fav").addEventListener("click", () => {
  if (!joke) return;
  if (isJokeFav(joke)) jokeFavs = jokeFavs.filter((f) => !sameJoke(f, joke));
  else jokeFavs.unshift({ setup: joke.setup, delivery: joke.delivery });
  saveJokeFavs();
  updateJokeFav();
  renderJokeFavs();
});
$("joke-clear").addEventListener("click", () => {
  jokeFavs = [];
  saveJokeFavs();
  updateJokeFav();
  renderJokeFavs();
});
function renderJokeFavs() {
  const ul = $("joke-favs");
  ul.innerHTML = "";
  if (!jokeFavs.length) {
    ul.innerHTML = '<li class="empty">Пока пусто. Нажмите «☆ В избранное».</li>';
    return;
  }
  jokeFavs.forEach((j) => {
    const li = document.createElement("li");
    const box = document.createElement("div");
    const p = document.createElement("p");
    p.textContent = j.setup;
    box.appendChild(p);
    if (j.delivery) {
      const s = document.createElement("small");
      s.textContent = j.delivery;
      box.appendChild(s);
    }
    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "✕";
    del.title = "Удалить";
    del.addEventListener("click", () => {
      jokeFavs = jokeFavs.filter((f) => f !== j);
      saveJokeFavs();
      updateJokeFav();
      renderJokeFavs();
    });
    li.append(box, del);
    ul.appendChild(li);
  });
}

$("joke-copy").addEventListener("click", async () => {
  if (!joke) return;
  notice((await copyText(jokeText(joke))) ? "Шутка скопирована" : "Не удалось скопировать");
});

renderJokeFavs();
