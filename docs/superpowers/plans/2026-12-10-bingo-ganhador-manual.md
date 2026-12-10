# Bingo — ganhador marcado na mão — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Modo de ganhador manual (o operador marca quem gritou, com conferência) e edição do jogo em rascunho.

**Architecture:** `bingo_games.winner_mode`; `PATCH` do jogo em rascunho; `POST .../winners` grava
ganhador conferindo a cartela; `draw` pula a detecção no manual. Frontend: diálogo Editar e diálogo
Marcar ganhador.

**Tech Stack:** FastAPI + asyncpg, React + TS, pytest, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-10-bingo-ganhador-manual-design.md`

## Global Constraints
- Migração nova `backend/migrations/042_bingo_winner_mode.sql`; nada de `aplicar_`.
- `winner_mode` ∈ `auto` | `manual`, padrão `auto`; o modo `auto` não muda.
- Edição só com `status='draft'`.
- Textos pt-BR; versão **1.26.0**, data 10/12/2026.

## Review Focus
- Manual: sortear o número que completa uma cartela não grava ganhador nem abre desempate → teste DB.
- Marcar cartela incompleta → 400 citando os números que faltam; já ganhadora → 400 → testes DB.
- Marcar no modo auto → 400 → teste DB.
- Atingir `winners_target` encerra o jogo e bloqueia novos sorteios → teste DB.
- PATCH fora do rascunho → 400; `winners_target` > cartelas → 400 → testes DB.

---

### Task 1: Backend (migração 042, PATCH, marcar ganhador, sorteio manual)

**Files:** Create `backend/migrations/042_bingo_winner_mode.sql`, `backend/tests/db/test_042_bingo_manual_winner.py`; Modify `backend/app/routers/bingo.py`

**Interfaces — Produces:**
- `GameCreate.winner_mode: Literal["auto","manual"] = "auto"`; `game.winner_mode` no JSON.
- `PATCH /bingo/games/{id}` body `GameUpdate{winner_mode?, winners_target?, near_threshold?}` → jogo serializado.
- `POST /bingo/games/{id}/winners` body `{card_id: str}` → `{card_id, card_number, user_name, place}` (mesmo formato de `draw().winner`).

- [ ] Testes que falham: `test_manual_draw_never_declares_winner`, `test_mark_winner_full_card`, `test_mark_winner_incomplete_card_lists_missing`, `test_mark_winner_twice_rejected`, `test_mark_winner_auto_mode_rejected`, `test_mark_winners_until_target_finishes_game`, `test_patch_draft_updates_settings`, `test_patch_rejects_running_game_and_bad_target`.
- [ ] Rodar → FAIL. Implementar. Rodar o arquivo → PASS; suíte do backend → PASS.
- [ ] Commit `feat(bingo): modo de ganhador manual e edição do rascunho (API)`.

### Task 2: Frontend (Editar, Marcar ganhador, criar jogo)

**Files:** Create `frontend/src/components/bingo/EditBingoGameDialog.tsx`, `frontend/src/components/bingo/BingoMarkWinnerDialog.tsx`; Modify `types/bingo.ts`, `lib/api.ts`, `CreateBingoGameDialog.tsx`, `BingoLiveGame.tsx`, `pages/BingoAdminPage.tsx`

**Interfaces — Consumes:** Task 1. `bingo.updateGame(id, data)`, `bingo.markWinner(id, cardId)`.

- [ ] Teste que falha em `src/lib/bingo.test.ts`: `findBingoCard(cards, "22")` acha a cartela 22; `findBingoCard(cards, "ana")` acha por nome no modo por pessoa; vazio → `null`. Implementar em `lib/bingo.ts`; PASS.
- [ ] Editar (rascunho): botão **Editar** na lista e no cabeçalho do jogo aberto; campos **Quem decide o ganhador?**, **Ganhadores**, **Avisar quando**.
- [ ] Criar jogo: o mesmo seletor de modo.
- [ ] Jogo aberto no manual: selo "Ganhador manual"; botão **Marcar ganhador** (em andamento) → diálogo com campo numérico (`inputMode="numeric"`) ou nome, cartela com marcados/pendentes, "Cartela cheia" ou "Faltam: …", **Confirmar ganhador** só se cheia; sucesso abre o Parabéns.
- [ ] `bun run test`, eslint dos arquivos, `bun run build` → OK. Conferir no navegador em 390×844: editar o rascunho para manual, iniciar, sortear, tentar marcar incompleta, marcar cheia.
- [ ] Commit `feat(bingo): editar rascunho e marcar ganhador na mão`.

### Task 3: Guia e versão
- [ ] Guia `administracao/bingo.md`: seção de modo de ganhador, **Editar** e **Marcar ganhador**.
- [ ] v1.26.0 nos 3 lugares. `bun run test` → PASS. Commit `docs(bingo): guia do ganhador manual, versão 1.26.0`.
