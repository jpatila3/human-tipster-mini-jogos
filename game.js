// Verdade ou Mentira: polígrafo de fact-check.
// Carrega as manchetes de manchetes.json (precisa de servidor local, não funciona com file://).

const el = (id) => document.getElementById(id);

const agulha = el("agulha");
const elManchete = el("manchete");
const elEstado = el("estado");
const elResultado = el("resultado");
const elFonte = el("fonte");
const elErro = el("erro");
const btnVerdade = el("btn-verdade");
const btnMentira = el("btn-mentira");
const btnSeguinte = el("btn-seguinte");
const elRonda = el("ronda");
const elEfeito = el("efeito");
const elLeitura = el("leitura");
const TAMANHO_JOGO = 10; // melhor de 10

let manchetes = [];
let baralho = [];
let indice = 0;
let respondidas = 0;
let acertos = 0;
let podeResponder = false;
let terminou = false;
let temporizadores = [];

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

// Agulha: 0 = centro, negativo = lado "Mentira", positivo = lado "Verdade".
function rodarAgulha(graus) {
  agulha.style.transform = `rotate(${graus}deg)`;
}

function setBotoes(ativos) {
  btnVerdade.disabled = !ativos;
  btnMentira.disabled = !ativos;
}

// Limpa o efeito da ronda anterior (golo ou cartão vermelho).
function limparEfeitos() {
  elEfeito.className = "efeito";
  elEfeito.textContent = "";
  elRonda.classList.remove("vitoria", "derrota");
  void elEfeito.offsetWidth; // força o reinício das animações
}

// Golo com partículas para um acerto; cartão vermelho a abanar para um erro.
function mostrarEfeito(acertou) {
  limparEfeitos();
  elRonda.classList.add(acertou ? "vitoria" : "derrota");
  if (acertou) {
    elEfeito.className = "efeito golo";
    elEfeito.textContent = "⚽ Golo!";
    const cores = ["#facc15", "#22c55e", "#ffffff"];
    for (let i = 0; i < 14; i++) {
      const angulo = (i / 14) * Math.PI * 2;
      const p = document.createElement("span");
      p.className = "particula";
      p.style.setProperty("--dx", `${Math.cos(angulo) * 130}px`);
      p.style.setProperty("--dy", `${Math.sin(angulo) * 130}px`);
      p.style.background = cores[i % cores.length];
      elEfeito.appendChild(p);
    }
  } else {
    elEfeito.className = "efeito cartao";
    const caixa = document.createElement("span");
    caixa.className = "cartao-caixa";
    caixa.textContent = "🟥 Cartão vermelho";
    elEfeito.appendChild(caixa);
  }
}

function atualizarPlacar() {
  el("pontos").textContent = acertos;
  el("total").textContent = respondidas;
}

function analisar() {
  podeResponder = false;
  elEstado.textContent = "A analisar…";
  const oscilar = setInterval(() => {
    rodarAgulha(Math.round(Math.random() * 140 - 70));
    elLeitura.textContent = `Sinceridade: ${Math.floor(Math.random() * 100)}%`;
  }, 150);
  const fim = setTimeout(() => {
    clearInterval(oscilar);
    rodarAgulha(0);
    elEstado.textContent = "Responde com sinceridade.";
    setBotoes(true);
    podeResponder = true;
  }, 1600);
  temporizadores.push(oscilar, fim);
}

function mostrarRonda() {
  const r = baralho[indice];
  elManchete.textContent = r.texto;
  elResultado.textContent = "";
  elFonte.textContent = "";
  btnSeguinte.hidden = true;
  btnSeguinte.textContent = "Seguinte";
  limparEfeitos();
  setBotoes(false);
  elLeitura.textContent = "Sinceridade: --";
  rodarAgulha(0);
  analisar();
}

function responder(respostaVerdade) {
  if (!podeResponder) return;
  podeResponder = false;
  setBotoes(false);

  const r = baralho[indice];
  const acertou = respostaVerdade === r.verdadeira;
  if (acertou) acertos++;
  respondidas++;
  atualizarPlacar();
  mostrarEfeito(acertou);

  // A agulha vai para o lado da verdade da manchete.
  rodarAgulha(r.verdadeira ? 70 : -70);
  // Leitura final: resposta certa dá sinceridade alta, errada dá baixa.
  const leitura = acertou
    ? 70 + Math.floor(Math.random() * 30)
    : 5 + Math.floor(Math.random() * 35);
  elLeitura.textContent = `Sinceridade: ${leitura}%`;
  elEstado.textContent = acertou
    ? "Acertaste! O polígrafo confirma."
    : "Errado! O polígrafo não mente.";
  elResultado.textContent = r.verdadeira ? "A manchete é verdadeira." : "A manchete é falsa.";
  elFonte.textContent = `${r.explicacao} (Fonte: ${r.fonte})`;

  const ultima = indice + 1 >= baralho.length;
  btnSeguinte.textContent = ultima ? "Ver resultado" : "Seguinte";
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

function fimDeJogo() {
  terminou = true;
  limparTemporizadores();
  elManchete.textContent = `Fim! Acertaste ${acertos} de ${baralho.length}.`;
  elEstado.textContent = "Sessão terminada.";
  elResultado.textContent = "";
  elFonte.textContent = "";
  btnVerdade.hidden = true;
  btnMentira.hidden = true;
  btnSeguinte.textContent = "Jogar de novo";
  btnSeguinte.hidden = false;
}

function reiniciar() {
  limparTemporizadores();
  terminou = false;
  baralho = baralhar(manchetes).slice(0, TAMANHO_JOGO);
  indice = 0;
  acertos = 0;
  respondidas = 0;
  btnVerdade.hidden = false;
  btnMentira.hidden = false;
  atualizarPlacar();
  mostrarRonda();
}

btnVerdade.addEventListener("click", () => responder(true));
btnMentira.addEventListener("click", () => responder(false));
btnSeguinte.addEventListener("click", () => {
  if (terminou) {
    reiniciar();
  } else {
    seguinte();
  }
});

// Marcações tipo velocímetro: de -90° (mentira) a 90° (verdade), graduadas de 15 em 15 graus.
function criarEscala() {
  const grupo = el("escala");
  const ns = "http://www.w3.org/2000/svg";
  for (let g = -90; g <= 90; g += 15) {
    const rad = (g * Math.PI) / 180;
    const maior = g % 45 === 0;
    const rInterno = maior ? 62 : 72;
    const linha = document.createElementNS(ns, "line");
    linha.setAttribute("x1", (100 + 80 * Math.sin(rad)).toFixed(2));
    linha.setAttribute("y1", (100 - 80 * Math.cos(rad)).toFixed(2));
    linha.setAttribute("x2", (100 + rInterno * Math.sin(rad)).toFixed(2));
    linha.setAttribute("y2", (100 - rInterno * Math.cos(rad)).toFixed(2));
    linha.setAttribute("class", maior ? "tick maior" : "tick");
    grupo.appendChild(linha);

    const numeros = { "-45": "25", "0": "50", "45": "75" };
    if (numeros[g] !== undefined) {
      const texto = document.createElementNS(ns, "text");
      texto.setAttribute("x", (100 + 54 * Math.sin(rad)).toFixed(2));
      texto.setAttribute("y", (100 - 54 * Math.cos(rad) + 3).toFixed(2));
      texto.setAttribute("text-anchor", "middle");
      texto.setAttribute("class", "numero");
      texto.textContent = numeros[g];
      grupo.appendChild(texto);
    }
  }
}

async function carregarManchetes() {
  try {
    const resposta = await fetch("manchetes.json", { cache: "no-store" });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    const dados = await resposta.json();
    if (!Array.isArray(dados) || dados.length === 0) {
      throw new Error("ficheiro sem manchetes");
    }
    manchetes = dados;
    reiniciar();
  } catch (erro) {
    elErro.hidden = false;
    elErro.textContent =
      `Não consegui carregar as manchetes (${erro.message}). ` +
      "Estás a correr o projeto num servidor local (ver README)?";
    elManchete.textContent = "";
    elEstado.textContent = "";
    setBotoes(false);
  }
}

criarEscala();
carregarManchetes();
