-- 042_bingo_winner_mode.sql — quem decide o ganhador: o sistema (auto) ou o operador na hora (manual)
ALTER TABLE public.bingo_games ADD COLUMN IF NOT EXISTS winner_mode text NOT NULL DEFAULT 'auto'
  CHECK (winner_mode IN ('auto','manual'));
