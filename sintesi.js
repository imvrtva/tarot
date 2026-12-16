const themes = {
  "Arcani maggiori": ["la svolta o il tema di fondo", "le scelte che danno una direzione alla situazione"],
  Bastoni: ["lo slancio e il desiderio di agire", "le iniziative e il modo di portarle avanti"],
  Coppe: ["i sentimenti e la qualità dei legami", "i bisogni emotivi e il modo di esprimerli"],
  Spade: ["i pensieri, le parole e le decisioni", "ciò che va chiarito o detto apertamente"],
  Denari: ["le risorse e le condizioni concrete", "il tempo, gli impegni e i mezzi disponibili"],
};

const orientationTransitions = {
  "dritto/dritto": "Considera come il secondo tema può sviluppare o mettere alla prova il primo.",
  "dritto/rovescio": "La seconda carta invita a riconoscere dove il movimento iniziale incontra una resistenza, un eccesso o un bisogno di rivedere il ritmo.",
  "rovescio/dritto": "Leggi il secondo tema come una possibile risposta alla difficoltà o al ripensamento mostrato dalla prima carta.",
  "rovescio/rovescio": "Confronta le due letture per capire se la stessa resistenza si ripete o se emergono due difficoltà da affrontare separatamente.",
};

function interpretSpread(entries) {
  const opening = entries[0];
  const ending = entries.at(-1);
  const links = entries.slice(1).map((current, index) => {
    const previous = entries[index];
    const before = themes[previous.card.gruppo];
    const after = themes[current.card.gruppo];
    return {
      title: `${previous.card.nome} (${orientationLabel(previous.side).toLowerCase()}) → ${current.card.nome} (${orientationLabel(current.side).toLowerCase()})`,
      connection: previous.card.gruppo === current.card.gruppo
        ? `Il filo rimane ${before[0]}, ma cambia il modo in cui si manifesta.`
        : `L’attenzione passa da ${before[0]} a ${after[0]}. Chiediti come il primo tema influenza ${after[1]}.`,
      transition: orientationTransitions[`${previous.side}/${current.side}`],
      meaning: current.card[current.side],
    };
  });

  return { opening, ending, links };
}

function renderSpread(entries, container) {
  container.hidden = entries.length === 0;
  if (!entries.length) {
    container.replaceChildren();
    return;
  }
  const { opening, ending, links } = interpretSpread(entries);
  const { card, side } = opening;
  container.innerHTML = `
    <h2 id="spread-title">Interpretazione complessiva</h2>
    <p class="spread-note">La prima carta apre la lettura, le successive mostrano come cambia il tema e l’ultima offre uno spunto da portare con te.</p>
    <h3>${links.length ? "Da dove parti" : "Il tema della lettura"}</h3>
    <p><strong>${card.nome} · ${orientationLabel(side)}</strong></p>
    <p>${card[side]}</p>
    ${links.length ? `
      <h3>Come si sviluppa</h3>
      <ol class="spread-links">${links.map(link => `
        <li><h4>${link.title}</h4>
        <p>${link.connection} ${link.transition}</p>
        <p>${link.meaning}</p></li>`).join("")}</ol>
    ` : ""}
    <h3>${links.length ? "Dove ti lascia la stesa" : "Una domanda per te"}</h3>
    <p class="reflection">${ending.card.domanda}</p>`;
}
