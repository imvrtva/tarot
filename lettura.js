const form = document.querySelector("#add-card");
const picker = document.querySelector("#pick-card");
const orientation = document.querySelector("#pick-orientation");
const list = document.querySelector("#reading-cards");
const status = document.querySelector("#reading-status");
const spread = document.querySelector("#spread");
const cardsById = new Map(mazzo.map(card => [card.id, card]));
const labels = ["Amore", "Finanze", "Carriera"];
const reading = [];

for (const group of new Set(mazzo.map(card => card.gruppo))) {
  const section = document.createElement("optgroup");
  section.label = group;
  for (const card of mazzo.filter(card => card.gruppo === group)) {
    section.append(new Option(card.nome, card.id));
  }
  picker.append(section);
}

function orientationLabel(side) {
  return side === "rovescio" ? "Al rovescio" : "Al dritto";
}

function renderMeanings(card, side, includeContext = false) {
  const areas = ambiti[card.id];
  return `<p>${card[side]}</p>
    <dl class="orientations">
      ${labels.map((label, index) => `<div><dt>${label}</dt><dd>
        ${includeContext ? `<p>${areas.contesto[index]}</p>` : ""}
        <p>${areas[side][index]}</p>
      </dd></div>`).join("")}
    </dl>`;
}

function renderReading() {
  renderSpread(reading.map(({ id, side }) => ({ card: cardsById.get(id), side })), spread);
  list.innerHTML = reading.map(({ id, side }, index) => {
    const card = cardsById.get(id);
    const opposite = side === "dritto" ? "rovescio" : "dritto";
    return `<li class="reading-card" data-index="${index}">
      <header>
        <img src="assets/${id}.jpg" alt="" width="205" height="361" class="${side === "rovescio" ? "reversed" : ""}">
        <div>
          <p class="eyebrow">Carta ${index + 1} · ${orientationLabel(side)}</p>
          <h2 tabindex="-1">${card.nome}</h2>
        </div>
      </header>
      <h3>Significato nella stesa</h3>
      ${renderMeanings(card, side, true)}
      <details><summary>Scena e simboli</summary><p>${card.simboli}</p><p>${card.lettura}</p></details>
      <details><summary>${orientationLabel(opposite)}</summary>${renderMeanings(card, opposite)}</details>
      <p class="reflection">${card.domanda}</p>
      <div class="reading-actions">
        <button type="button" data-action="flip">Gira</button>
        <button type="button" data-action="up" ${index === 0 ? "disabled" : ""}>Sposta prima</button>
        <button type="button" data-action="down" ${index === reading.length - 1 ? "disabled" : ""}>Sposta dopo</button>
        <button type="button" data-action="remove">Rimuovi</button>
      </div>
    </li>`;
  }).join("");
  for (const option of picker.options) {
    option.disabled = reading.some(card => card.id === option.value);
  }
  status.textContent = reading.length
    ? `${reading.length} ${reading.length === 1 ? "carta nella lettura" : "carte nella lettura"}`
    : "La lettura è vuota. Aggiungi la prima carta estratta.";
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!cardsById.has(picker.value) || reading.some(card => card.id === picker.value)) return;
  reading.push({ id: picker.value, side: orientation.value });
  picker.value = "";
  renderReading();
  picker.focus();
});

list.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const index = Number(button.closest("[data-index]").dataset.index);
  let nextIndex = index;
  switch (button.dataset.action) {
    case "remove":
      reading.splice(index, 1);
      nextIndex = Math.min(index, reading.length - 1);
      break;
    case "flip":
      reading[index].side = reading[index].side === "dritto" ? "rovescio" : "dritto";
      break;
    case "up":
    case "down":
      nextIndex = index + (button.dataset.action === "up" ? -1 : 1);
      [reading[index], reading[nextIndex]] = [reading[nextIndex], reading[index]];
      break;
  }
  renderReading();
  (list.children[nextIndex]?.querySelector("h2") ?? picker).focus();
});

renderReading();
