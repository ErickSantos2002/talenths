"""Migração 042: ganhador marcado na mão (winner_mode='manual') e edição do jogo em rascunho."""
from tests.db.conftest import make_company, make_user


async def setup(db, client_as, count=3, winners=2, mode="manual"):
    company = await make_company(db)
    manager = await make_user(db, company, name="Gestora", role="manager")
    c = client_as(manager)
    r = await c.post("/bingo/games", json={
        "name": "Confra", "number_pool": 99, "winners_target": winners, "card_mode": "numbered",
        "card_count": count, "winner_mode": mode})
    assert r.status_code == 201, r.text
    game_id = r.json()["id"]
    return c, company, game_id


async def fill(db, game_id, company, card, leave_out=0):
    """Grava como sorteados os números da cartela, menos os últimos `leave_out`."""
    drawn = await db.fetchval("SELECT count(*) FROM public.bingo_draws WHERE game_id = $1", game_id)
    existing = {r["number"] for r in await db.fetch("SELECT number FROM public.bingo_draws WHERE game_id = $1", game_id)}
    nums = card["numbers"][:len(card["numbers"]) - leave_out]
    for n in nums:
        if n in existing:
            continue
        drawn += 1
        await db.execute(
            "INSERT INTO public.bingo_draws (game_id, company_id, number, draw_order) VALUES ($1,$2,$3,$4)",
            game_id, company, n, drawn)


async def cards_of(c, game_id):
    return (await c.get(f"/bingo/games/{game_id}")).json()["cards"]


async def test_manual_draw_never_declares_winner(db, client_as):
    c, company, game_id = await setup(db, client_as, count=1, winners=1)
    await c.post(f"/bingo/games/{game_id}/start")
    card = (await cards_of(c, game_id))[0]
    await fill(db, game_id, company, card, leave_out=1)

    for _ in range(99):
        r = await c.post(f"/bingo/games/{game_id}/draw")
        if r.status_code != 200:
            break
        assert r.json()["winner"] is None and r.json()["tiebreak"] is None
        if r.json()["number"] == card["numbers"][-1]:
            break

    detail = (await c.get(f"/bingo/games/{game_id}")).json()
    assert detail["winners"] == []
    assert detail["game"]["status"] == "running"
    assert detail["game"]["winner_mode"] == "manual"


async def test_mark_winner_full_card(db, client_as):
    c, company, game_id = await setup(db, client_as)
    await c.post(f"/bingo/games/{game_id}/start")
    card = (await cards_of(c, game_id))[1]
    await fill(db, game_id, company, card)

    r = await c.post(f"/bingo/games/{game_id}/winners", json={"card_id": card["id"]})

    assert r.status_code == 200, r.text
    assert r.json() == {"card_id": card["id"], "card_number": 2, "user_name": None, "place": 1}
    detail = (await c.get(f"/bingo/games/{game_id}")).json()
    assert [(w["card_number"], w["place"]) for w in detail["winners"]] == [(2, 1)]


async def test_mark_winner_incomplete_card_lists_missing(db, client_as):
    c, company, game_id = await setup(db, client_as)
    await c.post(f"/bingo/games/{game_id}/start")
    card = (await cards_of(c, game_id))[0]
    await fill(db, game_id, company, card, leave_out=2)

    r = await c.post(f"/bingo/games/{game_id}/winners", json={"card_id": card["id"]})

    assert r.status_code == 400
    missing = card["numbers"][-2:]
    assert all(str(n) in r.json()["detail"] for n in missing)
    assert await db.fetchval("SELECT count(*) FROM public.bingo_winners WHERE game_id = $1", game_id) == 0


async def test_mark_winner_twice_rejected(db, client_as):
    c, company, game_id = await setup(db, client_as)
    await c.post(f"/bingo/games/{game_id}/start")
    card = (await cards_of(c, game_id))[0]
    await fill(db, game_id, company, card)
    assert (await c.post(f"/bingo/games/{game_id}/winners", json={"card_id": card["id"]})).status_code == 200

    r = await c.post(f"/bingo/games/{game_id}/winners", json={"card_id": card["id"]})

    assert r.status_code == 400


async def test_mark_winner_auto_mode_rejected(db, client_as):
    c, company, game_id = await setup(db, client_as, mode="auto")
    await c.post(f"/bingo/games/{game_id}/start")
    card = (await cards_of(c, game_id))[0]
    await fill(db, game_id, company, card)

    r = await c.post(f"/bingo/games/{game_id}/winners", json={"card_id": card["id"]})

    assert r.status_code == 400


async def test_mark_winner_draft_rejected(db, client_as):
    c, company, game_id = await setup(db, client_as)
    card = (await cards_of(c, game_id))[0]

    r = await c.post(f"/bingo/games/{game_id}/winners", json={"card_id": card["id"]})

    assert r.status_code == 400


async def test_mark_winners_until_target_finishes_game(db, client_as):
    c, company, game_id = await setup(db, client_as, count=3, winners=2)
    await c.post(f"/bingo/games/{game_id}/start")
    cards = await cards_of(c, game_id)
    for card in cards[:2]:
        await fill(db, game_id, company, card)

    first = await c.post(f"/bingo/games/{game_id}/winners", json={"card_id": cards[1]["id"]})
    second = await c.post(f"/bingo/games/{game_id}/winners", json={"card_id": cards[0]["id"]})

    assert (first.json()["place"], second.json()["place"]) == (1, 2)
    detail = (await c.get(f"/bingo/games/{game_id}")).json()
    assert detail["game"]["status"] == "finished"
    assert (await c.post(f"/bingo/games/{game_id}/draw")).status_code == 400


async def test_patch_draft_updates_settings(db, client_as):
    c, _, game_id = await setup(db, client_as, count=24, winners=5, mode="auto")

    r = await c.patch(f"/bingo/games/{game_id}", json={"winner_mode": "manual", "winners_target": 3, "near_threshold": 1})

    assert r.status_code == 200, r.text
    game = (await c.get(f"/bingo/games/{game_id}")).json()["game"]
    assert (game["winner_mode"], game["winners_target"], game["near_threshold"]) == ("manual", 3, 1)


async def test_patch_partial_keeps_other_fields(db, client_as):
    c, _, game_id = await setup(db, client_as, count=24, winners=5, mode="auto")

    r = await c.patch(f"/bingo/games/{game_id}", json={"winner_mode": "manual"})

    assert r.status_code == 200, r.text
    game = (await c.get(f"/bingo/games/{game_id}")).json()["game"]
    assert (game["winner_mode"], game["winners_target"], game["near_threshold"]) == ("manual", 5, 2)


async def test_patch_rejects_running_game_and_bad_target(db, client_as):
    c, _, game_id = await setup(db, client_as, count=3, winners=2, mode="auto")

    assert (await c.patch(f"/bingo/games/{game_id}", json={"winners_target": 4})).status_code == 400
    assert (await c.patch(f"/bingo/games/{game_id}", json={"winners_target": 0})).status_code == 400
    assert (await c.patch(f"/bingo/games/{game_id}", json={"near_threshold": 3})).status_code == 400
    await c.post(f"/bingo/games/{game_id}/start")
    assert (await c.patch(f"/bingo/games/{game_id}", json={"winner_mode": "manual"})).status_code == 400


async def test_manual_all_numbers_drawn_keeps_open_until_target(db, client_as):
    c, company, game_id = await setup(db, client_as, count=3, winners=2)
    await c.post(f"/bingo/games/{game_id}/start")
    for order, n in enumerate(range(1, 100), 1):
        await db.execute(
            "INSERT INTO public.bingo_draws (game_id, company_id, number, draw_order) VALUES ($1,$2,$3,$4)",
            game_id, company, n, order)
    cards = await cards_of(c, game_id)

    first = await c.post(f"/bingo/games/{game_id}/winners", json={"card_id": cards[2]["id"]})
    assert first.status_code == 200, first.text
    assert (await c.get(f"/bingo/games/{game_id}")).json()["game"]["status"] == "running"

    second = await c.post(f"/bingo/games/{game_id}/winners", json={"card_id": cards[0]["id"]})
    assert second.status_code == 200, second.text
    assert (await c.get(f"/bingo/games/{game_id}")).json()["game"]["status"] == "finished"
