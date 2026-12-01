const points = [
  { street: "ул. Северного света", number: "д. 14, корп. 2", brand: "ozon", rating: null },
  { street: "переулок Лунных фонарей", number: "д. 8, стр. 1", brand: "ozon", rating: null, blocked: true },
  { street: "пр-т Тихого ветра", number: "д. 22, лит. А", brand: "vv", rating: 5 },
  { street: "переулок Лунных фонарей", number: "д. 12, стр. 3", brand: "ozon", rating: null, blocked: true },
  { street: "ул. Северного света", number: "д. 19, корп. 1", brand: "ozon", rating: null },
  { street: "пр-т Тихого ветра", number: "д. 36, лит. Б", brand: "vv", rating: 5 }
];

const byId = (id) => document.getElementById(id);
const view = byId("points");
const settings = byId("settings");
const title = byId("title");
const back = byId("back");
const openPoints = byId("open-points");
const addresses = byId("addresses");
const addressScroll = byId("address-scroll");
const clear = byId("clear");
const confirmation = byId("confirmation");
const query = byId("query");
const toast = byId("toast");
const tabs = Array.from(document.querySelectorAll("[data-filter]"));
let activeFilter = "all";
let toastTimeout;

function icon(file, className = "") {
  const image = document.createElement("img");
  image.src = "./assets/" + file;
  image.alt = "";
  image.className = className;
  return image;
}

function makeCard(point) {
  const card = document.createElement("li");
  card.className = "address surface";
  const row = document.createElement("div");
  row.className = "address-row";
  const copy = document.createElement("div");
  const street = document.createElement("span");
  street.className = "street";
  street.textContent = point.street;
  const number = document.createElement("span");
  number.className = "number";
  number.textContent = point.number;
  copy.append(street, number);
  const more = document.createElement("span");
  more.className = "more";
  more.setAttribute("aria-hidden", "true");
  more.append(icon("mdidotshorizontal.svg"));
  row.append(icon(point.brand === "ozon" ? "1.png" : "vds61rdxomhwwdyzk82786dly0do1cv61.png", "store"), copy, more);
  const badge = document.createElement("span");
  if (point.blocked) {
    badge.className = "badge blocked";
    badge.textContent = "В черном списке";
  } else if (point.rating) {
    badge.className = "badge rated";
    badge.append(icon("group1360.svg"), String(point.rating));
  } else {
    badge.className = "badge pending";
    badge.textContent = "Оценить";
  }
  card.append(row, badge);
  return card;
}

function renderPoints() {
  const blockedCount = points.filter((point) => point.blocked).length;
  const count = byId("count");
  count.textContent = String(blockedCount);
  count.hidden = blockedCount === 0;
  for (const tab of tabs) {
    tab.setAttribute("aria-pressed", String(tab.dataset.filter === activeFilter));
  }
  const term = query.value.trim().toLocaleLowerCase("ru");
  const filtered = points.filter((point) => {
    const matchesTab = activeFilter === "all" ||
      (activeFilter === "blocked" && point.blocked) ||
      (activeFilter === "pending" && !point.blocked && point.rating === null);
    return matchesTab && (point.street + " " + point.number).toLocaleLowerCase("ru").includes(term);
  });
  addresses.replaceChildren(...filtered.map(makeCard));
  addressScroll.scrollTop = 0;
  const empty = byId("empty");
  empty.hidden = filtered.length !== 0;
  empty.textContent = activeFilter === "blocked" && blockedCount === 0
    ? "Черный список пуст"
    : "Адреса не найдены";
  byId("clear-bar").hidden = activeFilter !== "blocked" || blockedCount === 0;
}

function hideToast() {
  window.clearTimeout(toastTimeout);
  toast.classList.remove("is-leaving");
  toast.replaceChildren();
}

toast.addEventListener("animationend", (event) => {
  if (event.animationName === "toast-exit") hideToast();
});

function showToast() {
  hideToast();
  const badge = document.createElement("span");
  badge.className = "info";
  badge.append(icon("mdiinformationsymbol.svg"));
  toast.append(badge, "Черный список очищен");
  toastTimeout = window.setTimeout(() => toast.classList.add("is-leaving"), 2000);
}

function showPoints() {
  settings.hidden = true;
  view.hidden = false;
  byId("help").hidden = false;
  back.disabled = false;
  title.textContent = "Мои точки";
  activeFilter = "all";
  query.value = "";
  renderPoints();
  title.focus();
  window.scrollTo(0, 0);
}

openPoints.addEventListener("click", showPoints);
back.addEventListener("click", () => {
  view.hidden = true;
  settings.hidden = false;
  byId("help").hidden = true;
  back.disabled = true;
  title.textContent = "Настройки";
  hideToast();
  openPoints.focus();
  window.scrollTo(0, 0);
});
for (const tab of tabs) {
  tab.addEventListener("click", () => {
    activeFilter = tab.dataset.filter;
    hideToast();
    renderPoints();
  });
}
query.addEventListener("input", renderPoints);
clear.addEventListener("click", () => confirmation.showModal());
byId("close").addEventListener("click", () => confirmation.close());
byId("cancel").addEventListener("click", () => confirmation.close());
byId("confirm").addEventListener("click", () => {
  for (const point of points) point.blocked = false;
  activeFilter = "all";
  query.value = "";
  confirmation.close();
  renderPoints();
  tabs[0].focus();
  window.scrollTo(0, 0);
  showToast();
});
