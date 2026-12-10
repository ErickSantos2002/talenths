# Bingo — cartelas numeradas e monte 1–99 (design curto)

## Por quê
Na confraternização de fim de ano (11/12/2026) as cartelas serão distribuídas na sorte, em papel,
e o ganhador anunciado pelo número ("Cartela 20 ganhou!"). O pessoal também pediu monte de 1 a 99.

## Objetivos
- Jogo com **cartelas numeradas** (1..N), sem dono, ao lado do modo atual **por pessoa**.
- Monte **1–99** como opção nova e padrão.

## Não objetivos
- Colaborador acompanhar cartela numerada na tela "Bingo" (a cartela é de papel).
- Mudar o modo por pessoa ou os montes 30/60/90/120 (jogos antigos dependem deles).

## Abordagens
1. **Modo no próprio jogo, mesmas tabelas (escolhida):** `card_mode` no jogo; cartela numerada é uma
   `bingo_cards` sem `user_id`. Sorteio, desempate e ganhadores seguem iguais.
2. Tabelas separadas para o modo numerado — duplicaria sorteio, desempate e ganhadores. Descartada.
3. Trocar tudo para numerado — perderia o modo por pessoa, que ainda será usado. Descartada pelo Erick.

## Design
- **Migração 041:** `bingo_games.card_mode text NOT NULL DEFAULT 'named' CHECK IN ('named','numbered')`;
  `bingo_cards.user_id` e `bingo_winners.user_id` passam a aceitar NULL;
  `bingo_cards.card_number int` + `UNIQUE (game_id, card_number)`.
- **Criação:** escolha **Por pessoa** / **Cartelas numeradas**; no numerado informa a quantidade de
  cartelas (minha escolha: 1 a 300) no lugar dos participantes; ganhadores ≤ quantidade.
- **Monte 99:** colunas por dezena — 1–9, 10–19, …, 90–99. Demais montes mantêm a divisão atual.
- **Telas no numerado:** impressão/PDF com "CARTELA 20" em destaque no lugar do nome; Quase lá,
  Ganhadores, Parabéns, desempate e o diálogo de cartela mostram "Cartela N".
- **Sobras:** "Participantes" vira "Cartelas" no modo numerado, com a remoção existente — para tirar,
  antes de começar, as cartelas que não foram entregues.
- **Tela do colaborador:** jogos numerados não aparecem (já não aparecem por não ter `user_id`).
- Guia do Bingo e capturas atualizados; testes de `bingo_logic`; changelog v1.25.0.

## Deixado ao implementador
Textos exatos da UI, disposição do número na cartela impressa, ordenação da lista (por número).
