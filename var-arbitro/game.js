// Árbitro de VAR: vê a repetição, decide e fica a saber a regra.
// Depende de cenarios.js (const CENARIOS).

const TAMANHO_JOGO = 5;
const NS = "http://www.w3.org/2000/svg";
const CORES = { ataque: "#ef4444", defesa: "#3b82f6", gr: "#facc15" };
const PAUSA_INICIAL_MS = 500;
const DURACAO_REPETICAO_MS = 1100;

const el = (id) => document.getElementById(id);
const campo = el("campo");
const elTituloCena = el("titulo-cena");
const elPergunta = el("pergunta");
const elOpcoes = el("opcoes");
const elFeedback = el("feedback");
const elExplicacao = el("explicacao");
const btnRepetir = el("btn-repetir");
const btnSeguinte = el("btn-seguinte");
const elPontos = el("pontos");
const elTotal = el("total");
const elErro = el("erro");

let baralho = [];
let indice = 0;
let acertos = 0;
let respondidas = 0;
let respondeu = false;
let terminou = false;
let temporizadores = [];

const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function baralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function limparTemporizadores() {
  temporizadores.forEach(clearTimeout);
  temporizadores = [];
}

function criarElemento(tag, atributos = {}) {
  const elemento = document.createElementNS(NS, tag);
  Object.entries(atributos).forEach(([nome, valor]) => elemento.setAttribute(nome, String(valor)));
  return elemento;
}

// Posiciona um elemento SVG com transform (em unidades do viewBox, por isso px = unidades).
function posicionar(elemento, x, y) {
  elemento.style.transform = `translate(${x}px, ${y}px)`;
}

// Jogador ou bola: guarda a posição inicial e final para a repetição.
function criarAtor(classe, conteudo, inicio, fim) {
  const grupo = criarElemento("g", { class: classe });
  grupo.appendChild(conteudo);
  const destino = fim || inicio;
  grupo.dataset.ix = inicio.x;
  grupo.dataset.iy = inicio.y;
  grupo.dataset.fx = destino.x;
  grupo.dataset.fy = destino.y;
  posicionar(grupo, inicio.x, inicio.y);
  return grupo;
}

function desenharCampo(cena) {
  campo.replaceChildren();

  // Seta para a trajetória da bola.
  const defs = criarElemento("defs");
  const seta = criarElemento("marker", {
    id: "seta",
    markerWidth: 3.5,
    markerHeight: 3.5,
    refX: 3,
    refY: 1.75,
    orient: "auto",
    markerUnits: "userSpaceOnUse",
  });
  seta.appendChild(criarElemento("path", { d: "M0,0 L3.5,1.75 L0,3.5 z", fill: "#facc15" }));
  defs.appendChild(seta);
  campo.appendChild(defs);

  // Linhas do campo (metade direita).
  const linhas = criarElemento("g", { class: "linhas" });
  linhas.appendChild(criarElemento("rect", { x: 50, y: 0, width: 50, height: 70 }));
  linhas.appendChild(criarElemento("rect", { x: 84, y: 16, width: 16, height: 38 }));
  linhas.appendChild(criarElemento("rect", { x: 94, y: 26, width: 6, height: 18 }));
  linhas.appendChild(criarElemento("circle", { cx: 88, cy: 35, r: 0.4, fill: "#ffffff" }));
  linhas.appendChild(criarElemento("rect", { class: "baliza", x: 100, y: 30, width: 2, height: 10 }));
  campo.appendChild(linhas);

  // Linha do penúltimo adversário, quando a jogada é de fora de jogo.
  if (typeof cena.linhaFora === "number") {
    campo.appendChild(
      criarElemento("line", { class: "linha-fora", x1: cena.linhaFora, y1: 0, x2: cena.linhaFora, y2: 70 })
    );
  }

  // Trajetória da bola, se ela se mexer.
  const bola = cena.bola;
  if (bola.fim && (bola.fim.x !== bola.inicio.x || bola.fim.y !== bola.inicio.y)) {
    campo.appendChild(
      criarElemento("line", {
        class: "trajeto",
        x1: bola.inicio.x,
        y1: bola.inicio.y,
        x2: bola.fim.x,
        y2: bola.fim.y,
        "marker-end": "url(#seta)",
      })
    );
  }

  // Jogadores.
  const atores = criarElemento("g");
  cena.jogadores.forEach((jogador) => {
    const circulo = criarElemento("circle", {
      r: 2.2,
      fill: CORES[jogador.equipa],
      stroke: "#0f172a",
      "stroke-width": 0.35,
    });
    atores.appendChild(criarAtor("ator", circulo, jogador.inicio, jogador.fim));
  });

  // Bola por cima dos jogadores.
  const circuloBola = criarElemento("circle", { r: 1.1 });
  atores.appendChild(criarAtor("bola", circuloBola, bola.inicio, bola.fim));
  campo.appendChild(atores);
}

// Leva jogadores e bola das posições iniciais às finais (a repetição).
// Não mexe nos temporizadores: quem decide quando as opções ficam ativas é mostrarRonda().
function reproduzirRepeticao() {
  const grupos = campo.querySelectorAll(".ator, .bola");
  grupos.forEach((grupo) => posicionar(grupo, Number(grupo.dataset.ix), Number(grupo.dataset.iy)));
  temporizadores.push(
    setTimeout(() => {
      grupos.forEach((grupo) => posicionar(grupo, Number(grupo.dataset.fx), Number(grupo.dataset.fy)));
    }, reduzirMovimento ? 0 : PAUSA_INICIAL_MS)
  );
}

function montarOpcoes(cena) {
  elOpcoes.replaceChildren();
  cena.opcoes.forEach((opcao) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = opcao.texto;
    botao.dataset.id = opcao.id;
    botao.disabled = true;
    botao.addEventListener("click", () => responder(opcao.id));
    elOpcoes.appendChild(botao);
  });
}

function ativarOpcoes(ativas) {
  elOpcoes.querySelectorAll("button").forEach((botao) => {
    botao.disabled = !ativas || respondeu;
  });
}

function atualizarPlacar() {
  elPontos.textContent = acertos;
  elTotal.textContent = respondidas;
}

function mostrarRonda() {
  limparTemporizadores();
  const cena = baralho[indice];
  respondeu = false;
  elTituloCena.textContent = `${indice + 1}/${baralho.length} · ${cena.titulo}`;
  elPergunta.textContent = cena.pergunta;
  elFeedback.textContent = "";
  elFeedback.className = "feedback";
  elExplicacao.textContent = "";
  btnSeguinte.hidden = true;

  desenharCampo(cena);
  montarOpcoes(cena);
  reproduzirRepeticao();

  // Só depois da repetição é que se pode decidir.
  temporizadores.push(
    setTimeout(() => ativarOpcoes(true), reduzirMovimento ? 0 : PAUSA_INICIAL_MS + DURACAO_REPETICAO_MS)
  );
  atualizarPlacar();
}

function responder(escolha) {
  if (respondeu || terminou) return;
  respondeu = true;
  const cena = baralho[indice];
  const certa = escolha === cena.correta;
  respondidas++;
  if (certa) acertos++;

  elOpcoes.querySelectorAll("button").forEach((botao) => {
    botao.disabled = true;
    if (botao.dataset.id === cena.correta) botao.classList.add("certa");
    else if (botao.dataset.id === escolha) botao.classList.add("errada");
  });

  const textoCerta = cena.opcoes.find((o) => o.id === cena.correta).texto;
  elFeedback.textContent = certa ? "Decisão certa!" : "Decisão errada.";
  elFeedback.className = certa ? "feedback certa" : "feedback errada";
  elExplicacao.textContent = certa ? cena.explicacao : `Resposta certa: ${textoCerta}. ${cena.explicacao}`;

  btnSeguinte.textContent = indice + 1 >= baralho.length ? "Ver resultado" : "Seguinte";
  btnSeguinte.hidden = false;
  atualizarPlacar();
}

function fimDeJogo() {
  terminou = true;
  limparTemporizadores();
  elTituloCena.textContent = "Fim do jogo";
  campo.replaceChildren();
  elOpcoes.replaceChildren();
  elPergunta.textContent = `Acertaste ${acertos} de ${baralho.length} decisões.`;
  elFeedback.textContent = "";
  elFeedback.className = "feedback";
  elExplicacao.textContent = "";
  btnRepetir.hidden = true;
  btnSeguinte.textContent = "Jogar de novo";
  btnSeguinte.hidden = false;
}

function seguinte() {
  indice++;
  if (indice >= baralho.length) {
    fimDeJogo();
  } else {
    mostrarRonda();
  }
}

function reiniciar() {
  limparTemporizadores();
  terminou = false;
  baralho = baralhar(CENARIOS).slice(0, Math.min(TAMANHO_JOGO, CENARIOS.length));
  indice = 0;
  acertos = 0;
  respondidas = 0;
  btnRepetir.hidden = false;
  mostrarRonda();
}

btnRepetir.addEventListener("click", () => {
  if (!terminou) reproduzirRepeticao();
});

btnSeguinte.addEventListener("click", () => {
  if (terminou) {
    reiniciar();
  } else {
    seguinte();
  }
});

function iniciar() {
  if (!Array.isArray(CENARIOS) || CENARIOS.length === 0) {
    elErro.hidden = false;
    elErro.textContent = "Não encontrei as jogadas (cenarios.js).";
    btnRepetir.hidden = true;
    return;
  }
  reiniciar();
}

iniciar();
