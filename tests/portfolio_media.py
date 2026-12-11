from playwright.sync_api import expect

from site_browser import BrowserSite


class PortfolioMediaTests(BrowserSite):
    def test_preview_holds_one_source_and_releases_it_when_hidden(self):
        with self.browser.new_page(viewport={"width": 1440, "height": 900}) as page:
            page.add_init_script("""
                Object.defineProperty(navigator, 'hardwareConcurrency', {get: () => 4});
                Object.defineProperty(navigator, 'deviceMemory', {get: () => 4});
            """)
            page.goto(f"http://127.0.0.1:{self.server.server_port}/portfolio/")
            previews = page.locator("#portfolio video")
            previews.first.wait_for(state="attached")
            previews.first.scroll_into_view_if_needed()
            loaded = previews.and_(page.locator("[src]"))
            expect(loaded).to_have_count(1)

            page.evaluate("""() => {
                Object.defineProperty(document, 'hidden', {configurable: true, value: true});
                document.dispatchEvent(new Event('visibilitychange'));
            }""")
            expect(loaded).to_have_count(0)

            page.evaluate("""() => {
                delete document.hidden;
                document.dispatchEvent(new Event('visibilitychange'));
            }""")
            expect(loaded).to_have_count(1)

    def test_weak_device_uses_posters_without_requesting_video(self):
        with self.browser.new_page(viewport={"width": 1440, "height": 900}) as page:
            page.add_init_script("Object.defineProperty(navigator, 'hardwareConcurrency', {get: () => 2});")
            media = []
            page.on("request", lambda request: media.append(request.url) if request.resource_type == "media" else None)
            page.goto(f"http://127.0.0.1:{self.server.server_port}/portfolio/")
            expect(page.locator("html")).to_have_attribute("data-motion-tier", "none")
            poster = page.locator("#portfolio .portfolio-list img").first
            poster.scroll_into_view_if_needed()
            expect(poster).to_be_visible()
            self.assertTrue(poster.evaluate("(img) => img.complete && img.naturalWidth > 0"))
            expect(page.locator("#portfolio video")).to_have_count(0)
            self.assertEqual(media, [])
