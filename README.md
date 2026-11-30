# Verdade ou Mentira · Polígrafo

Mini-jogo de fact-check para o Human Tipster: o jogador vê uma manchete de futebol e decide se é verdadeira ou falsa. Um polígrafo animado reage à resposta e a explicação com a fonte aparece no fim de cada ronda.

## Estado

Branch `fact-check`: primeira versão jogável, com manchetes de exemplo, pontuação e fim de jogo. Ainda sem persistência de pontuações e sem integração com o site.

## Correr em localhost

Não precisas de instalar nada, só de Python (testado com a versão 3.12).

1. Abre um terminal na pasta do projeto.
2. Arranca o servidor local:

```powershell
python -m http.server 8000
```

3. Abre o browser em <http://localhost:8000>.
4. Para parar o servidor, carrega em `Ctrl + C` no terminal.

Não abras o `index.html` diretamente com duplo clique: o jogo carrega `manchetes.json` e isso só funciona através do servidor.

## Estrutura

```
index.html       página principal
style.css        estilos (cores em variáveis, modo claro e escuro)
game.js          lógica: ronda, polígrafo, pontuação e fim de jogo
manchetes.json   manchetes com resposta, explicação e fonte
```

## Formato das manchetes

Cada entrada de `manchetes.json` tem:

```json
{
  "texto": "Texto da manchete",
  "verdadeira": true,
  "explicacao": "Explicação curta com o facto certo.",
  "fonte": "Nome da fonte"
}
```

## Antes de publicar

- Confirma cada facto e a fonte. As entradas atuais são exemplos, não foram verificadas como notícias atuais.
- As manchetes falsas têm de ser claramente falsas e de estar identificadas como tal no fim.
- Sem temas de política nem de pessoas privadas.

## Próximos passos

- Animar o polígrafo com mais detalhe e som opcional.
- Guardar as pontuações (depois de definir onde).
- Ligar aos mini-jogos do site humantipster.com.
