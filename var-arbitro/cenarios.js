// Jogadas para o "Árbitro de VAR". Coordenadas: campo de 100 x 70, ataque para a direita (baliza em x = 100, y = 35).
// Cada jogada tem:
//   inicio/fim    posições dos jogadores e da bola (fim é opcional; sem fim, não se mexe)
//   linhaFora     x da linha do penúltimo adversário (só nas jogadas de fora de jogo)
// Regras simplificadas, baseadas nas Leis do Jogo da IFAB. Só para brincar.

const CENARIOS = [
  {
    id: "falta-area",
    titulo: "Falta na área",
    pergunta: "O defensor agarra o atacante por trás, quando este disputa a bola dentro da área. O que decides?",
    opcoes: [
      { id: "penalti", texto: "Penálti" },
      { id: "sem-penalti", texto: "Sem penálti" },
    ],
    correta: "penalti",
    explicacao: "Falta cometida dentro da área: o defensor atinge o atacante quando este disputa a bola. É penálti.",
    jogadores: [
      { id: "a1", equipa: "ataque", inicio: { x: 88, y: 40 }, fim: { x: 92, y: 42 } },
      { id: "d1", equipa: "defesa", inicio: { x: 85, y: 39 }, fim: { x: 90, y: 40 } },
      { id: "gr", equipa: "gr", inicio: { x: 99, y: 35 } },
    ],
    bola: { inicio: { x: 90, y: 40 }, fim: { x: 94, y: 41 } },
  },
  {
    id: "simulacao",
    titulo: "Simulação",
    pergunta: "O atacante cai na área, mas nenhum defensor lhe toca. O que decides?",
    opcoes: [
      { id: "penalti", texto: "Penálti" },
      { id: "sem-penalti", texto: "Sem penálti" },
      { id: "sem-penalti-amarelo", texto: "Sem penálti e amarelo ao atacante" },
    ],
    correta: "sem-penalti-amarelo",
    explicacao: "Não há contacto: o atacante simula a falta para enganar o árbitro. Sem penálti, e cartão amarelo por simulação.",
    jogadores: [
      { id: "a1", equipa: "ataque", inicio: { x: 88, y: 36 }, fim: { x: 90, y: 38 } },
      { id: "d1", equipa: "defesa", inicio: { x: 80, y: 30 }, fim: { x: 83, y: 31 } },
      { id: "gr", equipa: "gr", inicio: { x: 99, y: 35 } },
    ],
    bola: { inicio: { x: 92, y: 40 } },
  },
  {
    id: "onside",
    titulo: "Passe para a frente",
    pergunta: "No momento do passe, o atacante está ao nível do penúltimo defensor. Fora de jogo ou não?",
    opcoes: [
      { id: "fora", texto: "Fora de jogo" },
      { id: "continua", texto: "Jogo continua" },
    ],
    correta: "continua",
    explicacao: "O atacante está atrás do defensor mais adiantado (sem contar o guarda-redes), por isso não está em fora de jogo.",
    linhaFora: 88,
    jogadores: [
      { id: "a1", equipa: "ataque", inicio: { x: 79, y: 33 }, fim: { x: 80, y: 33 } },
      { id: "d1", equipa: "defesa", inicio: { x: 88, y: 30 } },
      { id: "d2", equipa: "defesa", inicio: { x: 80, y: 40 } },
      { id: "gr", equipa: "gr", inicio: { x: 99, y: 35 } },
    ],
    bola: { inicio: { x: 62, y: 35 }, fim: { x: 79, y: 34 } },
  },
  {
    id: "offside-claro",
    titulo: "Fora de jogo",
    pergunta: "No momento do passe, o atacante está à frente do penúltimo defensor e entra em jogo. O que decides?",
    opcoes: [
      { id: "fora", texto: "Fora de jogo" },
      { id: "continua", texto: "Jogo continua" },
    ],
    correta: "fora",
    explicacao: "O atacante está à frente do defensor mais adiantado (sem contar o guarda-redes) no momento do passe. É fora de jogo.",
    linhaFora: 90,
    jogadores: [
      { id: "a1", equipa: "ataque", inicio: { x: 92, y: 34 } },
      { id: "d1", equipa: "defesa", inicio: { x: 90, y: 30 } },
      { id: "d2", equipa: "defesa", inicio: { x: 82, y: 40 } },
      { id: "gr", equipa: "gr", inicio: { x: 99, y: 35 } },
    ],
    bola: { inicio: { x: 68, y: 36 }, fim: { x: 92, y: 34 } },
  },
  {
    id: "vermelho-area",
    titulo: "Ocasião clara de golo",
    pergunta: "O defensor puxa o atacante pela camisola dentro da área, quando este ia isolado para a baliza. O que decides?",
    opcoes: [
      { id: "penalti-vermelho", texto: "Penálti e cartão vermelho" },
      { id: "penalti", texto: "Só penálti" },
      { id: "amarelo", texto: "Só cartão amarelo" },
      { id: "sem-penalti", texto: "Sem penálti" },
    ],
    correta: "penalti-vermelho",
    explicacao: "Falta dentro da área que impede uma ocasião clara de golo. É penálti e expulsão do defensor.",
    jogadores: [
      { id: "a1", equipa: "ataque", inicio: { x: 92, y: 36 }, fim: { x: 96, y: 36 } },
      { id: "d1", equipa: "defesa", inicio: { x: 89, y: 38 }, fim: { x: 92, y: 37 } },
      { id: "gr", equipa: "gr", inicio: { x: 99, y: 35 } },
    ],
    bola: { inicio: { x: 93, y: 37 }, fim: { x: 97, y: 36 } },
  },
  {
    id: "mao-penalti",
    titulo: "Mão na área",
    pergunta: "Um cruzamento chega à área e a bola bate no braço do defensor, que o tinha afastado do corpo. O que decides?",
    opcoes: [
      { id: "penalti", texto: "Penálti" },
      { id: "sem-penalti", texto: "Sem penálti" },
    ],
    correta: "penalti",
    explicacao: "O braço está afastado do corpo, o que aumenta o volume do defensor. A bola toca-lhe no braço dentro da área: é penálti.",
    jogadores: [
      { id: "a1", equipa: "ataque", inicio: { x: 80, y: 28 }, fim: { x: 86, y: 30 } },
      { id: "d1", equipa: "defesa", inicio: { x: 88, y: 38 } },
      { id: "gr", equipa: "gr", inicio: { x: 99, y: 35 } },
    ],
    bola: { inicio: { x: 76, y: 34 }, fim: { x: 88, y: 37 } },
  },
  {
    id: "mao-sem-penalti",
    titulo: "Bola no braço",
    pergunta: "O defensor tem o braço junto ao corpo e a bola bate-lhe de perto, depois de um cabeceamento. O que decides?",
    opcoes: [
      { id: "penalti", texto: "Penálti" },
      { id: "sem-penalti", texto: "Sem penálti" },
    ],
    correta: "sem-penalti",
    explicacao: "O braço está junto ao corpo e a posição é natural. Não há infração, por isso não há penálti.",
    jogadores: [
      { id: "a1", equipa: "ataque", inicio: { x: 84, y: 34 }, fim: { x: 86, y: 35 } },
      { id: "d1", equipa: "defesa", inicio: { x: 88, y: 40 } },
      { id: "gr", equipa: "gr", inicio: { x: 99, y: 35 } },
    ],
    bola: { inicio: { x: 86, y: 36 }, fim: { x: 88, y: 39 } },
  },
];
