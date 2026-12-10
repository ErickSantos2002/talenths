"""Migração 041: bingo com cartelas numeradas (sem dono) ao lado do modo por pessoa."""
from tests.db.conftest import make_company, make_user


async def setup(db):
    company = await make_company(db)
    manager = await make_user(db, company, name="Gestora", role="manager")
    return company, manager


def numbered(count, winners=1, **extra):
    return {"name": "Confra", "number_pool": 99, "winners_target": winners,
            "card_mode": "numbered", "card_count": count, **extra}


async def test_create_numbered_game(db, client_as):
    _, manager = await setup(db)
    c = client_as(manager)

    r = await c.post("/bingo/games", json=numbered(5, winners=2))
    assert r.status_code == 201, r.text
    detail = (await c.get(f"/bingo/games/{r.json()['id']}")).json()

    assert detail["game"]["card_mode"] == "numbered"
    assert [card["card_number"] for card in detail["cards"]] == [1, 2, 3, 4, 5]
    assert all(card["user_id"] is None for card in detail["cards"])


async def test_numbered_rejects_bad_counts(db, client_as):
    _, manager = await setup(db)
    c = client_as(manager)

    for body in (numbered(0), numbered(301), numbered(5, winners=6), numbered(None)):
        r = await c.post("/bingo/games", json=body)
        assert r.status_code == 400, (body, r.text)


async def test_numbered_winner_has_card_number(db, client_as):
    _, manager = await setup(db)
    c = client_as(manager)
    game_id = (await c.post("/bingo/games", json=numbered(1))).json()["id"]
    assert (await c.post(f"/bingo/games/{game_id}/start")).status_code == 200
    card = (await c.get(f"/bingo/games/{game_id}")).json()["cards"][0]
    company = await db.fetchval("SELECT company_id FROM public.bingo_games WHERE id = $1", game_id)
    for order, n in enumerate(card["numbers"][:-1], 1):
        await db.execute(
            "INSERT INTO public.bingo_draws (game_id, company_id, number, draw_order) VALUES ($1,$2,$3,$4)",
            game_id, company, n, order)

    winner = None
    for _ in range(99):
        r = await c.post(f"/bingo/games/{game_id}/draw")
        assert r.status_code == 200, r.text
        winner = r.json()["winner"]
        if winner:
            break

    assert winner is not None and winner["card_number"] == 1
    detail = (await c.get(f"/bingo/games/{game_id}")).json()
    assert detail["winners"][0]["card_number"] == 1


async def test_numbered_near_has_card_number(db, client_as):
    _, manager = await setup(db)
    c = client_as(manager)
    game_id = (await c.post("/bingo/games", json=numbered(1, near_threshold=2))).json()["id"]
    card = (await c.get(f"/bingo/games/{game_id}")).json()["cards"][0]
    company = await db.fetchval("SELECT company_id FROM public.bingo_games WHERE id = $1", game_id)
    for order, n in enumerate(card["numbers"][:-1], 1):
        await db.execute(
            "INSERT INTO public.bingo_draws (game_id, company_id, number, draw_order) VALUES ($1,$2,$3,$4)",
            game_id, company, n, order)

    near = (await c.get(f"/bingo/games/{game_id}")).json()["near"]
    assert near == [{"card_id": card["id"], "card_number": 1, "user_name": None, "missing": 1}]


async def test_numbered_not_in_my(db, client_as):
    company, manager = await setup(db)
    user = await make_user(db, company, name="Ana")
    game_id = (await client_as(manager).post("/bingo/games", json=numbered(3))).json()["id"]
    await client_as(manager).post(f"/bingo/games/{game_id}/start")

    assert (await client_as(manager).get("/bingo/my")).json() == []
    assert (await client_as(user).get("/bingo/my")).json() == []


async def test_remove_unused_numbered_card(db, client_as):
    _, manager = await setup(db)
    c = client_as(manager)
    game_id = (await c.post("/bingo/games", json=numbered(3, winners=3))).json()["id"]
    cards = (await c.get(f"/bingo/games/{game_id}")).json()["cards"]

    r = await c.delete(f"/bingo/games/{game_id}/cards/{cards[2]['id']}")

    assert r.status_code == 204
    detail = (await c.get(f"/bingo/games/{game_id}")).json()
    assert [card["card_number"] for card in detail["cards"]] == [1, 2]
    assert detail["game"]["winners_target"] == 2


async def test_named_mode_unchanged(db, client_as):
    company, manager = await setup(db)
    ana = await make_user(db, company, name="Ana")
    bruno = await make_user(db, company, name="Bruno")
    c = client_as(manager)

    r = await c.post("/bingo/games", json={
        "name": "Por pessoa", "number_pool": 60, "winners_target": 1, "participant_user_ids": [ana, bruno]})

    assert r.status_code == 201, r.text
    detail = (await c.get(f"/bingo/games/{r.json()['id']}")).json()
    assert detail["game"]["card_mode"] == "named"
    assert [(card["user_name"], card["card_number"]) for card in detail["cards"]] == [("Ana", None), ("Bruno", None)]
