const symbolPicker = document.querySelector("#symbol-picker");
const symbolLesson = document.querySelector("#symbol-lesson");
const cardsById = new Map(mazzo.map(card => [card.id, card]));

for (const categoria of new Set(simboli.map(simbolo => simbolo.categoria))) {
  const options = document.createElement("optgroup");
  options.label = categoria;
  for (const [index, simbolo] of simboli.entries()) {
    if (simbolo.categoria !== categoria) continue;
    const option = document.createElement("option");
    option.value = index;
    option.textContent = simbolo.nome;
    options.append(option);
  }
  symbolPicker.append(options);
}

function showSymbol() {
  const simbolo = simboli[Number(symbolPicker.value)];
  symbolLesson.innerHTML = `
    <h3>${simbolo.nome}</h3>
    <p>${simbolo.chiave}</p>
    <p class="reflection"><strong>Che cosa osservare.</strong> ${simbolo.osserva}</p>
    <div class="symbol-examples">
      ${simbolo.esempi.map(([id, dettaglio, lettura]) => {
        const card = cardsById.get(id);
        return `<article class="symbol-example">
          <button type="button" class="symbol-card" data-card="${id}">
            <img src="assets/${id}.jpg" alt="" width="205" height="361" loading="lazy">
            <span>${card.nome}</span>
          </button>
          <div><h4>${dettaglio}</h4><p>${lettura}</p></div>
        </article>`;
      }).join("")}
    </div>
    <fieldset class="symbol-quiz">
      <legend>Prova a ricordare</legend>
      <p>${simbolo.domanda}</p>
      <div class="symbol-answers">
        ${simbolo.esempi.map(([id]) => `<button type="button" data-answer="${id}" aria-pressed="false">${cardsById.get(id).nome}</button>`).join("")}
      </div>
      <p class="symbol-feedback" role="status"></p>
    </fieldset>`;
}

symbolPicker.addEventListener("change", showSymbol);
symbolLesson.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.card) {
    const cards = simboli[Number(symbolPicker.value)].esempi.map(([id]) => cardsById.get(id));
    openDetail(cards, cards.findIndex(card => card.id === button.dataset.card));
    return;
  }
  if (button.dataset.answer) {
    const simbolo = simboli[Number(symbolPicker.value)];
    const example = simbolo.esempi.find(([id]) => id === button.dataset.answer);
    for (const option of symbolLesson.querySelectorAll("[data-answer]")) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    const feedback = symbolLesson.querySelector(".symbol-feedback");
    feedback.textContent = button.dataset.answer === simbolo.risposta
      ? `Esatto. ${example[2]}`
      : `In questa carta, il dettaglio da ricordare è «${example[1].toLowerCase()}». Confrontalo con la domanda e riprova.`;
  }
});
showSymbol();
