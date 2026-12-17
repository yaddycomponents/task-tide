"""Stage 5 browser checks. Requires the existing Python Playwright installation.
Run with the Vite preview running: python scripts/verify_shared_components.py
"""
import json
import os
from playwright.sync_api import sync_playwright, expect

URL = os.environ.get("TASKTIDE_PREVIEW_URL", "http://127.0.0.1:4180/")
results = []

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    for width in (1440, 1024, 768, 375):
        page = browser.new_page(viewport={"width": width, "height": 900})
        page.set_default_timeout(6000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        page.goto(URL, wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        geometry = page.evaluate("""() => {
          const nav = document.querySelector('#tasktide-navigation').getBoundingClientRect();
          const main = document.querySelector('main');
          return {
            navbar: nav.width,
            contentLeft: main.firstElementChild.getBoundingClientRect().left,
            overflow: document.documentElement.scrollWidth > innerWidth
          };
        }""")
        assert not geometry["overflow"], geometry
        assert geometry["navbar"] == (375 if width == 375 else 296), geometry
        assert geometry["contentLeft"] == (16 if width == 375 else 328), geometry
        expect(page.get_by_role("heading", name="No items yet")).to_be_visible()
        expect(page.get_by_role("heading", name="Nothing to display")).to_be_visible()
        expect(page.get_by_role("alert")).to_have_text("Example content could not be loaded.")
        for variant in ("card", "list", "table"):
            loading = page.get_by_role("status", name=f"Loading {variant} examples")
            expect(loading).to_have_attribute("aria-busy", "true")
            assert loading.locator('[aria-hidden="true"] > div').count() == 3
        # Distinct content compositions share the same card styling.
        cards = page.locator("main .mantine-Paper-root")
        assert cards.count() == 6
        for card in cards.all():
            assert card.evaluate("(el) => getComputedStyle(el).borderRadius") == "12px"

        retry = page.get_by_role("button", name="Retry", exact=True)
        retry.focus()
        page.keyboard.press("Enter")
        expect(page.get_by_text("Retries: 1", exact=True)).to_be_visible()

        trigger = page.get_by_role("button", name="Open confirmation", exact=True)
        trigger.click()
        dialog = page.get_by_role("dialog")
        expect(dialog).to_be_visible()
        cancel = dialog.get_by_role("button", name="Cancel", exact=True)
        expect(cancel).to_be_focused()
        page.keyboard.press("Tab")
        assert page.evaluate("document.activeElement.closest('[role=dialog]') !== null")
        page.keyboard.press("Escape")
        expect(dialog).not_to_be_visible()
        expect(trigger).to_be_focused()
        expect(page.get_by_text("Confirmations: 0; cancellations: 1", exact=True)).to_be_visible()
        trigger.click()
        dialog.get_by_role("button", name="Cancel", exact=True).click()
        expect(dialog).not_to_be_visible()
        expect(page.get_by_text("Confirmations: 0; cancellations: 2", exact=True)).to_be_visible()

        trigger.click()
        confirm = dialog.get_by_role("button", name="Confirm", exact=True)
        confirm.click()
        expect(confirm).to_be_disabled()
        expect(dialog.get_by_role("button", name="Cancel", exact=True)).to_be_disabled()
        # Native clicks and keyboard repeats must not re-enter pending callbacks.
        confirm.evaluate("(el) => { el.click(); el.click(); }")
        page.keyboard.press("Enter")
        page.keyboard.press("Escape")
        expect(dialog).to_be_visible()
        expect(dialog).not_to_be_visible(timeout=5000)
        expect(page.get_by_text("Confirmations: 1; cancellations: 2", exact=True)).to_be_visible()
        expect(trigger).to_be_focused()

        load = page.get_by_role("button", name="Load more", exact=True)
        load.click()
        expect(load).to_be_disabled()
        load.evaluate("(el) => { el.click(); el.click(); }")
        expect(page.get_by_text("Preview pages: 2", exact=True)).to_be_visible()
        load.click()
        expect(page.get_by_text("All preview pages loaded.", exact=True)).to_be_visible()
        expect(load).to_have_count(0)
        expect(page.get_by_text("Preview pages: 3", exact=True)).to_be_visible()

        page.get_by_role("button", name="Switch to dark mode").click()
        expect(page.locator("html")).to_have_attribute("data-mantine-color-scheme", "dark")
        assert page.evaluate("localStorage.getItem('mantine-color-scheme-value')") == "dark"
        page.reload(wait_until="networkidle")
        expect(page.locator("html")).to_have_attribute("data-mantine-color-scheme", "dark")
        assert cards.first.evaluate("(el) => getComputedStyle(el).backgroundColor") == "rgb(24, 29, 27)"
        page.get_by_role("button", name="Switch to light mode").click()
        page.reload(wait_until="networkidle")
        expect(page.locator("html")).to_have_attribute("data-mantine-color-scheme", "light")
        assert cards.first.evaluate("(el) => getComputedStyle(el).backgroundColor") == "rgb(255, 255, 255)"

        if width == 375:
            burger = page.get_by_role("button", name="Open navigation", exact=True)
            burger.click()
            page.get_by_role("button", name="Board", exact=True).click()
            expect(page.get_by_role("button", name="Open navigation", exact=True)).to_have_attribute("aria-expanded", "false")
        else:
            page.get_by_role("button", name="Board", exact=True).click()
        expect(page.get_by_role("button", name="Board", exact=True)).to_have_attribute("aria-current", "page")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert errors == [], errors
        results.append({"viewport": width, **geometry, "callbacks_modal_theme_keyboard_sidebar": "passed", "errors": errors})
        page.close()
    browser.close()
print(json.dumps(results, indent=2))
