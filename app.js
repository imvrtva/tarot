const gallery = document.querySelector("#cards");
const filters = document.querySelector("#filters");
const query = document.querySelector("#query");
const count = document.querySelector("#count");
const dialog = document.querySelector("#detail");
const content = document.querySelector("#detail-content");
const groups = ["Tutte", ...new Set(mazzo.map(carta => carta.gruppo))];
let group = groups[0];
let visibleCards = mazzo;
let detailCards = mazzo;
let selected = 0;

const normalize = text => text.toLowerCase().normalize("NFD")
  .replace(/\p{Diacritic}/gu, "").replace(/['’]/g, "");

for (const name of groups) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = name;
  button.setAttribute("aria-pressed", String(name === group));
  button.addEventListener("click", () => {
    group = name;
    for (const filter of filters.children) {
      filter.setAttribute("aria-pressed", String(filter === button));
    }
    renderGallery();
  });
  filters.append(button);
}

function renderGallery() {
  const terms = normalize(query.value.trim()).split(/\s+/);
  visibleCards = mazzo.filter(card => (group === "Tutte" || card.gruppo === group)
    && terms.every(term => normalize(card.nome).includes(term)));
  gallery.innerHTML = visibleCards.map((card, index) => {
    const [number, title] = card.nome.split(" · ");
    return `<button class="card" type="button" data-index="${index}">
      <img src="assets/${card.id}.jpg" alt="" width="205" height="361" loading="lazy">
      <small>${title ? `Arcani maggiori · ${number}` : card.gruppo}</small>
      <strong>${title || number}</strong>
    </button>`;
  }).join("");
  count.textContent = visibleCards.length === 0 ? "Nessuna carta trovata"
    : `${visibleCards.length} ${visibleCards.length === 1 ? "carta" : "carte"}`;
}

function renderAreas(readings) {
  return ["Amore", "Finanze", "Carriera"].map((label, index) => `<section class="meaning">
    <h3>${label}</h3>
    <p>${readings.contesto[index]}</p>
    <dl class="orientations">
      <div><dt>Al dritto</dt><dd>${readings.dritto[index]}</dd></div>
      <div><dt>Al rovescio</dt><dd>${readings.rovescio[index]}</dd></div>
    </dl>
  </section>`).join("");
}

function renderDetail() {
  const card = detailCards[selected];
  const readings = ambiti[card.id];
  content.innerHTML = `<article class="detail">
    <img src="assets/${card.id}.jpg" alt="Illustrazione della carta ${card.nome}" width="205" height="361">
    <div>
      <p class="eyebrow">${card.gruppo}</p>
      <h2 id="card-title">${card.nome}</h2>
      <h3>La scena e i simboli</h3>
      <p>${card.simboli}</p>
      <p>${card.lettura}</p>
      <h3>Significato generale</h3>
      <dl class="orientations">
        <div><dt>Al dritto</dt><dd>${card.dritto}</dd></div>
        <div><dt>Al rovescio</dt><dd>${card.rovescio}</dd></div>
      </dl>
      ${renderAreas(readings)}
      <h3>Una domanda per te</h3><p class="reflection">${card.domanda}</p>
    </div>
  </article>`;
  document.querySelector(".detail-nav").hidden = detailCards.length < 2;
  dialog.scrollTop = 0;
}

function openDetail(cards, index) {
  detailCards = cards;
  selected = index;
  renderDetail();
  dialog.showModal();
  dialog.querySelector(".close").focus();
}

function step(direction) {
  selected = (selected + direction + detailCards.length) % detailCards.length;
  renderDetail();
}

query.addEventListener("input", renderGallery);
gallery.addEventListener("click", event => {
  const button = event.target.closest("[data-index]");
  if (button) openDetail(visibleCards, Number(button.dataset.index));
});
document.querySelector("#draw").addEventListener("click", () => {
  openDetail(mazzo, Math.floor(Math.random() * mazzo.length));
});
document.querySelector("#prev").addEventListener("click", () => step(-1));
document.querySelector("#next").addEventListener("click", () => step(1));
dialog.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") step(-1);
  if (event.key === "ArrowRight") step(1);
});

renderGallery();
