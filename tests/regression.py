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
            "pets": "Dog Salon", "house": "Playhouse", "bakery": "Bakery",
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

    def test_music_studio(self):
        self.go("house")
        self.act("v4room:musicroom")
        self.act("m12open")
        def tap(action):
            self.act("m12" + action, fast=True)

        self.assertTrue(self.page.locator(".music").evaluate("el => el.scrollWidth <= el.clientWidth"))
        tap("sound")
        tap("example")
        tap("stop")
        tap("cell:0:0")
        tap("cell:0:4")
        expect(self.page.locator("#music-coach")).to_contain_text("You did it")
        for _ in range(5):
            tap("next")
        for key in [0, 2, 4]:
            tap("key:" + str(key))
            tap("cell:4:0")
        expect(self.page.locator("#music-coach")).to_contain_text("You did it")
        tap("live")
        self.page.keyboard.press("k")
        tap("stop")
        self.assertTrue(any(mask & 128 for mask in self.saved()["music"][0]["parts"][0][4]))
        tap("tab:1")
        self.page.locator('[data-mix="pitch:4"]').press("End")
        tap("echo:4")
        tap("tab:3")
        self.page.locator("#music-name").fill("Sparkles")
        tap("copy:1")
        tap("append:1")
        tap("append:0")
        tap("tab:0")
        tap("cell:1:2")
        tap("next")
        tap("next")
        expect(self.page.locator("#music-coach")).to_contain_text("You did it")
        tap("tab:3")
        with self.page.expect_download() as download:
            tap("export")
        data = download.value.path().read_bytes()
        self.assertEqual(data[:4], b"RIFF")
        self.assertGreater(len(data), 7 * 44100 * 2)
        self.assertTrue(any(data[44:]))
        tap("close")
        self.page.reload()
        self.go("house")
        self.act("v4room:musicroom", fast=True)
        tap("open")
        song = self.saved()["music"][0]
        self.assertEqual(song["name"], "Sparkles")
        self.assertEqual(song["order"], [0, 1, 0])
        self.assertEqual(song["mix"][4]["pitch"], 12)
        self.assertTrue(song["mix"][4]["echo"])
        self.assertEqual(song["parts"][0][1][2], 0)
        self.assertEqual(song["parts"][1][1][2], 1)

    def test_music_microphone_cleanup(self):
        self.page.evaluate("""() => {
            window.mics = [];
            Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {value: async () => {
                const audio = new AudioContext();
                const stream = audio.createMediaStreamDestination().stream;
                window.mics.push(stream);
                return stream;
            }});
        }""")
        self.go("house")
        self.act("v4room:musicroom")
        self.act("m12open")
        self.act("m12sound", fast=True)
        self.act("m12tab:2", fast=True)
        self.act("m12scope:1", fast=True)
        self.assertEqual(self.page.evaluate("mics.length"), 0)
        self.act("m12record", fast=True)
        expect(self.page.locator("#music-message")).to_contain_text("Get ready")
        self.act("m12cancel", fast=True)
        self.assertFalse(self.page.evaluate("mics[0].active"))
        self.act("m12record", fast=True)
        self.page.keyboard.press("Escape")
        self.assertFalse(self.page.evaluate("mics[1].active"))
        self.assertNotIn("voice", self.saved()["music"][0])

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
        self.act("h6open:floor")
        self.act("h6finish:floor:tile", fast=True)
        self.act("h6apply:floor", fast=True)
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

    def test_playhouse_floor_wallpaper_paint_and_pictures(self):
        self.go("house")
        self.act("v4room:bedroom")
        scene = self.page.locator("#room4")
        room_color = scene.locator('[data-finish-part="paint"]')
        self.act("h6open:paint")
        expect(self.page.get_by_role("dialog")).to_have_attribute("aria-label", "Room color")
        self.assertGreaterEqual(self.page.locator(".finish-swatch").count(), 8)
        self.act("h6finish:paint:sea", fast=True)
        expect(room_color).to_have_attribute("fill", "url(#rv3wall)")
        expect(self.page.locator('#finish-preview [data-finish-part="paint"]')).to_have_attribute("fill", "#87aecd")
        self.act("closemodal", fast=True)
        expect(room_color).to_have_attribute("fill", "url(#rv3wall)")
        self.act("h6open:floor")
        expect(self.page.get_by_role("dialog")).to_have_attribute("aria-label", "Floor")
        self.assertGreaterEqual(self.page.locator(".finish-swatch").count(), 7)
        self.act("h6finish:floor:oak", fast=True)
        expect(scene.locator('[data-finish-part="floor"]')).to_have_attribute("fill", "url(#rv3floor)")
        self.act("closemodal", fast=True)
        for tab, choice in [("floor", "oak"), ("floor", "tile"), ("floor", "carpet"),
                            ("paint", "sage"), ("paper", "fern"), ("left", "orbit"), ("right", "coast")]:
            self.act(f"h6open:{tab}", fast=True)
            self.act(f"h6finish:{tab}:{choice}", fast=True)
            expect(self.control(f"h6finish:{tab}:{choice}")).to_have_attribute("aria-pressed", "true")
            self.act(f"h6apply:{tab}", fast=True)
        expect(scene.locator('[data-finish-part="floor"]')).to_have_attribute("fill", "url(#room-material)")
        expect(scene.locator('[data-finish-part="paper"]')).to_have_attribute("fill", "url(#room-paper)")
        expect(scene.locator('[data-finish-part="paint"]')).to_have_attribute("fill", "#a9c4ae")
        expect(scene.locator('[data-finish-part="left"]')).to_have_count(1)
        expect(scene.locator('[data-finish-part="right"]')).to_have_count(1)
        self.act("v4undo", fast=True)
        expect(scene.locator('[data-finish-part="right"]')).to_have_count(0)
        self.act("h6open:paint", fast=True)
        self.page.locator("#finish-custom-paint").fill("#3f5c75")
        expect(room_color).to_have_attribute("fill", "#a9c4ae")
        self.act("h6apply:paint", fast=True)
        expect(scene.locator('[data-finish-part="paint"]')).to_have_attribute("fill", "#3f5c75")
        self.act("v4room:bathroom")
        expect(scene.locator('[data-finish-part="floor"]')).to_have_attribute("fill", "url(#rv3floor)")
        self.page.reload()
        self.go("house")
        self.act("v4room:bedroom")
        expect(scene.locator('[data-finish-part="paint"]')).to_have_attribute("fill", "#3f5c75")
        expect(scene.locator('[data-finish-part="left"]')).to_have_count(1)
        self.assertEqual(self.saved()["studio3"]["rooms"]["bedroom"]["finishes"],
                         {"floor": "carpet", "paint": "#3f5c75", "paper": "fern", "left": "orbit"})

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
        self.assertEqual(form.locator("select").count(), 0)
        self.assertEqual(form.locator(".doll-color").count(), 6)
        attributes = {}
        groups = {
            "face": ["skin", "face", "eyes", "eyeColor", "expression", "freckles"],
            "hair": ["hair", "hairColor", "accessory"],
            "body": ["build", "height"],
            "style": ["outfit", "top", "bottom", "shoes", "shoeColor"],
        }
        for tab, fields in groups.items():
            self.act(f"h5tab:{tab}", fast=True)
            for field in fields:
                self.act(f"h5field:{field}", fast=True)
                value = form.locator(".doll-tile").count() - 1
                attributes[field] = value
                self.act(f"h5pick:{field}:{value}", fast=True)
                expect(self.control(f"h5pick:{field}:{value}")).to_have_attribute("aria-pressed", "true")
        self.assertEqual(len(attributes), 16)
        self.assertNotEqual(preview.inner_html(), preview_before)
        form.get_by_role("button", name="Add to room").click()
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
        self.act("h5tab:style", fast=True)
        self.act("h5pick:outfit:2", fast=True)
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
        self.act("c7dog:Thor")
        for bowl in ["food", "water"]:
            self.act(f"c7bowl:{bowl}")
            self.act(f"c7bowl:{bowl}")
        self.assertEqual(self.saved()["pets"]["Thor"]["water"], 100)
        self.assertLess(self.saved()["pets"]["Lily"]["water"], 100)
        self.act("c7tab:groom")
        pad = self.page.locator("[data-salon-pad]")
        expect(pad.get_by_role("group", name="Thor, full body")).to_be_visible()
        first = pad.locator("[data-salon-zone]").first
        first.click()
        expect(first).to_have_attribute("aria-valuenow", "0")
        for station in ["brush", "wash", "rinse", "dry"]:
            expect(pad).to_have_attribute("data-station", station)
            if station == "rinse":
                expect(pad.locator("[data-salon-suds]").first).to_have_attribute("opacity", "1")
            for section in range(3):
                region = pad.locator(f'[data-salon-zone="{section}"]')
                region.scroll_into_view_if_needed()
                rect = region.bounding_box()
                start = rect["x"] + rect["width"] * .14
                end = rect["x"] + rect["width"] * .86
                y = rect["y"] + rect["height"] / 2
                self.page.mouse.move(start, y)
                self.page.mouse.down()
                for stroke in range(10):
                    self.page.mouse.move(end if stroke % 2 == 0 else start, y)
                self.page.mouse.up()
                if section < 2:
                    expect(region).to_have_attribute("aria-valuenow", "100")
        expect(self.page.get_by_role("heading", name="Coat finished")).to_be_visible()
        self.assertEqual(self.saved()["pets"]["Thor"]["clean"], 100)
        self.act("c7tab:treats")
        self.act("c7treat:biscuit")
        self.act("c7tab:beds")
        self.act("c7bed:Thor")
        self.assertEqual(self.saved()["counts"]["salonRest_Thor"], 1)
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

    def bake(self, recipe):
        def tap(action):
            self.act(action, fast=True)

        tap(f"c51recipe:{recipe}")
        measures = {"flour": 2, "butter": 0, "cocoa": 0, "egg": 4, "vanilla": 3, "powder": 3}
        for ingredient in self.actions("c51add:"):
            key = ingredient.split(":")[1]
            if recipe == "vanilla" and key == "flour":
                self.control(ingredient).drag_to(self.page.locator("#c51bowl"))
            else:
                tap(ingredient)
            if key == "egg":
                tap("c51crack")
            if key == "flour":
                tap("c51measure:flour:0")
                self.assertEqual(self.saved()["cooking51"]["added"], [])
            tap(f"c51measure:{key}:{measures.get(key, 1)}")
        for i in range(8):
            if i == 4:
                tap("c51scrape")
            tap("c51stir")
        cake = recipe in ["berry", "birthday"]
        for i in range(3 if cake else 6):
            tap("c51pour")
            if i == 0 and recipe == "berry":
                self.page.reload()
                self.go("bakery")
                self.assertEqual(self.saved()["cooking51"]["portions"], 1)
        tap("c51load")
        self.assertEqual(self.saved()["cooking51"]["step"], "load")
        for _ in range(1 if cake else 3 if recipe in ["cookie", "chip"] else 2):
            tap("c51heat:up")
        tap("c51load")
        self.page.clock.run_for(5100)
        tap("c51take")
        if recipe == "vanilla":
            tray = self.page.locator("#c51tray")
            tray.scroll_into_view_if_needed()
            box = tray.bounding_box()
            y = box["y"] + box["height"] / 2
            self.page.mouse.move(box["x"] + box["width"] * .2, y)
            self.page.mouse.down()
            for fraction in [.8, .2, .8]:
                self.page.mouse.move(box["x"] + box["width"] * fraction, y)
            self.page.mouse.up()
            expect(self.control("c51serve")).to_be_visible()
        else:
            for _ in range(3):
                tap("c51fan")

    def test_all_recipes_and_decorating(self):
        for recipe in ["vanilla", "chocolate", "cookie", "chip", "berry", "birthday"]:
            with self.subTest(recipe=recipe):
                self.go("bakery")
                if self.control("c51new").count():
                    self.act("c51new", fast=True)
                self.bake(recipe)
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

    def aim_claw(self, prize):
        target = self.page.locator(f'#claw-field [data-prize="{prize}"]').first
        target.scroll_into_view_if_needed()
        box = target.bounding_box()
        self.page.touchscreen.tap(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)

    def timed_claw_drop(self):
        self.page.wait_for_function("""() => {
            const gauge = document.querySelector('#claw-gauge');
            const grip = parseFloat(gauge.style.getPropertyValue('--grip'));
            if (gauge.dataset.aim !== 'ready' || Math.abs(grip - 50) > 6) return false;
            document.querySelector('[data-act="a9drop"]').click();
            return true;
        }""")
        self.page.clock.run_for(1200)

    def test_rhythm_tracks_timing_touch_and_keyboard(self):
        self.go("arcade")
        self.page.clock.pause_at(self.page.evaluate("Date.now()") + 150)
        self.act("a9launch:rhythm", fast=True)
        self.page.clock.run_for(700)
        expect(self.page.locator(".rhythm-note:visible").first).to_have_text("★")
        expect(self.page.locator("#rhcount")).to_have_text("0 / 12")
        self.page.clock.run_for(800)
        pad = self.control("r10tap:1").bounding_box()
        self.page.touchscreen.tap(pad["x"] + pad["width"] / 2, pad["y"] + pad["height"] * .7)
        expect(self.page.locator("#rhnotice")).to_have_text("Perfect")
        self.page.clock.run_for(575)
        self.page.keyboard.press("d")
        expect(self.page.locator("#rhnotice")).to_have_text("Wrong lane")
        self.page.clock.run_for(6425)
        expect(self.page.locator(".rhythm-results")).to_contain_text("1/12")
        self.assertEqual(self.saved()["counts"]["rhythmScore_pulse"], 100)

        self.act("r10lobby:pulse", fast=True)
        self.act("r10play:syncopation", fast=True)
        chart = [(0,"d"),(1,"k"),(1.5,"f"),(2,"j"),(3,"d"),(3.75,"j"),(4.5,"k"),(5,"f"),
                 (6,"j"),(6.5,"d"),(7,"k"),(7.75,"f"),(8.5,"d"),(9,"j"),(10,"f"),(10.5,"k")]
        self.page.clock.run_for(1500)
        previous = 0
        for beat, key in chart:
            if beat > previous:
                self.page.clock.run_for(int((beat - previous) * 480))
            self.page.keyboard.press(key)
            previous = beat
        self.page.clock.run_for(500)
        expect(self.page.locator(".rhythm-stage h2")).to_have_text("Full clear")
        self.assertEqual(self.saved()["counts"]["circuit_best_rhythm"], 16)
        self.assertEqual(self.saved()["counts"]["rhythmScore_syncopation"], 2200)
        self.act("r10play:syncopation", fast=True)
        self.act("v2arcback", fast=True)
        self.page.clock.run_for(7500)
        self.assertEqual(self.saved()["counts"]["rhythmScore_syncopation"], 2200)

    def test_arcade_advanced_rules(self):
        self.go("arcade")
        self.act("a9launch:pool", fast=True)
        numbers = self.page.locator("#a9pool g[id^=a9ball] text").all_text_contents()
        self.assertEqual(sorted(map(int, numbers)), list(range(1, 16)))
        self.assertEqual(self.page.locator("#a9pool g[id^=a9ball] path").count(), 7)
        line = self.page.locator("#a9line")
        initial_guide = line.get_attribute("d")
        self.page.locator("#a9pool").evaluate("""board => {
            const point = board.createSVGPoint();
            point.x = 145;
            point.y = 40;
            const client = point.matrixTransform(board.getScreenCTM());
            board.dispatchEvent(new PointerEvent('pointerdown', {bubbles:true, clientX:client.x, clientY:client.y}));
        }""")
        self.assertNotEqual(line.get_attribute("d"), initial_guide)
        self.assertEqual(line.get_attribute("d").count("L"), 2)
        self.act("a9shoot", fast=True)
        expect(self.page.locator("#a9guide")).to_have_attribute("visibility", "hidden")

        self.go("arcade")
        self.act("a9launch:darts", fast=True)
        expect(self.page.locator("#a9dart text")).to_have_count(20)
        numbers = self.page.locator("#a9dart text").all_text_contents()
        self.assertEqual(set(map(int, numbers)), set(range(1, 21)))
        aim = self.page.locator("#a9cross")
        positions = []
        for _ in range(9):
            self.page.clock.run_for(650)
            positions.append(tuple(map(float, re.findall(r"[-+]?\d+(?:\.\d+)?", aim.get_attribute("transform")))))
        self.assertGreater(max(x for x, y in positions) - min(x for x, y in positions), 170)
        self.assertGreater(max(y for x, y in positions) - min(y for x, y in positions), 170)
        featured = self.page.get_by_text(re.compile(r"^Featured sector \d+$"))
        original = featured.inner_text()
        self.act("a9throw", fast=True)
        self.page.clock.run_for(1250)
        self.assertNotEqual(featured.inner_text(), original)

        self.go("arcade")
        self.act("a9launch:memory", fast=True)
        self.act("k10deck:4x5", fast=True)
        expect(self.page.locator(".memory button")).to_have_count(20)
        self.act("k10peek", fast=True)
        expect(self.page.locator(".memory .open")).to_have_count(20)
        self.page.clock.run_for(2300)
        expect(self.page.locator(".memory .open")).to_have_count(0)
        expect(self.control("k10peek")).to_be_disabled()

        self.go("arcade")
        self.page.clock.pause_at(self.page.evaluate("Date.now()") + 120)
        self.act("a9launch:dash", fast=True)
        board = self.page.locator("#dashboard")
        shield = board.locator('[data-sky="shield"]').last
        lightning = board.locator('[data-sky="lightning"]').last
        expect(lightning).to_be_visible()
        for step in range(5):
            row = board.locator(".dash-cell").nth(12)
            for lane in range(3):
                cell = board.locator(".dash-cell").nth(12 + lane)
                if cell.get_attribute("data-sky") == ("shield" if step == 2 else "star"):
                    row = cell
                    break
            row.evaluate("(cell) => cell.click()")
            self.page.clock.run_for(750)
            if step == 2:
                expect(self.page.locator("#dashstatus")).to_contain_text("Shield active")
        expect(shield).to_be_visible()

    def test_memory_board_sizes_and_themes(self):
        self.go("arcade")
        self.act("a9launch:memory", fast=True)
        board = self.page.locator(".memory")
        for size, cards in [("4x4", 16), ("4x5", 20), ("6x6", 36), ("8x8", 64), ("10x10", 100)]:
            self.act(f"k10deck:{size}", fast=True)
            expect(board.locator("button")).to_have_count(cards)
        for theme in ["quest", "animals", "food", "icons"]:
            self.act(f"k10theme:{theme}", fast=True)
            expect(self.page.locator(".memory-stage")).to_have_attribute("data-theme", theme)
            expect(board.locator("button")).to_have_count(100)
        self.page.set_viewport_size({"width": 320, "height": 568})
        tile = board.locator("button").first
        self.assertGreaterEqual(tile.bounding_box()["width"], 20)
        self.act("k10zoom", fast=True)
        self.assertGreaterEqual(tile.bounding_box()["width"], 40)
        self.assertEqual(self.page.evaluate("document.documentElement.scrollWidth"), 320)
        self.act("k10peek", fast=True)
        expect(board.locator(".open")).to_have_count(100)
        pictures = board.locator(".memory-art").all_text_contents()
        self.assertEqual(len(set(pictures)), 50)
        self.assertTrue(all(pictures.count(picture) == 2 for picture in set(pictures)))
        self.page.clock.run_for(5300)
        expect(board.locator(".open")).to_have_count(0)
        self.act("flip:0")
        expect(board.locator(".open")).to_have_count(1)

    def test_arcade_music_studio(self):
        self.go("arcade")
        self.act("a9buddy:1")
        for selector in [".a9station", ".a9-game-link"]:
            self.page.locator(f'{selector}[data-act="a9launch:studio"]').click()
            expect(self.page.locator("dialog.music")).to_be_visible()
            self.act("m12cell:0:0")
            self.act("m12close")
            expect(self.control("a9buddy:1")).to_have_attribute("aria-pressed", "true")
        self.go("house")
        self.act("v4room:musicroom")
        self.act("m12open")
        expect(self.control("m12cell:0:0")).to_have_attribute("aria-pressed", "false")

    def test_arcade_games(self):
        for game in ["claw", "darts", "pool", "gem", "dash", "trail", "memory", "bubble", "rhythm"]:
            with self.subTest(game=game):
                self.go("arcade")
                self.act("a9buddy:1")
                machine = self.page.locator(f'.a9station[data-act="a9launch:{game}"]')
                machine.click()
                self.assertEqual(self.page.locator(".a9-game-list").count(), 0)
                action = {
                    "claw": None, "darts": "a9throw", "pool": "a9shoot", "gem": "v2gemhint",
                    "dash": "v2lane:0", "trail": None, "memory": "flip:0", "bubble": None,
                    "rhythm": "r10tap:0",
                }[game]
                if action:
                    self.act(action)
                self.page.clock.run_for(1700)
                if game == "claw":
                    self.aim_claw("arcNeck")
                    self.timed_claw_drop()
                    self.assertEqual(self.saved()["counts"].get("prize9_arcNeck"), 1)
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
        board = self.page.locator(".trail-board")
        self.assertGreater(board.locator(".fog").count(), 60)
        self.assertEqual(board.get_by_role("button", name="Treasure", exact=True).count(), 0)
        self.assertEqual(board.get_by_role("button", name="Exit", exact=True).count(), 0)
        result = self.page.evaluate("""() => {
            const current = () => document.querySelector('.trail-board');
            const at = () => current()?.querySelector('.player')?.dataset.act;
            const visited = new Set([at()]);
            const stack = [at()];
            const steps = [];
            function move(action) {
                current().querySelector('[data-act="' + action + '"]').click();
                steps.push(action);
            }
            while (current() && stack.length && steps.length < 250) {
                const fresh = [...current().querySelectorAll('.next')].find(el => !visited.has(el.dataset.act));
                if (fresh) {
                    const action = fresh.dataset.act;
                    visited.add(action);
                    stack.push(action);
                    move(action);
                } else {
                    stack.pop();
                    if (stack.length) move(stack.at(-1));
                }
            }
            if (current()) {
                const tiles = [...current().querySelectorAll('.maze-cell:not(.wall):not(.fog)')];
                const cells = new Set(tiles.map(tile => +tile.dataset.act.split(':')[1]));
                const start = +at().split(':')[1];
                const exit = +tiles.find(tile => tile.ariaLabel === 'Exit').dataset.act.split(':')[1];
                const width = +current().style.getPropertyValue('--maze-size');
                const queue = [[start, []]];
                const explored = new Set([start]);
                for (const [position, path] of queue) {
                    if (position === exit) {
                        for (const step of path) move('v2maze:' + step);
                        break;
                    }
                    for (const next of [position - width, position + width, position - 1, position + 1]) {
                        if (!cells.has(next) || explored.has(next)
                            || Math.abs(next % width - position % width) + Math.abs(Math.floor(next / width) - Math.floor(position / width)) !== 1) continue;
                        explored.add(next);
                        queue.push([next, [...path, next]]);
                    }
                }
            }
            return { steps: steps.length, complete: !current() };
        }""")
        self.assertTrue(result["complete"], result)
        self.assertGreater(result["steps"], 12)

    def test_circuit_deduction_and_replayable_records(self):
        self.go("world")
        self.act("go:circuit")
        expect(self.page.locator("h1")).to_have_text("Challenge Circuit")
        self.assertEqual(self.page.locator(".circuit-card").count(), 15)
        self.act("c8go:island")
        for index, answer in enumerate([[0, 1, 3, 2], [1, 3, 0, 2], [0, 1, 3, 2]]):
            self.act(f"c8level:{index}", fast=True)
            for choice in answer:
                self.act(f"c8pick:{choice}", fast=True)
            self.act("c8check", fast=True)
            expect(self.page.get_by_role("status").filter(has_text="Case closed.")).to_be_visible()
        self.assertEqual(self.saved()["counts"]["circuit_best_island"], 3)
        self.go("world")
        self.act("go:circuit")
        self.act("c8go:forest")
        patterns = ["0010001110111110010000100", "1000101010001000101010001", "0111011011110111111101010"]
        for index, pixels in enumerate(patterns):
            self.act(f"c8level:{index}", fast=True)
            for cell, value in enumerate(pixels):
                if value == "1":
                    self.act(f"c8cell:{cell}", fast=True)
            self.act("c8check", fast=True)
            expect(self.page.get_by_role("status").filter(has_text="Signal decoded.")).to_be_visible()
        self.page.reload()
        self.act("go:circuit")
        self.assertEqual(self.saved()["counts"]["circuit_best_forest"], 3)
        expect(self.page.locator(".circuit-progress")).to_contain_text("2 of 15 challenges cleared")

    def test_circuit_creative_briefs(self):
        self.go("world")
        self.act("go:circuit")
        self.act("c8go:fashion")
        for category, item in [("top", "tee"), ("outer", "denim"), ("hair", "bow"), ("bag", "tote")]:
            self.act(f"f7tab:{category}", fast=True)
            self.act(f"f7wear:{category}:{item}", fast=True)
        self.act("f7show", fast=True)
        self.assertEqual(self.saved()["counts"]["circuit_best_fashion"], 3)

        self.go("world")
        self.act("go:circuit")
        self.act("c8go:loft")
        self.act("h5create")
        self.page.locator("#playhouse-doll-form input[name=name]").fill("Stage Manager")
        self.page.get_by_role("button", name="Add to room").click()
        keyboard = next(item for item in self.saved()["studio3"]["rooms"]["musicroom"]["items"] if item["id"] == "keyboard")
        self.act(f'v4select:f_{keyboard["uid"]}', fast=True)
        self.page.locator("#room4").evaluate("""scene => {
            const r = scene.getBoundingClientRect();
            scene.dispatchEvent(new MouseEvent('click', {bubbles:true, clientX:r.left+r.width*.27, clientY:r.top+r.height*.77}));
        }""")
        self.act("c8loft", fast=True)
        self.assertEqual(self.saved()["counts"]["circuit_best_loft"], 4)

        self.go("world")
        self.act("go:circuit")
        self.act("c8go:pixel", fast=True)
        for color, cells in [(1, range(8)), (2, [8,9,14,15]), (3, [10,11,12,13])]:
            self.act(f"v2color:{color}", fast=True)
            for cell in cells:
                self.act(f"v2paint:{cell}", fast=True)
        self.act("v2artsave", fast=True)
        self.assertEqual(self.saved()["counts"]["circuit_best_pixel"], 3)

        self.go("bakery")
        self.bake("cookie")
        self.act("v3tool:icing", fast=True)
        self.act("v3color:0", fast=True)
        self.act("v3tool:stamp", fast=True)
        for stamp, color, x in [("star", 3, 170), ("heart", 6, 248)]:
            self.act(f"v3stamp:{stamp}", fast=True)
            self.act(f"v3color:{color}", fast=True)
            svg = self.page.locator("#dessert3")
            svg.scroll_into_view_if_needed()
            target = svg.evaluate("""(element, x) => {
               const p = element.createSVGPoint();
               p.x = x; p.y = 155;
               const view = p.matrixTransform(element.getScreenCTM());
               return {x: view.x, y: view.y};
            }""", x)
            self.page.mouse.click(target["x"], target["y"])
        expect(self.page.locator("#c51goals .done")).to_have_count(3)
        self.act("c51serve", fast=True)
        self.assertEqual(self.saved()["counts"]["circuit_best_bakery"], 3)

    def test_free_draw_exports_and_persists(self):
        self.go("club")
        self.act("c9open")
        canvas = self.page.locator("#freeart-canvas")
        canvas.evaluate("(element) => element.scrollIntoView({block: 'center', behavior: 'instant'})")
        bounds = canvas.bounding_box()
        mouse = self.page.mouse
        x, y = bounds["x"], bounds["y"]
        mouse.move(x + 25, y + 25)
        mouse.down()
        mouse.move(x + 130, y + 65, steps=8)
        mouse.up()
        self.assertEqual(len(self.saved()["freeArt"]["draft"]), 1)
        self.assertGreater(len(self.saved()["freeArt"]["draft"][0]["points"]), 3)
        self.act("c9tool:erase")
        canvas.evaluate("(element) => element.scrollIntoView({block: 'center', behavior: 'instant'})")
        bounds = canvas.bounding_box()
        mouse.move(bounds["x"] + 70, bounds["y"] + 35)
        mouse.down()
        mouse.move(bounds["x"] + 85, bounds["y"] + 70, steps=5)
        mouse.up()
        self.assertTrue(self.saved()["freeArt"]["draft"][-1]["erase"])
        self.act("c9undo")
        self.assertEqual(len(self.saved()["freeArt"]["draft"]), 1)
        self.page.locator("#freeart-title").fill("Comet sketch")
        self.act("c9save")
        expect(self.control("c9load:0")).to_contain_text("Comet sketch")
        with self.page.expect_download() as download:
            self.act("c9export")
        self.assertTrue(download.value.suggested_filename.endswith(".png"))
        self.page.reload()
        self.go("club")
        self.act("c9open")
        expect(self.control("c9load:0")).to_contain_text("Comet sketch")
        self.assertEqual(len(self.saved()["freeArt"]["draft"]), 1)

    def test_drawing_layers_and_framed_gallery_art(self):
        backup = self.saved()
        backup["freeArt"] = {"title": "Old study", "draft": [], "gallery": [
            {"title": "Old study", "strokes": [
                {"color": "#3a4660", "points": [[60, 60], [120, 120]], "width": 10}
            ]}
        ]}
        self.page.evaluate("([key, value]) => localStorage.setItem(key, JSON.stringify(value))",
                           [SAVE_KEY, backup])
        self.page.reload()
        self.go("club")
        self.act("c9open")
        legacy_id = self.saved()["freeArt"]["gallery"][0]["id"]
        self.assertTrue(legacy_id.startswith("art_legacy"))
        expect(self.control("c9load:0")).to_contain_text("Old study")
        canvas = self.page.locator("#freeart-canvas")

        def stroke(x, y, end=None):
            canvas.evaluate("(element) => element.scrollIntoView({block: 'center', behavior: 'instant'})")
            bounds = canvas.bounding_box()
            def screen(a, b):
                return (bounds["x"] + bounds["width"] * a / 720,
                        bounds["y"] + bounds["height"] * b / 480)
            self.page.mouse.move(*screen(x, y))
            self.page.mouse.down()
            if end:
                self.page.mouse.move(*screen(*end), steps=5)
            self.page.mouse.up()

        def pixel(x, y):
            return canvas.evaluate("(node, [x,y]) => [...node.getContext('2d').getImageData(x,y,1,1).data]", [x, y])

        self.act("c9tab:color")
        self.act("c9paper:3")
        self.assertEqual(pixel(20, 20), [220, 236, 255, 255])
        self.act("c9tab:tools")
        self.act("c9tool:rectangle")
        self.act("c9fill")
        stroke(100, 100, (370, 270))
        self.assertEqual(pixel(150, 150), [38, 48, 78, 255], self.saved()["freeArt"]["draft"])
        self.act("c9tab:layers")
        self.act("c9layer:2")
        self.act("c9tab:color")
        self.act("c9color:11")
        self.act("c9tab:tools")
        self.act("c9tool:star")
        self.act("c9mirror")
        stroke(160, 160)
        self.assertEqual(pixel(160, 160), [255, 255, 255, 255])
        self.assertEqual(pixel(560, 160), [255, 255, 255, 255])
        self.act("c9undo")
        self.assertEqual(pixel(160, 160), [38, 48, 78, 255])
        self.act("c9redo")
        self.assertEqual(pixel(160, 160), [255, 255, 255, 255])
        self.act("c9mirror")
        self.act("c9tool:erase")
        stroke(160, 160)
        self.assertEqual(pixel(160, 160), [38, 48, 78, 255])
        self.assertEqual(pixel(560, 160), [255, 255, 255, 255])
        self.act("c9tab:layers")
        self.act("c9visible:2")
        self.assertEqual(pixel(560, 160), [220, 236, 255, 255])
        self.act("c9visible:2")
        self.page.locator("#freeart-title").fill("Moon Garden")
        self.act("c9save")
        item = self.saved()["freeArt"]["gallery"][0]
        self.assertEqual(item["paper"], "#dcecff")
        self.assertEqual([mark["layer"] for mark in item["strokes"]], [0, 2, 2])

        self.act(f"c9hang:{item['id']}")
        self.act("h6side:right")
        preview = self.page.locator(f"#finish-preview [data-framed-art={item['id']}]")
        expect(preview.locator("image")).to_have_attribute("href", re.compile(r"^data:image/png;base64,"))
        self.act("h6apply:right")
        frame = self.page.locator(f"#room4 [data-framed-art={item['id']}]")
        expect(frame).to_have_attribute("data-finish-part", "right")
        expect(frame.locator("title")).to_have_text("Moon Garden")
        self.act("h6open:left")
        self.act(f"h6finish:left:{legacy_id}")
        self.act("h6apply:left")
        self.page.reload()
        self.go("house")
        expect(frame.locator("title")).to_have_text("Moon Garden")
        expect(self.page.locator(f"#room4 [data-framed-art={legacy_id}] title")).to_have_text("Old study")

        self.go("club")
        self.act("c9open")
        self.act("c9load:0")
        self.act("c9tab:tools")
        self.act("c9tool:pen")
        stroke(125, 320, (206, 370))
        self.act("c9undo")
        self.assertEqual(self.saved()["freeArt"]["active"], item["id"])
        self.page.locator("#freeart-title").fill("Night Garden")
        self.act("c9save")
        self.assertEqual(self.saved()["freeArt"]["gallery"][0]["id"], item["id"])
        self.assertEqual(len(self.saved()["freeArt"]["gallery"]), 2)
        self.go("house")
        expect(frame.locator("title")).to_have_text("Night Garden")
        self.page.evaluate("navigator.serviceWorker.ready")
        self.page.wait_for_function("navigator.serviceWorker.controller !== null")
        self.addCleanup(setattr, self.server, "offline", False)
        self.server.offline = True
        self.page.reload()
        self.go("house")
        expect(frame.locator("image")).to_have_attribute("href", re.compile(r"^data:image/png;base64,"))

    def test_circuit_relay_and_move_limit(self):
        self.go("pets")
        self.act("r6relay")
        play = self.page.locator(".circuit-relay li").all_text_contents()
        self.assertEqual(len(play), 3)
        self.act("r6relaystart")
        self.assertEqual(self.page.locator(".circuit-relay li").count(), 0)
        toy_ids = {"Tennis ball": "ball", "Frisbee": "disc", "Squeaky bone": "bone", "Stick": "stick"}
        lanes = {"near": "near", "Middle": "mid", "far": "far"}
        for cue in play:
            toy, lane = cue.split(" → ")
            self.act(f"r6toy:{toy_ids[toy]}", fast=True)
            self.act(f"r6throw:{lanes[lane]}", fast=True)
            self.page.clock.run_for(3150)
        expect(self.page.locator(".circuit-relay")).to_contain_text("3 correct")
        self.assertEqual(self.saved()["counts"]["circuit_best_relay"], 3)

        self.go("world")
        self.act("go:circuit")
        self.act("c8go:gem")
        expect(self.page.locator("#playzone")).to_contain_text("10 swaps left")
        self.act("v2gem:0", fast=True)
        self.act("v2gem:1", fast=True)
        self.page.clock.run_for(2500)
        expect(self.page.locator("#playzone")).to_contain_text("9 swaps left")

    def test_arcade_completion_and_wardrobe_prize(self):
        def launch(game):
            self.go("arcade")
            self.page.locator(f'.a9-game-link[data-act="a9launch:{game}"]').evaluate("(entry) => entry.click()")

        launch("claw")
        self.aim_claw("")
        self.act("a9drop", fast=True)
        self.page.clock.run_for(1200)
        expect(self.page.locator("#claw-message")).to_have_text("That was a decoy.")
        for prize in ["arcBow", "arcNeck", "arcRing", "arcWrist"]:
            self.aim_claw(prize)
            self.timed_claw_drop()
            self.assertEqual(self.saved()["counts"].get(f"prize9_{prize}"), 1)
        expect(self.page.locator("#claw-message")).to_contain_text("Round complete")
        self.assertGreaterEqual(self.saved()["counts"]["circuit_best_claw"], 600)
        self.act("a9play:claw", fast=True)
        self.aim_claw("arcPurse")
        self.timed_claw_drop()
        self.assertEqual(self.saved()["counts"].get("prize9_arcPurse"), 1)
        self.go("fashion")
        self.act("f7tab:hair")
        self.act("f7wear:hair:arcBow")
        expect(self.control("f7wear:hair:arcBow")).to_contain_text("Wearing")

        launch("trail")
        self.solve_maze()
        self.assertGreaterEqual(self.saved()["counts"]["treasure"], 1)

        launch("memory")
        pairs = {}
        for index in range(16):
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
        expect(self.page.locator("#arcgame")).to_contain_text("8/8 pairs")

        launch("bubble")
        for _ in range(4):
            target = self.page.locator("#bubble-target .bubble-mark").first.get_attribute("class").split()[-1]
            self.act(f"pop:{target}", fast=True)
            self.page.clock.run_for(1600)
        expect(self.page.locator("#bubble-feedback")).to_have_text("Combo ×4")
        self.page.clock.run_for(24000)
        expect(self.page.locator("#arcgame")).to_contain_text("Play again")
        self.assertEqual(self.saved()["counts"]["circuit_best_bubble"], 4)

        launch("dash")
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
