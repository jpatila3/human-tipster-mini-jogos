# Verdade ou Mentira · Polígrafo

Mini-jogo para o Human Tipster: o jogador vê uma manchete de futebol e decide se é verdadeira ou falsa. Um polígrafo animado reage à resposta e revela a verdade no fim.

## Estado

Protótipo inicial: página estática com HTML, CSS e JavaScript simples, sem backend.

## Correr em localhost

Não precisas de instalar nada, só de Python (já tens a versão 3.12).

1. Abre um terminal na pasta do projeto.
2. Arranca o servidor local:

```powershell
python -m http.server 8000
```

3. Abre o browser em <http://localhost:8000>.
4. Para parar o servidor, carrega em `Ctrl + C` no terminal.

Se mudares os ficheiros, basta atualizar a página no browser.

## Estrutura

```
index.html   página principal
style.css    estilos (cores em variáveis, modo claro e escuro)
game.js      lógica do jogo
```

## Próximos passos

- Carregar as manchetes de um ficheiro JSON, com a fonte real de cada uma.
- Animar o polígrafo e a pontuação de 0 a 100.
- Guardar as pontuações (depois de definir onde).
- Ligar aos mini-jogos do site humantipster.com.

## Regras de conteúdo

- As manchetes falsas são inventadas e identificadas como tal no fim.
- As verdadeiras têm de ser factos verificados, com link para a fonte.
- Sem temas de política nem de pessoas privadas.
