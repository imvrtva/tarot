const families = [
  ["Coppe", "Coppe", "🏆", "Emozioni, affetti e immaginazione. Guarda se la coppa è offerta, ricevuta, trabocca o si rovescia: il gesto orienta la lettura del sentimento."],
  ["Denari", "Pentacoli", "☆", "Risorse, lavoro concreto e sicurezza. Segui il pentacolo: chi lo tiene, chi lo condivide e come cambia il suo valore nella scena?"],
  ["Bastoni", "Bastoni", "╱", "Iniziativa, desiderio e azione. Osserva se il bastone germoglia, sostiene, si scontra o diventa parte di un peso da portare."],
  ["Spade", "Spade", "⚔", "Pensiero, decisioni e conflitto. Nota se la lama è alzata per chiarire, incrociata per difendere o già conficcata: la postura cambia il significato."],
  ["Arcani maggiori", "Arcani maggiori", "✦", "Passaggi e temi del percorso. Cerca la tensione al centro della scena: il Matto si avvicina al precipizio, la Temperanza mescola e la Torre perde la corona."],
];
const study = Object.fromEntries([...document.querySelectorAll("[id]")].map(node => [node.id, node]));
const storageKey = "erbario-ripasso-memorizzate-v1";
const knownCardIds = new Set(mazzo.map(card => card.id));
const remembered = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (Array.isArray(saved)) saved.filter(id => knownCardIds.has(id)).forEach(id => remembered.add(id));
} catch {
  // The study session still works if browser storage is unavailable.
}
let family = 0;
let position = 0;
let queue = [];

for (const [index, [, name, symbol]] of families.entries()) {
  const button = document.createElement("button");
  button.type = "button";
  button.innerHTML = `<span class="family-sign" aria-hidden="true">${symbol}</span><span>${name}</span>`;
  button.addEventListener("click", () => {
    family = index;
    position = 0;
    renderStudy();
  });
  study.families.append(button);
}

function showAnswer(revealed) {
  study["flash-answer"].hidden = !revealed;
  study.reveal.setAttribute("aria-expanded", String(revealed));
  study.reveal.textContent = revealed ? "Nascondi il significato" : "Mostra il significato";
}

function renderStudy(keepAnswer = false) {
  const [group, label, , note] = families[family];
  const cards = mazzo.filter(card => card.gruppo === group);
  const completed = cards.filter(card => remembered.has(card.id)).length;
  queue = study.pending.checked ? cards.filter(card => !remembered.has(card.id)) : cards;
  position = Math.min(position, Math.max(0, queue.length - 1));
  const card = queue[position];

  [...study.families.children].forEach((button, index) => {
    button.setAttribute("aria-pressed", String(family === index));
  });
  study["family-title"].textContent = label;
  study["family-note"].textContent = note;
  study["study-progress"].textContent = `${completed} di ${cards.length} memorizzate`;
  study.flashcard.hidden = !card;
  study["flash-empty"].hidden = Boolean(card);
  study["study-nav"].hidden = !card;
  if (!card) return;

  study["flash-title"].textContent = card.nome;
  study["flash-image"].src = `assets/${card.id}.jpg`;
  study["flash-image"].alt = `Illustrazione della carta ${card.nome}`;
  study["flash-symbol"].textContent = card.simboli;
  study["flash-upright"].textContent = card.dritto;
  study["flash-reversed"].textContent = card.rovescio;
  study["flash-position"].textContent = `Carta ${position + 1} di ${queue.length}`;
  study["flash-prev"].disabled = position === 0;
  study["flash-next"].disabled = position + 1 === queue.length;
  const known = remembered.has(card.id);
  study.remembered.textContent = known ? "Rimetti tra le carte da ripassare" : "Segna come memorizzata";
  study.remembered.setAttribute("aria-pressed", String(known));
  showAnswer(keepAnswer);
}

function stepFlash(distance) {
  position += distance;
  renderStudy();
  study["flash-title"].focus({ preventScroll: true });
}

study.reveal.addEventListener("click", () => showAnswer(study["flash-answer"].hidden));
study["flash-prev"].addEventListener("click", () => stepFlash(-1));
study["flash-next"].addEventListener("click", () => stepFlash(1));
study.pending.addEventListener("change", () => {
  position = 0;
  renderStudy();
});
study["show-all"].addEventListener("click", () => {
  study.pending.checked = false;
  position = 0;
  renderStudy();
  study["flash-title"].focus({ preventScroll: true });
});
study.remembered.addEventListener("click", () => {
  const id = queue[position].id;
  if (!remembered.delete(id)) remembered.add(id);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...remembered]));
  } catch {
    // Continue using the in-memory progress for this session.
  }
  renderStudy(!study.pending.checked);
  if (study.pending.checked) {
    (queue.length ? study["flash-title"] : study["show-all"]).focus({ preventScroll: true });
  }
});
renderStudy();
