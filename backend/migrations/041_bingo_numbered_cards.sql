-- 041_bingo_numbered_cards.sql — jogo de bingo com cartelas numeradas (sem dono)
ALTER TABLE public.bingo_games ADD COLUMN IF NOT EXISTS card_mode text NOT NULL DEFAULT 'named'
  CHECK (card_mode IN ('named','numbered'));

ALTER TABLE public.bingo_cards ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.bingo_cards ADD COLUMN IF NOT EXISTS card_number int;
ALTER TABLE public.bingo_cards ADD CONSTRAINT bingo_cards_game_number_key UNIQUE (game_id, card_number);

ALTER TABLE public.bingo_winners ALTER COLUMN user_id DROP NOT NULL;
