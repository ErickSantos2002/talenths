# Bingo — ganhador marcado na mão (design curto)

## Por quê
Na confra (11/12/2026) o pessoal quer que ganhe quem gritar BINGO primeiro. Se o sistema anunciar
um ganhador que nem marcou a cartela, gera estresse. O Erick conduz o sorteio pelo celular, e o jogo
"Confraternização 2026" já está criado (rascunho, 24 cartelas impressas).

## Objetivos
- Jogo com **modo de ganhador**: `auto` (como hoje: detecta, Parabéns, desempate d20) ou `manual`.
- No manual o sorteio só tira números; o Erick digita o número da cartela de quem gritou, o sistema
  mostra a cartela e só deixa **Confirmar ganhador** se ela estiver cheia. Lugar = ordem de marcação.
- **Editar jogo** em rascunho: modo de ganhador, nº de ganhadores, "Avisar quando". Cartelas não mudam.
- Usável no celular.

## Não objetivos
- Esconder "Quase lá" no manual (a tela fica só no celular do Erick).
- Editar nome, monte ou cartelas de um jogo criado.

## Abordagens
1. **Campo `winner_mode` no jogo + endpoint de marcar ganhador (escolhida).**
2. Desempate manual só na hora do empate (proposta anterior) — o Erick preferiu o manual para o jogo todo.
3. Manual sem conferência (marca qualquer cartela) — perderia a proteção contra quem não bateu.

## Design
- **Migração 042:** `bingo_games.winner_mode text NOT NULL DEFAULT 'auto' CHECK IN ('auto','manual')`.
- **`PATCH /bingo/games/{id}`** (só rascunho): `winner_mode`, `winners_target` (1..nº de cartelas), `near_threshold` (1|2).
- **Criar jogo** aceita `winner_mode` (padrão `auto`).
- **`POST /bingo/games/{id}/winners` `{card_id}`** (só manual, jogo em andamento): recusa cartela já
  ganhadora ou incompleta (400 com os números que faltam); grava no próximo lugar e encerra quando
  atinge `winners_target`.
- **Sorteio no manual:** não detecta ganhador nem abre desempate.
- **Tela:** botão **Editar** no rascunho (lista e jogo aberto); no manual, **Marcar ganhador** abre
  um diálogo com campo numérico (ou busca por nome no modo por pessoa), a cartela marcada e o status.
  Confirmação abre o mesmo **Parabéns** de hoje.
- Guia, testes, changelog v1.26.0 e deploy.
