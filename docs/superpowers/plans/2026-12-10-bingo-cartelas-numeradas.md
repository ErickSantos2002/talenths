# Bingo — cartelas numeradas e monte 1–99 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Jogo de bingo com cartelas numeradas (1..N, sem dono) ao lado do modo por pessoa, e monte 1–99.

**Architecture:** `bingo_games.card_mode` diz o modo; cartela numerada é uma linha de `bingo_cards` com
`user_id NULL` e `card_number`. Sorteio, desempate e ganhadores não mudam. O frontend mostra
"Cartela N" onde hoje mostra o nome, via um helper único.

**Tech Stack:** FastAPI + asyncpg, PostgreSQL, React + TS, jsPDF, pytest, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-10-bingo-cartelas-numeradas-design.md`

## Global Constraints
- Migrações: arquivo novo `backend/migrations/041_bingo_numbered_cards.sql`; nunca editar as existentes; sem script `aplicar_`.
- Montes válidos: `{30, 60, 90, 99, 120}`; padrão da UI: **99**.
- Monte 99: colunas `(1,9),(10,19),…,(90,99)`. Demais montes: divisão atual `pool//10`.
- Quantidade de cartelas no modo numerado: **1 a 300**.
- Rótulo do modo numerado: `Cartela N` (tela) / `CARTELA N` (impressão).
- Modo por pessoa continua idêntico; jogos existentes viram `card_mode='named'`.
- UI em pt-BR; código em inglês; Tailwind; primitivos shadcn.

## Review Focus
- Cartela numerada ganhando: Parabéns, Ganhadores e desempate mostram "Cartela N", nunca "—"/vazio → teste DB do sorteio (Task 2) confere `card_number` no `winner`.
- Jogo numerado não aparece em `/bingo/my` de ninguém → teste DB (Task 2).
- `winners_target` > quantidade de cartelas recusado (400) → teste DB (Task 2).
- Remover cartela numerada sobrando antes de iniciar funciona e reduz `winners_target` se preciso → teste DB (Task 2).
- Monte 99 nunca gera número 0 nem > 99 e a coluna 0 tem só 9 números → teste unitário (Task 1).

---

### Task 1: Colunas do monte 99

**Files:**
- Modify: `backend/app/bingo_logic.py` (`column_ranges`)
- Modify: `backend/app/routers/bingo.py` (`VALID_POOLS`, mensagem de monte inválido)
- Test: `backend/tests/test_bingo_logic.py`

**Interfaces:**
- Produces: `column_ranges(99) -> [(1,9),(10,19),…,(90,99)]`; `VALID_POOLS = {30, 60, 90, 99, 120}`.

- [ ] **Step 1: Testes que falham**
```python
def test_column_ranges_99_by_decade():
    assert column_ranges(99) == [(1, 9)] + [(d * 10, d * 10 + 9) for d in range(1, 10)]

def test_generate_one_card_99_within_columns():
    for _ in range(200):
        card = generate_one_card(99)
        assert all(1 <= n <= 99 for n in card["numbers"])
        for col, (lo, hi) in enumerate(column_ranges(99)):
            filled = [card["layout"][r][col] for r in range(3) if card["layout"][r][col] is not None]
            assert len(filled) == 2 and all(lo <= v <= hi for v in filled)
```
- [ ] **Step 2:** `cd backend && .venv/bin/pytest tests/test_bingo_logic.py -q` → FAIL nos dois.
- [ ] **Step 3:** Em `column_ranges`, caso especial `number_pool == 99`; adicionar 99 em `VALID_POOLS` e na mensagem ("use 30, 60, 90, 99 ou 120").
- [ ] **Step 4:** mesmo comando → PASS (todos).
- [ ] **Step 5:** `git commit -m "feat(bingo): monte de 1 a 99 com colunas por dezena"`

### Task 2: Migração 041 e API do modo numerado

**Files:**
- Create: `backend/migrations/041_bingo_numbered_cards.sql`
- Modify: `backend/app/routers/bingo.py`
- Test: `backend/tests/db/test_041_bingo_numbered.py` (padrão de `tests/db/test_040_hr_requests.py`; fixtures `db`, `client_as`, `make_company`, `make_user`)

**Interfaces:**
- Consumes: Task 1.
- Produces (JSON):
  - `GameCreate`: `card_mode: Literal["named","numbered"] = "named"`, `card_count: int | None = None`, `participant_user_ids: list[str] = []`.
  - `game.card_mode`; cada card com `card_number: int | None`; `near[]`, `winners[]` e `draw().winner` ganham `card_number: int | None`.

- [ ] **Step 1: Migração**
```sql
ALTER TABLE public.bingo_games ADD COLUMN IF NOT EXISTS card_mode text NOT NULL DEFAULT 'named'
  CHECK (card_mode IN ('named','numbered'));
ALTER TABLE public.bingo_cards ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.bingo_cards ADD COLUMN IF NOT EXISTS card_number int;
ALTER TABLE public.bingo_cards ADD CONSTRAINT bingo_cards_game_number_key UNIQUE (game_id, card_number);
ALTER TABLE public.bingo_winners ALTER COLUMN user_id DROP NOT NULL;
```
  Recriar o banco de teste: `bash backend/scripts/test-db.sh`.
- [ ] **Step 2: Testes que falham** (`TEST_DATABASE_URL=postgresql://erick:dev123@localhost:5432/talenths_test`)
  - `test_create_numbered_game`: POST `{card_mode:"numbered", card_count:5, number_pool:99, winners_target:2, name:"Confra"}` → 201; `GET /bingo/games/{id}` tem 5 cards com `card_number` `[1..5]` em ordem, `user_id` `None`, `game.card_mode == "numbered"`.
  - `test_numbered_rejects_bad_counts`: `card_count` 0 e 301 → 400; `winners_target: 6` com `card_count: 5` → 400.
  - `test_numbered_winner_has_card_number`: cria jogo com 1 cartela, start, força os 20 números da cartela em `bingo_draws` exceto um (insert direto), chama `/draw` até `winner` não ser nulo → `winner["card_number"] == 1`; `GET` → `winners[0]["card_number"] == 1`.
  - `test_numbered_not_in_my`: o manager e um user da empresa recebem `[]` em `/bingo/my` com o jogo numerado `running`.
  - `test_remove_unused_numbered_card`: jogo 3 cartelas, `winners_target` 3, DELETE da cartela 3 → 204; `winners_target` vira 2.
  - `test_named_mode_unchanged`: POST sem `card_mode` com 2 participantes → cards com `user_name` e `card_number` `None`.
- [ ] **Step 3:** rodar `.venv/bin/pytest tests/db/test_041_bingo_numbered.py -q` → FAIL.
- [ ] **Step 4: Implementar em `routers/bingo.py`**
  - `create_game`: se `numbered`, exige `1 <= card_count <= 300`, ignora participantes, `winners_target <= card_count`; insere `card_number = i` (1..N), `user_id NULL`; grava `card_mode`. Se `named`, fluxo atual.
  - `get_game`: `ORDER BY c.card_number NULLS LAST, p.name`; `near` e `winners` incluem `card_number` (winners via `c.card_number` no join existente); `_serialize_winner` leva `card_number`.
  - `draw_number`: `SELECT id, user_id, numbers, card_number`; `winner_info` com `card_number`, e `user_name` só se `user_id`.
  - `remove_card`: mensagem "Não dá para remover: esta cartela já ganhou."
  - `/bingo/my` já filtra por `user_id` — nada a mudar além do teste.
- [ ] **Step 5:** `.venv/bin/pytest tests/ -q` → tudo PASS (unitários + db).
- [ ] **Step 6:** `git commit -m "feat(bingo): modo de cartelas numeradas (migração 041 e API)"`

### Task 3: Frontend do modo numerado

**Files:**
- Create: `frontend/src/lib/bingo.ts` + `frontend/src/lib/bingo.test.ts`
- Modify: `frontend/src/types/bingo.ts`, `components/bingo/CreateBingoGameDialog.tsx`, `BingoLiveGame.tsx`, `BingoManageParticipants.tsx`, `BingoTiebreakDialog.tsx` (via prop `tied[].name`), `BingoCardViewDialog.tsx`, `BingoCard.tsx`, `pages/BingoPrintPage.tsx`, `lib/bingoPdf.ts`, `pages/BingoAdminPage.tsx` (coluna/rotulo "participantes" → "cartelas" quando numerado, se aplicável)

**Interfaces:**
- Consumes: JSON da Task 2.
- Produces:
  - `bingoColumnRanges(pool: number): [number, number][]` — espelha `column_ranges` do backend.
  - `bingoCardLabel(c: { card_number?: number | null; user_name?: string | null }): string` → `"Cartela 20"` se `card_number != null`, senão `user_name ?? "—"`.
  - Tipos: `BingoGame.card_mode?: "named" | "numbered"`; `card_number?: number | null` em `BingoCard`, `BingoWinner`, `BingoNear`, `DrawResult.winner`; `user_id` opcional/nullable.

- [ ] **Step 1: Teste que falha** (`lib/bingo.test.ts`)
```ts
expect(bingoColumnRanges(99)[0]).toEqual([1, 9]);
expect(bingoColumnRanges(99)[9]).toEqual([90, 99]);
expect(bingoColumnRanges(30)[1]).toEqual([4, 6]);
expect(bingoCardLabel({ card_number: 20, user_name: null })).toBe("Cartela 20");
expect(bingoCardLabel({ card_number: null, user_name: "Ana" })).toBe("Ana");
```
- [ ] **Step 2:** `bun run --cwd frontend test src/lib/bingo.test.ts` → FAIL; implementar `lib/bingo.ts`; → PASS.
- [ ] **Step 3: Criar jogo** — seletor **Tipo de cartela**: "Por pessoa" / "Cartelas numeradas" (padrão: Cartelas numeradas). Numerado: campo **Quantidade de cartelas** (1–300) no lugar da lista; `canSubmit` usa a quantidade. Monte ganha "1 a 99" e vira padrão (inclusive no `reset`). Toast: "`N` cartela(s) gerada(s)".
- [ ] **Step 4: Telas** — trocar todo `user_name` exibido por `bingoCardLabel(...)` em Quase lá, Ganhadores, Parabéns, desempate (`nameOfCard`) e título do `BingoCardViewDialog`. Botão/diálogo **Participantes** vira **Cartelas** quando `card_mode === "numbered"`, lista ordenada por número, textos "Remover cartela N?" / "Cartela removida". Desempate: "N cartelas bateram no mesmo número".
- [ ] **Step 5: Cartela e impressão** — `BingoCard` e `bingoPdf` usam `bingoColumnRanges` nas faixas das colunas. No numerado, o cabeçalho mostra **CARTELA N** em destaque (maior que o nome hoje) no lugar do nome; o código `#XXXX` continua pequeno à direita.
- [ ] **Step 6:** `bun run --cwd frontend lint && bun run --cwd frontend test && bun run --cwd frontend build` → sem erros.
- [ ] **Step 7:** Conferir no navegador (backend + frontend locais contra o banco de teste): criar jogo numerado 99 com 6 cartelas, imprimir/baixar PDF, iniciar, sortear até um ganhador.
- [ ] **Step 8:** `git commit -m "feat(bingo): tela, impressão e PDF das cartelas numeradas"`

### Task 4: Guia, capturas e versão

**Files:**
- Modify: `frontend/src/help/guides/administracao/bingo.md`, `backend/scripts/seed_captures.py`, `frontend/scripts/captures.config.ts`, `frontend/src/components/ChangelogModal.tsx`, `frontend/src/components/AdminSidebar.tsx`, `frontend/package.json`

- [ ] **Step 1: Guia** — passo de criar jogo com **Tipo de cartela**, **Quantidade de cartelas**, monte 1 a 99; seção "Cartelas numeradas" (sorteie as cartelas entre as pessoas; antes de **Iniciar jogo**, remova em **Cartelas** as que não foram entregues — senão uma cartela sem dono pode ganhar). Dúvida comum do **Criar jogo** desabilitado cobre a quantidade.
- [ ] **Step 2: Semente** — novo jogo numerado `"Bingo da Confraternização"`, `number_pool=99`, `card_mode='numbered'`, 12 cartelas (`card_number` 1..12, colunas via `column_ranges(99)`), `status='draft'`, `created_at` anterior ao jogo existente (o **Abrir** da captura `admin-bingo-jogo` continua no jogo por pessoa); exportar o id como `bingo_numbered_game` e apontar `admin-bingo-imprimir` para ele.
- [ ] **Step 3:** Refazer `admin-bingo` e `admin-bingo-imprimir` (passos do CLAUDE.md, seção Capturas) e **abrir e olhar** as duas imagens.
- [ ] **Step 4: Versão 1.25.0, data 10/12/2026** nos 3 lugares; entradas: novidade "Bingo com cartelas numeradas: imprima, distribua na sorte e anuncie o ganhador pelo número da cartela."; novidade "Novo monte de números de 1 a 99."
- [ ] **Step 5:** `bun run --cwd frontend test` → PASS (contratos de guia/captura).
- [ ] **Step 6:** `git commit -m "docs(bingo): guia e capturas das cartelas numeradas, versão 1.25.0"`
