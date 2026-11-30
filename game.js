// Protótipo: ainda sem lógica de jogo.
// Próximo passo: carregar manchetes de um ficheiro JSON e pontuar as respostas.

const manchetes = [
  { texto: "Exemplo de manchete (substituir por factos verificados)", verdadeira: true },
];

const elManchete = document.getElementById("manchete");

function mostrarRonda() {
  const r = manchetes[Math.floor(Math.random() * manchetes.length)];
  elManchete.textContent = r.texto;
}

document.getElementById("btn-verdade").addEventListener("click", mostrarRonda);
document.getElementById("btn-mentira").addEventListener("click", mostrarRonda);

mostrarRonda();
