import functools
import json
import re
import os
import shutil
import subprocess
import threading
import unittest
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SAVE_KEY = "roriverse-v1"


class QuietHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if getattr(self.server, "offline", False):
            self.close_connection = True
            return
        return super().do_GET()

    def log_message(self, *_):
        pass


class Game(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        handler = functools.partial(QuietHandler, directory=ROOT)
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.url = f"http://localhost:{cls.server.server_port}/"
        cls.playwright = sync_playwright().start()
        engine = os.environ.get("RORIVERSE_TEST_ENGINE", "chromium")
        if engine == "webkit":
            cls.browser = cls.playwright.webkit.launch(executable_path=os.environ.get("WEBKIT_PATH"))
        elif engine == "chromium":
            executable = os.environ.get("CHROMIUM_PATH") or shutil.which("chromium")
            cls.browser = cls.playwright.chromium.launch(executable_path=executable)
        else:
            raise ValueError(f"Unknown browser engine {engine}")

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self):
        self.context = self.browser.new_context(**self.playwright.devices["iPhone 13"])
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        self.page.set_default_timeout(3500)
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.clock.install()
        self.page.goto(self.url)
        self.act("go:settings")
        self.act("v2sound")
        self.act("go:world")

    def tearDown(self):
        self.assertEqual(self.errors, [])

    def control(self, command):
        return self.page.locator(f'[data-act="{command}"]:visible').first

    def act(self, command, *, fast=False):
        control = self.control(command)
        if fast:
            expect(control).to_be_enabled(timeout=3500)
            control.evaluate("(button) => button.click()")
        else:
            control.click()

    def actions(self, prefix):
        return self.page.locator(f'[data-act^="{prefix}"]:visible:enabled').evaluate_all(
            "(buttons) => [...new Set(buttons.map(b => b.dataset.act))]"
        )

    def go(self, destination):
        self.act("go:world")
        self.act(f"go:{destination}")

    def saved(self):
        return self.page.evaluate("(key) => JSON.parse(localStorage.getItem(key))", SAVE_KEY)

    def test_navigation_and_touch_layout(self):
        names = {
            "world": "Hi, Rori!", "arcade": "Starlight Arcade", "gym": "Gymnastics Studio",
            "pets": "Pet Resort", "house": "Playhouse", "bakery": "Bakery",
            "fashion": "Fashion Studio", "club": "Friends Club", "island": "Expedition Island",
            "mystery": "Enchanted Forest", "quests": "Secret Missions", "people": "people",
            "awards": "Awards", "inventory": "Inventory", "messages": "Messages",
            "surprises": "Surprises", "settings": "Settings",
        }
        for width, height in [(320, 568), (390, 844), (1280, 900)]:
            self.page.set_viewport_size({"width": width, "height": height})
            for destination, heading in names.items():
                with self.subTest(width=width, destination=destination):
                    self.go(destination)
                    expect(self.page.locator("h1")).to_contain_text(heading)
                    self.assertLessEqual(
                        self.page.evaluate("document.documentElement.scrollWidth"), width
                    )
                    self.assertEqual(self.errors, [])
        self.go("world")
        self.act("person:Aisy")
        expect(self.page.get_by_role("dialog")).to_contain_text("Aisy")
        self.act("closemodal")

    def test_separate_wardrobes_and_runway(self):
        self.go("fashion")
        for character, outfit in [("Rori", "christmas"), ("Aisy", "pajamas")]:
            self.page.locator(f'[data-act="f7wear:outfit:{outfit}"]').tap()
            stage = self.page.locator("#f7stage").bounding_box()
            self.assertGreaterEqual(stage["y"], 0)
            self.assertLess(stage["y"] + stage["height"], 844)
            self.act("f7browse")
            self.act("f7save:1")
            expect(self.page.locator(".f7model")).to_have_attribute("aria-label", re.compile(character))
            self.act("f7cast")
        self.page.reload()
        self.go("fashion")
        for character, outfit in [("Rori", "Red holiday dress"), ("Aisy", "Cloud pajamas")]:
            self.act("f7reset")
            self.act("f7zoom:ring")
            self.act("f7load:1")
            expect(self.page.locator(".f7model")).to_have_attribute(
                "aria-label", f"Full body {character} wearing {outfit}, with selected shoes and accessories"
            )
            self.act("f7show")
            expect(self.page.locator(".f7show")).to_have_count(1)
            self.act("f7cast")

    def test_house_daily_stars_and_gift(self):
        self.go("house")
        self.act("star:house")
        self.act("v4room:living")
        self.act("v4cat:furniture")
        before = len(self.page.locator("[data-object4]").all())
        self.act("v4add:f:sofa")
        self.assertEqual(len(self.page.locator("[data-object4]").all()), before + 1)
        self.act("v4undo")
        self.assertEqual(len(self.page.locator("[data-object4]").all()), before)
        self.act("v4wall")
        self.act("v4room:kitchen")
        self.act("v4room:garden")
        self.go("pets")
        self.act("star:pets", fast=True)
        self.go("bakery")
        self.act("star:bakery")
        self.go("quests")
        self.act("claimstar")
        expect(self.control("claimstar")).to_be_disabled()
        self.go("surprises")
        self.act("gift")
        self.assertTrue(self.saved()["lastGift"])

    def test_expanded_playhouse_and_custom_people(self):
        self.go("house")
        new_room_pieces = {
            "bedroom": "moonLamp", "living": "coffeeTable", "kitchen": "teaSet", "garden": "birdhouse",
            "bathroom": "tub", "artroom": "easel", "playroom": "trainSet", "musicroom": "drumKit",
        }
        self.assertEqual(len(self.actions("v4room:")), 8)
        for room, piece in new_room_pieces.items():
            self.act(f"v4room:{room}", fast=True)
            expect(self.control(f"v4add:f:{piece}")).to_be_visible()
            self.act(f"v4add:f:{piece}", fast=True)
            self.assertGreaterEqual(sum(item["id"] == piece for item in self.saved()["studio3"]["rooms"][room]["items"]), 1)

        self.act("h5create")
        form = self.page.locator("#playhouse-doll-form")
        preview = form.locator("#doll-preview")
        preview_before = preview.inner_html()
        form.locator("[name=name]").fill("Pip <3")
        attributes = form.locator("select").evaluate_all(
            "(controls) => Object.fromEntries(controls.map(el => [el.name, el.options.length - 1]))"
        )
        self.assertEqual(len(attributes), 16)
        for name, value in attributes.items():
            form.locator(f"select[name={name}]").select_option(str(value))
        self.assertNotEqual(preview.inner_html(), preview_before)
        form.get_by_role("button", name="Save & add to room").click()
        saved = self.saved()["studio3"]
        doll_id, doll = next(iter(saved["dolls"].items()))
        self.assertEqual(doll, {"name": "Pip <3", **attributes})
        self.assertIn(doll_id, saved["rooms"]["musicroom"]["people"])
        actor = self.control(f"v4select:p_{doll_id}")
        expect(actor.locator(".playhouse-doll")).to_have_count(1)
        expect(actor).to_have_attribute("aria-label", "Pip <3, drag to move")
        expect(self.page.locator('[data-object4=p_Rori] image')).to_have_attribute("href", "./assets/art/rori.webp")

        self.act(f"h5edit:{doll_id}")
        form.locator("[name=name]").fill("Piper")
        form.locator("[name=outfit]").select_option("2")
        form.get_by_role("button", name="Save changes").click()
        expect(actor).to_have_attribute("aria-label", "Piper, drag to move")
        self.act("v4room:artroom", fast=True)
        self.act("v4cat:people", fast=True)
        self.act(f"v4add:p:{doll_id}", fast=True)
        self.page.reload()
        self.go("house")
        expect(self.control(f"v4select:p_{doll_id}")).to_have_attribute("aria-label", "Piper, drag to move")
        reloaded = self.saved()["studio3"]
        self.assertEqual(reloaded["dolls"][doll_id]["outfit"], 2)
        self.assertIn(doll_id, reloaded["rooms"]["musicroom"]["people"])
        self.assertIn(doll_id, reloaded["rooms"]["artroom"]["people"])
        self.assertEqual(len(reloaded["rooms"]), 8)

        self.page.set_viewport_size({"width": 1280, "height": 850})
        scene = self.page.locator("#room4")
        self.act(f"v4select:p_{doll_id}", fast=True)
        scene.evaluate("""el => {
            const rect = el.getBoundingClientRect();
            el.dispatchEvent(new MouseEvent('click', {
                bubbles: true, clientX: rect.left + rect.width * .91, clientY: rect.top + rect.height * .88
            }));
        }""")
        person = self.control(f"v4select:p_{doll_id}")
        person.scroll_into_view_if_needed()
        source = person.evaluate("""el => {
            const rect = el.getBoundingClientRect();
            for (const y of [.32, .52, .72, .88]) {
                for (const x of [.5, .35, .65]) {
                    const point = {x: rect.left + rect.width*x, y: rect.top + rect.height*y};
                    if (document.elementFromPoint(point.x, point.y)?.closest('[data-object4]') === el) return point;
                }
            }
            return null;
        }""")
        self.assertIsNotNone(source, "The custom person must have an exposed drag target")
        destination = self.control("v4room:bathroom").bounding_box()
        mouse = self.page.mouse
        mouse.move(source["x"], source["y"])
        mouse.down()
        mouse.move(destination["x"] + destination["width"] * .5, destination["y"] + destination["height"] * .5, steps=15)
        mouse.up()
        transferred = self.saved()["studio3"]
        self.assertEqual(transferred["room"], "bathroom")
        self.assertNotIn(doll_id, transferred["rooms"]["artroom"]["people"])
        self.assertIn(doll_id, transferred["rooms"]["bathroom"]["people"])
        self.act("v4undo", fast=True)
        self.assertIn(doll_id, self.saved()["studio3"]["rooms"]["artroom"]["people"])

    def test_gymnastics_and_pet_care(self):
        self.go("gym")
        self.act("g1cast")
        for station in ["floor", "beam", "bars", "vault", "spring"]:
            self.act(f"g1station:{station}")
            self.act("g1mode:free")
            self.act(self.actions("g1move:")[0])
            self.page.clock.run_for(1700)
            self.act("g1finish")
        self.assertGreaterEqual(self.saved()["counts"]["gym"], 5)
        self.go("pets")
        self.act("v2pet:Thor")
        self.act("v2feed")
        self.act("v2bath")
        for index in range(8):
            self.act(f"v2soap:{index}", fast=True)
        self.assertEqual(self.saved()["pets"]["Thor"]["clean"], 100)
        self.act("v2petback")
        self.act("r6cast:pets")
        self.act("v2fetch")
        expect(self.page.locator(".rv6-thrower")).to_have_text("Aisy")
        self.act("r6toy:disc")
        self.act("r6throw:far")
        self.page.clock.run_for(3500)
        expect(self.page.locator(".rv6")).to_contain_text("Fetches: 1")

    def test_gym_wardrobe_and_linked_routines(self):
        self.go("gym")
        self.assertEqual(len(self.actions("g1leotard:")), 6)
        self.act("g1locker")
        expect(self.page.locator("#gym-locker")).to_be_focused()
        self.act("g1leotard:1")
        self.act("g1cast")
        self.act("g1leotard:5")
        self.page.reload()
        self.go("gym")
        stage = self.page.locator(".gym-stage")
        expect(stage).to_have_attribute("aria-label", "Aisy on Floor wearing the Mint leotard")
        self.act("g1cast")
        expect(stage).to_have_attribute("aria-label", "Rori on Floor wearing the Rose Gold leotard")
        self.assertEqual(self.page.locator("[data-gym-athlete] image").get_attribute("href"), "./assets/art/rori.webp")

        self.act("g1mode:guided")
        self.act("g1move:jump")
        expect(self.page.locator("#gym-status")).to_contain_text("Try Cartwheel")
        expect(self.page.locator(".gym-timeline [aria-current=step]")).to_contain_text("Cartwheel")
        self.page.clock.pause_at(self.page.evaluate("Date.now()") + 500)
        actor = self.page.locator("[data-gym-athlete]")
        idle_transform = actor.get_attribute("transform")
        idle_limb = self.page.locator("[data-gym-limb]").first.get_attribute("d")
        self.act("g1move:cartwheel", fast=True)
        self.page.clock.run_for(425)
        self.assertNotEqual(actor.get_attribute("transform"), idle_transform)
        self.assertNotEqual(self.page.locator("[data-gym-limb]").first.get_attribute("d"), idle_limb)
        self.page.clock.run_for(1000)
        expect(self.page.locator(".gym-timeline [aria-current=step]")).to_contain_text("Star jump")
        self.act("g1auto", fast=True)
        self.page.clock.run_for(3500)
        expect(self.page.locator(".gym-timeline .done")).to_have_count(3)
        self.assertEqual(self.saved()["counts"]["gym"], 1)
        self.act("g1again", fast=True)
        expect(self.page.locator(".gym-timeline .done")).to_have_count(0)

        for station in ["beam", "bars", "vault", "spring"]:
            with self.subTest(station=station):
                self.act(f"g1station:{station}", fast=True)
                self.act("g1auto", fast=True)
                self.page.clock.run_for(4000)
                expect(self.page.locator(".gym-timeline .done")).to_have_count(3)
        self.assertEqual(self.saved()["counts"]["gym"], 5)

        self.act("g1station:floor", fast=True)
        self.act("g1mode:free", fast=True)
        self.act("g1move:cartwheel", fast=True)
        self.act("g1move:jump", fast=True)
        self.act("g1move:turn", fast=True)
        expect(self.page.locator("#gym-status")).to_contain_text("2 up next")
        self.page.clock.run_for(4000)
        expect(self.page.locator("#gym-status")).to_contain_text("3 moves practiced")
        self.act("g1finish", fast=True)
        self.assertEqual(self.saved()["counts"]["gym"], 6)
        self.act("g1again", fast=True)
        self.act("g1mode:guided", fast=True)
        self.act("g1auto", fast=True)
        self.act("go:world", fast=True)
        self.page.clock.run_for(5000)
        self.assertEqual(self.saved()["counts"]["gym"], 6)

    def test_gym_meet_timing_medals_and_restart(self):
        self.go("gym")
        expect(self.control("g1mode:meet")).to_have_attribute("aria-pressed", "true")
        expect(self.page.locator("#gym-arena .gym-scoreboard")).to_contain_text("Personal best")
        actor = self.page.locator("[data-gym-athlete]")
        expect(actor.locator("[data-gym-neck]")).to_have_count(1)
        expect(actor.locator("image")).to_have_attribute("href", "./assets/art/rori.webp")
        self.act("g1cast")
        expect(actor.locator("image")).to_have_attribute("href", "./aisy.webp")
        self.act("g1mode:meet")
        self.page.clock.pause_at(self.page.evaluate("Date.now()") + 500)
        self.act("g1meet", fast=True)
        self.page.clock.run_for(850)
        expect(self.page.locator("[data-gym-signal]")).to_have_text("Now!")
        self.act("g1beat", fast=True)
        self.page.clock.run_for(1120 + 1060)
        self.act("g1beat", fast=True)
        expect(self.page.locator(".gym-combo")).to_contain_text("×2 streak")
        expect(self.page.locator("[data-gym-hit]")).to_contain_text("PERFECT +100")
        self.page.clock.run_for(870 + 950)
        self.act("g1beat", fast=True)
        self.page.clock.run_for(900)
        expect(self.page.locator(".gym-meet-result")).to_contain_text("Gold medal")
        expect(self.page.locator(".gym-meet-result")).to_contain_text("300 points")
        self.assertEqual(self.saved()["counts"]["gymMeetBest_floor"], 300)
        self.assertEqual(self.saved()["counts"]["gym"], 1)

        self.act("g1station:beam", fast=True)
        expect(self.page.locator(".gym-scoreboard")).not_to_contain_text("300 🥇")
        self.act("g1meet", fast=True)
        self.act("g1beat", fast=True)
        expect(self.page.locator(".gym-meet-status")).to_contain_text("A little early")
        self.page.clock.run_for(1000 + 1850)
        expect(self.page.locator(".gym-meet-status")).to_contain_text("Missed the cue")
        self.act("g1stopmeet", fast=True)
        self.page.clock.run_for(6000)
        self.assertEqual(self.saved()["counts"]["gym"], 1)
        self.page.reload()
        self.go("gym")
        self.act("g1mode:meet")
        expect(self.page.locator(".gym-scoreboard")).to_contain_text("300 🥇")

    def test_all_recipes_and_decorating(self):
        for recipe in ["vanilla", "chocolate", "cookie", "chip", "berry", "birthday"]:
            with self.subTest(recipe=recipe):
                self.go("bakery")
                if self.control("c51new").count():
                    self.act("c51new", fast=True)
                self.act(f"c51recipe:{recipe}", fast=True)
                for ingredient in self.actions("c51add:"):
                    self.act(ingredient, fast=True)
                for _ in range(8):
                    self.act("c51stir", fast=True)
                for action in ["c51pour", "c51load"]:
                    self.act(action, fast=True)
                self.page.clock.run_for(5100)
                self.act("c51take", fast=True)
                self.act("c51serve", fast=True)
                expect(self.control("c51new")).to_be_visible()

    def test_all_expeditions(self):
        cases = json.loads(subprocess.check_output(
            ["node", "-e", (ROOT / "src/expedition-cases.js").read_text()
             + "\nconsole.log(JSON.stringify(expeditionCases()))"], text=True
        ))
        self.go("island")
        for site, case in cases.items():
            self.act(f"i8visit:{site}", fast=True)
            for index, room in enumerate(case["rooms"]):
                with self.subTest(site=site, room=room["name"]):
                    self.act(f"i8room:{index}", fast=True)
                    expect(self.page.locator("h1")).to_have_text(room["name"])
                    for object_index in range(6):
                        if object_index == 3:
                            self.act("i8angle:1", fast=True)
                        self.act(f"i8object:{object_index}", fast=True)
                        self.act("closemodal", fast=True)
                    for choice in room["answer"]:
                        self.act(f"i8answer:{choice}", fast=True)
                    if len(room["answer"]) > 1:
                        self.act("i8check", fast=True)
                    self.assertEqual(self.saved()["counts"].get(f"i8room_{site}_{index}"), 1)
                    self.act("i8destination", fast=True)
            self.act("i8map", fast=True)
        self.assertEqual(self.saved()["counts"]["island8Expedition"], 7)
        self.act("i8build")
        self.act("v4build:tree")
        self.act("v4plot:0")
        self.assertEqual(self.saved()["island"][0], "tree")

    def test_arcade_games(self):
        for game in ["claw", "darts", "pool", "gem", "dash", "trail", "memory", "bubble", "rhythm"]:
            with self.subTest(game=game):
                self.go("arcade")
                self.act("a9buddy:1")
                self.act(f"a9walk:{game}")
                self.act(f"a9play:{game}")
                start = f"v3start:{game}"
                if self.control(start).count():
                    self.act(start)
                action = {
                    "claw": "a9drop", "darts": "a9throw", "pool": "a9shoot", "gem": "v2gemhint",
                    "dash": "v2dash:1200", "trail": None, "memory": "flip:0", "bubble": None,
                    "rhythm": "rhythmtap",
                }[game]
                if action:
                    self.act(action)
                self.page.clock.run_for(1700)
                if game == "claw":
                    self.assertTrue(any(key.startswith("prize9_") for key in self.saved()["counts"]))
                self.assertEqual(self.errors, [])

    def test_friends_forest_and_messages(self):
        self.go("club")
        self.act("v2buddy:Aisy")
        self.act("v2club:art")
        self.act("v2color:2")
        self.act("v2paint:0")
        self.act("v2artsave")
        self.assertGreaterEqual(self.saved()["counts"]["artist"], 1)
        self.go("club")
        self.act("v2club:trail")
        expect(self.page.locator("#playzone")).to_contain_text("Treasure")
        self.go("mystery")
        self.act("v2forest:start")
        expect(self.page.locator("#playzone")).to_contain_text("Enchanted Forest")
        self.go("messages")
        self.act("read:hello")
        self.assertIn("hello", self.saved()["read"])

    def test_mouse_drag_keyboard_and_previous_save(self):
        desktop = self.browser.new_context(viewport={"width": 1280, "height": 850})
        self.addCleanup(desktop.close)
        self.page = desktop.new_page()
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.goto(self.url)
        original = self.saved()
        original.update({"coins": 345, "xp": 147, "outfit": "christmas", "shoes": "pinkboots"})
        original["counts"].update({"i8room_beach_0": 1, "prize9_arcBow": 1, "f7a_outfit": 3})
        self.page.evaluate(
            "([key, value]) => localStorage.setItem(key, JSON.stringify(value))",
            [SAVE_KEY, original],
        )
        self.page.reload()
        self.assertEqual(self.saved()["coins"], 345)
        self.assertEqual(self.saved()["counts"]["i8room_beach_0"], 1)

        aisy = self.control("person:Aisy")
        aisy.focus()
        self.page.keyboard.press("Enter")
        expect(self.page.get_by_role("dialog")).to_be_visible()
        self.page.keyboard.press("Escape")
        expect(aisy).to_be_focused()

        self.go("fashion")
        expect(self.page.locator(".f7model")).to_have_attribute(
            "aria-label", "Full body Rori wearing Red holiday dress, with selected shoes and accessories"
        )
        item = self.control("f7wear:outfit:rainbow")
        item.scroll_into_view_if_needed()
        item_box = item.bounding_box()
        stage = self.page.locator("#f7stage").bounding_box()
        mouse = self.page.mouse
        mouse.move(item_box["x"] + item_box["width"] / 2, item_box["y"] + item_box["height"] / 2)
        mouse.down()
        mouse.move(stage["x"] + stage["width"] / 2, stage["y"] + stage["height"] / 2, steps=12)
        mouse.up()
        self.assertEqual(self.saved()["outfit"], "rainbow")
        self.act("f7cast")
        expect(self.page.locator(".f7model")).to_have_attribute(
            "aria-label", "Full body Aisy wearing Cloud pajamas, with selected shoes and accessories"
        )

    def solve_maze(self):
        def walk_to(target):
            board = self.page.locator(".maze-cell")
            position = int(self.page.locator(".maze-cell.player").get_attribute("data-act").split(":")[1])
            queue = [(position, [])]
            visited = {position}
            for current, path in queue:
                if current == target:
                    for step in path:
                        self.act(f"v2maze:{step}", fast=True)
                    return
                for next_step in [current - 7, current + 7, current - 1, current + 1]:
                    if not 0 <= next_step < 49 or next_step in visited:
                        continue
                    if abs(current % 7 - next_step % 7) + abs(current // 7 - next_step // 7) != 1:
                        continue
                    if board.nth(next_step).is_enabled():
                        visited.add(next_step)
                        queue.append((next_step, path + [next_step]))
            self.fail(f"No path from {position} to {target}")

        treasures = self.page.get_by_role("button", name="Treasure", exact=True)
        while treasures.count():
            walk_to(int(treasures.first.get_attribute("data-act").split(":")[1]))
        walk_to(40)

    def test_arcade_completion_and_wardrobe_prize(self):
        def launch(game):
            self.go("arcade")
            self.act(f"a9launch:{game}", fast=True)
            if self.control(f"v3start:{game}").count():
                self.act(f"v3start:{game}", fast=True)

        launch("claw")
        for slot, prize in enumerate(["arcBow", "arcPurse", "arcNeck", "arcRing", "arcWrist"]):
            self.act(f"a9aim:{slot}", fast=True)
            self.act("a9drop", fast=True)
            self.page.clock.run_for(1600)
            self.assertEqual(self.saved()["counts"].get(f"prize9_{prize}"), 1)
        self.go("fashion")
        self.act("f7tab:hair")
        self.act("f7wear:hair:arcBow")
        expect(self.control("f7wear:hair:arcBow")).to_contain_text("Wearing")

        launch("trail")
        self.solve_maze()
        self.assertGreaterEqual(self.saved()["counts"]["treasure"], 1)

        launch("memory")
        pairs = {}
        for index in range(12):
            self.act(f"flip:{index}", fast=True)
            value = self.control(f"flip:{index}").inner_text()
            pairs.setdefault(value, []).append(index)
            if index % 2:
                self.page.clock.run_for(1000)
        for pair in pairs.values():
            self.assertEqual(len(pair), 2)
            for index in pair:
                if self.control(f"flip:{index}").is_enabled():
                    self.act(f"flip:{index}", fast=True)
            self.page.clock.run_for(1000)
        expect(self.page.locator("#arcgame")).to_contain_text("6/6 pairs")

        launch("bubble")
        for _ in range(4):
            self.page.clock.run_for(550)
            if self.control("pop").count():
                self.act("pop", fast=True)
        self.page.clock.run_for(21000)
        expect(self.page.locator("#arcgame")).to_contain_text("Play again")

        launch("dash")
        self.act("v2dash:750", fast=True)
        self.act("v2lane:0", fast=True)
        self.page.clock.run_for(28000)
        self.assertGreaterEqual(self.saved()["counts"]["skydash"], 1)

        launch("darts")
        for _ in range(6):
            self.act("a9throw", fast=True)
            self.page.clock.run_for(1700)
        expect(self.control("a9play:darts")).to_be_visible()

    def test_parent_backup_and_offline(self):
        self.go("settings")
        self.act("parentopen")
        self.page.locator("#pininput").fill("1234")
        self.page.locator("#pinform button[type=submit]").click()
        self.page.locator("#mt").fill("Find a leaf")
        self.page.locator("#md").fill("Look outside")
        self.page.locator("#missionform button").click()
        self.page.locator("#nt").fill("Have fun, Rori")
        self.page.locator("#noteform button").click()
        self.go("quests")
        self.act(self.actions("done:")[0])
        self.go("settings")
        self.act("parentopen")
        self.page.locator("#pininput").fill("1234")
        self.page.locator("#pinform button[type=submit]").click()
        self.act(self.actions("approve:")[0])
        self.act("parentlock")
        with self.page.expect_download() as download:
            self.act("export")
        backup = json.loads(Path(download.value.path()).read_text())
        backup["state"]["outfit"] = "pajamas"
        self.page.locator("#importfile").set_input_files({
            "name": "backup.json", "mimeType": "application/json", "buffer": json.dumps(backup).encode()
        })
        self.page.locator("#restorebtn").click()
        self.assertEqual(self.saved()["outfit"], "pajamas")
        self.assertEqual(self.saved()["custom"][0]["status"], "approved")
        self.page.evaluate("navigator.serviceWorker.ready")
        self.page.wait_for_function("navigator.serviceWorker.controller !== null")
        # Cut access to the game server so both browser engines still run
        # their normal navigation and service-worker fetch paths.
        self.addCleanup(setattr, self.server, "offline", False)
        self.server.offline = True
        self.page.reload()
        self.go("fashion")
        expect(self.page.locator(".f7model")).to_have_attribute(
            "aria-label", "Full body Rori wearing Cloud pajamas, with selected shoes and accessories"
        )
        self.act("f7cast")
        expect(self.page.locator(".character-switch img")).to_have_js_property("complete", True)
        self.assertGreater(self.page.locator(".character-switch img").evaluate("img => img.naturalWidth"), 0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
