"use strict";

const get = id => document.getElementById(id);
const dialog = get("detail-dialog");
const content = get("dialog-content");
const textNode = (tag, value, className) => {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
};
const genreBadge = genre => {
  const badge = textNode("span", genre, "tag");
  badge.dataset.genre = genre;
  return badge;
};
const link = (label, href, className = "text-btn", external = false) => {
  const node = textNode("a", label, className);
  node.href = href;
  if (external) {
    node.target = "_blank";
    node.rel = "noopener";
  }
  return node;
};
const action = (label, className, handler) => {
  const node = textNode("button", label, className);
  node.type = "button";
  node.addEventListener("click", handler);
  return node;
};
function showDialog(title, body) {
  dialog.classList.remove("poster-dialog");
  const heading = textNode("h2", title);
  heading.id = "dialog-title";
  heading.tabIndex = -1;
  content.replaceChildren(heading, ...body);
  if (!dialog.open) dialog.showModal();
  heading.focus();
}

const pastEvent = {day: 30, month: "ноября", title: "Без спойлеров", description: "Делимся первыми впечатлениями от прочитанного."};
const events = [
  {day: 3, title: "Фото-день", description: "Отправляем фото наших уютных чтений"},
  {day: 6, title: "Книжный мем", description: "Делимся книжными мемами"},
  {day: 8, title: "День фактов", description: "Обсуждаем факты о книгах, которые сейчас читаем в клубе"},
  {day: 11, title: "Книга на экране и кастинг мечты", description: "Обсуждаем экранизации, образы героев, и кто из актёров хорошо сыграл бы книжных персонажей"},
  {day: 14, title: "Чек-пойнт", description: "Сверяемся, кто на какой странице"},
  {day: 16, title: "Собираем мудборд", description: "Собираем несколько изображений, передающих атмосферу книги"},
  {day: 18, title: "Музыка книги", description: "Отправляем треки, которые подходят к атмосфере произведения"},
  {day: 21, title: "Книжная закладка", description: "Обсуждаем любимые цитаты, фразы или моменты из книги"},
  {day: 23, title: "Обсуждаем «Сияние»", file: "meeting-king.ics"},
  {day: 24, title: "Обсуждаем «Вечера на хуторе близ Диканьки»", file: "meeting-gogol.ics"}
];
const dateLabel = event => event.day + " " + (event.month || "декабря");
const eventFormat = event => event.file ? "18:00 мск · Онлайн-встреча" : "Активность в чате";

function openEvent(event) {
  const body = [
    textNode("p", dateLabel(event) + " 2026"),
    textNode("p", event.file ? "Онлайн-встреча в 18:00 мск." : event.description, "muted")
  ];
  if (event.file) {
    const actions = textNode("div", "", "dialog-actions");
    const download = link("Добавить в календарь (.ics)", event.file + "?v=msk", "button secondary");
    download.download = event.file;
    actions.append(download);
    body.push(actions);
  }
  showDialog(event.title, body);
}

function eventRow(event, showMonth = false) {
  const button = action("", "event-row", () => openEvent(event));
  const day = textNode("span", event.day, "event-day");
  const description = textNode("span", "");
  description.append(textNode("strong", event.title), textNode("small",
    (showMonth ? dateLabel(event) + " · " : "") + eventFormat(event)));
  button.append(day, description);
  return button;
}

get("all-events").addEventListener("click", () => {
  showDialog("События клуба", [
    ...[pastEvent, ...events].map(event => eventRow(event, true)),
    action("Открыть афишу декабря", "button secondary", openPoster)
  ]);
});

function openPoster() {
  const image = document.createElement("img");
  image.src = "calendar-december.webp";
  image.alt = "Иллюстрированный календарь книжного клуба на декабрь. Встречи 23 и 24 декабря в 18:00 мск.";
  image.width = 1280;
  image.height = 896;
  const chat = link("Подробности — в чате клуба", get("club-chat").href, "text-btn", true);
  const actions = textNode("div", "", "dialog-actions");
  actions.append(action("Все события списком", "button secondary", () => get("all-events").click()));
  const download = link("Скачать афишу", "calendar-december.webp", "text-btn");
  download.download = "Афиша книжного клуба — декабрь 2026.webp";
  actions.append(download);
  showDialog("Афиша декабря", [image, chat, actions]);
  dialog.classList.add("poster-dialog");
}
get("calendar-poster").addEventListener("click", openPoster);

const calendar = get("mini-calendar");
calendar.append(...["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map(day => textNode("span", day, "day-name")));
const november = action("30", "date", () => openEvent(pastEvent));
november.setAttribute("aria-label", "30 ноября. Без спойлеров");
calendar.append(november);
const today = new Intl.DateTimeFormat("sv-SE", {timeZone: "Europe/Moscow", dateStyle: "short"}).format(new Date());
for (let day = 1; day <= 31; day++) {
  const event = events.find(item => item.day === day);
  const node = event
    ? action(day, "date" + (event.file ? " meeting" : ""), () => openEvent(event))
    : textNode("span", day, "date");
  if (event) node.setAttribute("aria-label", dateLabel(event) + ". " + event.title);
  if (today === "2026-12-" + String(day).padStart(2, "0")) {
    node.classList.add("today");
    node.setAttribute("aria-current", "date");
  }
  calendar.append(node);
}
const meetings = events.filter(event => event.file);
get("agenda-events").append(...meetings.map(event => eventRow(event)));

current.forEach((book, index) => {
  const event = meetings[1 - index];
  const article = textNode("article", "", "current-card");
  const cover = textNode("div", "", "cover-stage " + (index ? "king" : "gogol"));
  const image = document.createElement("img");
  image.src = index ? "king.webp" : "gogol.webp";
  image.alt = "";
  image.width = 105;
  image.height = 158;
  cover.append(image);
  const info = textNode("div", "", "current-info");
  info.append(
    genreBadge(book.genre),
    textNode("h3", book.title),
    textNode("p", book.author + " · " + book.pages + " стр.", "author"),
    textNode("p", book.note, "note"),
    action("Читаем до " + dateLabel(event), "text-btn book-date", () => openEvent(event))
  );
  article.append(cover, info);
  get("current-books").append(article);
});

recommendations.push({
  title: "Детская литература", author: "Подборка из чата", genre: "Детская литература", source: 2012,
  note: "Два списка с книгами для детей. Среди авторов Туве Янссон, Астрид Линдгрен, Джанни Родари и другие.",
  attachments: ["children-1.webp", "children-2.webp"]
});

const series = {
  recommendations: {
    books: [...chatRecommendations, ...recommendations],
    intro: "Здесь собраны советы, любимые книги и читательские находки из чата."
  },
  shelf: {
    books: shelf,
    intro: "Сюда попадают предложения с хэштегом #книжная_полка. Из этих книг клуб выбирает следующую для совместного чтения и обсуждения. Голосование за книгу месяца проходит в чате."
  }
};
let activeTab = "recommendations";
let savedOnly = false;
let visibleLimit = 9;
let saved = new Set();
const storageKey = "skillbox-reading-club-bookmarks-v1";
try {
  saved = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]"));
} catch {}
const normalize = value => String(value).toLocaleLowerCase("ru").replace(/ё/g, "е").trim();
const bookKey = book => normalize(book.author) + "|" + normalize(book.title);
const query = get("query");
const genre = get("genre");
const bookList = get("book-list");
const savedButton = get("saved-only");
const more = get("more");

function openBook(book) {
  const body = [
    textNode("p", [book.author, book.genre, book.pages && book.pages + " стр."].filter(Boolean).join(" · "), "author")
  ];
  if (book.note) body.push(textNode("p", book.note));
  if (book.ballot) body.push(textNode("p", "Участвовала в декабрьском голосовании.", "muted"));
  const actions = textNode("div", "", "dialog-actions");
  (book.attachments || []).forEach((path, index) => actions.append(
    link("Открыть список " + (index + 1), path, "button secondary", true)
  ));
  if (actions.childElementCount) body.push(actions);
  showDialog(book.title, body);
}

function catalogCard(book) {
  const card = textNode("article", "", "catalog-card");
  if (activeTab === "shelf") card.dataset.cover = shelf.indexOf(book) % 6;
  const openButton = action("", "book-link", () => openBook(book));
  openButton.append(
    genreBadge(book.genre),
    textNode("strong", book.title),
    textNode("span", book.author || "Автор уточняется", "author")
  );
  const key = bookKey(book);
  const saveButton = action("", "save", () => {
    if (saved.has(key)) saved.delete(key);
    else saved.add(key);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...saved]));
    } catch {}
    if (savedOnly) {
      renderCatalog();
      savedButton.focus();
    } else updateBookmark();
  });
  const updateBookmark = () => {
    const isSaved = saved.has(key);
    saveButton.setAttribute("aria-pressed", isSaved);
    const label = (isSaved ? "Убрать из закладок: " : "Добавить в закладки: ") + book.title;
    saveButton.setAttribute("aria-label", label);
    saveButton.title = label;
  };
  saveButton.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 4h12v17l-6-4-6 4z"/></svg>';
  updateBookmark();
  card.append(openButton, saveButton);
  return card;
}

function fitShelfTitles() {
  if (activeTab !== "shelf") return;
  const titles = bookList.querySelectorAll("[data-cover] strong");
  const minSize = parseFloat(getComputedStyle(document.documentElement).fontSize) * .875;
  const text = document.createRange();
  for (const title of titles) {
    title.style.fontSize = "";
    title.style.whiteSpace = "nowrap";
    const available = title.clientWidth;
    text.selectNodeContents(title);
    const naturalWidth = text.getBoundingClientRect().width;
    if (available > 0 && naturalWidth > available) {
      const baseSize = parseFloat(getComputedStyle(title).fontSize);
      const fittedSize = Math.floor(baseSize * (available - 1) / naturalWidth * 10) / 10;
      title.style.fontSize = `${Math.max(minSize, fittedSize)}px`;
    }
    title.style.whiteSpace = "";
  }
}

function renderCatalog() {
  const terms = normalize(query.value).split(/\s+/).filter(Boolean);
  const matches = series[activeTab].books.filter(book => {
    const searchable = normalize(book.title + " " + book.author);
    return (!genre.value || genre.value === book.genre) &&
      (!savedOnly || saved.has(bookKey(book))) &&
      terms.every(term => searchable.includes(term));
  });
  const visible = matches.slice(0, visibleLimit);
  bookList.replaceChildren(...visible.map(catalogCard));
  fitShelfTitles();
  get("result-count").textContent = matches.length
    ? "Показано " + visible.length + " из " + matches.length
    : savedOnly && !query.value && !genre.value
      ? "В этом разделе пока нет закладок. Закладки хранятся в текущем браузере."
      : "Книги по этим параметрам не нашлись.";
  more.hidden = visible.length >= matches.length;
}

function selectTab(name) {
  activeTab = name;
  get("catalog").dataset.section = name;
  query.value = "";
  visibleLimit = 9;
  for (const id of Object.keys(series)) {
    const tab = get(id);
    tab.setAttribute("aria-selected", id === name);
    tab.tabIndex = id === name ? 0 : -1;
    get(id + "-count").textContent = series[id].books.length;
  }
  get("catalog").setAttribute("aria-labelledby", name);
  get("library-intro").textContent = series[name].intro;
  const genres = [...new Set(series[name].books.map(book => book.genre))].sort((a, b) => a.localeCompare(b, "ru"));
  genre.replaceChildren(new Option("Все жанры", ""), ...genres.map(value => new Option(value, value)));
  renderCatalog();
}

document.querySelectorAll("[data-show]").forEach(node => {
  node.addEventListener("click", () => {
    if (activeTab !== node.dataset.show) selectTab(node.dataset.show);
  });
});
document.querySelector("[role=tablist]").addEventListener("keydown", event => {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  const next = event.key === "Home" ? "recommendations" : event.key === "End" ? "shelf"
    : activeTab === "shelf" ? "recommendations" : "shelf";
  selectTab(next);
  get(next).focus();
});
function applyHash() {
  const name = location.hash.slice(1);
  if (Object.hasOwn(series, name) && activeTab !== name) selectTab(name);
}
window.addEventListener("hashchange", applyHash);
query.addEventListener("input", () => { visibleLimit = 9; renderCatalog(); });
genre.addEventListener("change", () => { visibleLimit = 9; renderCatalog(); });
savedButton.addEventListener("click", () => {
  savedOnly = !savedOnly;
  savedButton.setAttribute("aria-pressed", savedOnly);
  visibleLimit = 9;
  renderCatalog();
});
more.addEventListener("click", () => {
  const nextIndex = visibleLimit;
  visibleLimit += 9;
  renderCatalog();
  bookList.children[nextIndex]?.querySelector("button")?.focus();
});
new ResizeObserver(fitShelfTitles).observe(bookList);
document.fonts.addEventListener("loadingdone", fitShelfTitles);
selectTab("recommendations");
applyHash();
