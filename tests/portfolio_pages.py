"""Run after npm run build with python tests/portfolio_pages.py."""
from urllib.parse import urlsplit
import unittest
import xml.etree.ElementTree as ET

from playwright.sync_api import expect
from site_browser import BrowserSite


PROJECTS_WITH_SOCIAL_PREVIEWS = ("jv-salvaia", "toledo-seguranca", "garagem-mailasque", "duelo-fim-de-ano")
PROJECTS = PROJECTS_WITH_SOCIAL_PREVIEWS + ("historias-da-fe", "jl-jardinagem")
ORIGIN = "https://elosites.ia.br"


class PortfolioPages(BrowserSite):
    @property
    def base(self):
        return f"http://127.0.0.1:{self.server.server_port}"

    def test_html_links_sitemap_and_previews_without_javascript(self):
        page = self.browser.new_page(java_script_enabled=False)
        paths = ["/", "/servicos/", "/portfolio/", "/processo/"] + [f"/portfolio/{p}/" for p in PROJECTS]
        xml = page.request.get(self.base + "/sitemap.xml").text()
        self.assertEqual([n.text for n in ET.fromstring(xml).findall(".//{*}loc")], [ORIGIN + p for p in paths])
        titles = set()
        images = set()
        for path in paths:
            with self.subTest(path=path):
                self.assertEqual(page.goto(self.base + path).status, 200)
                expect(page.get_by_role("heading", level=1)).to_be_visible()
                expect(page.locator('link[rel="canonical"]')).to_have_attribute("href", ORIGIN + path)
                expect(page.locator('meta[property="og:url"]')).to_have_attribute("content", ORIGIN + path)
                titles.add(page.title())
                if path == "/processo/":
                    demo = page.get_by_role("region", name="Da necessidade ao site pronto")
                    expect(demo.get_by_text("Ilustração do processo da ēloSites")).to_be_visible()
                    expect(demo.get_by_text("Exemplo de necessidade comercial")).to_be_visible()
                    expect(demo.get_by_text("Composição visual", exact=True)).to_be_visible()
                    expect(demo.get_by_text("Site pronto", exact=True)).to_be_visible()
                    expect(demo.get_by_role("img")).to_be_visible()
                elif path == "/portfolio/":
                    for p in PROJECTS:
                        expect(page.locator(f'main a[href="/portfolio/{p}/"]')).to_be_visible()
                elif path.startswith("/portfolio/"):
                    expect(page.get_by_role("heading", name="O Desafio do Negócio")).to_be_visible()
                    expect(page.get_by_role("heading", name="Solução Desenvolvida pela ēloSites")).to_be_visible()
                    image = page.locator('meta[property="og:image"]').get_attribute("content")
                    project = path.split("/")[-2]
                    self.assertEqual(image, ORIGIN + f"/portfolio-previas/{project}.jpg")
                    if project in PROJECTS_WITH_SOCIAL_PREVIEWS:
                        response = page.request.get(self.base + urlsplit(image).path)
                        self.assertEqual(response.status, 200)
                        self.assertEqual(response.headers["content-type"], "image/jpeg")
                    images.add(image)
        self.assertEqual(len(titles), len(paths))
        self.assertEqual(len(images), len(PROJECTS))
        self.assertEqual(page.request.get(self.base + "/portfolio/projeto-inexistente/").status, 404)
        self.assertIn("noindex", page.request.get(self.base + "/cartao/").text())
        page.close()

    def test_old_links_direct_access_reload_and_history(self):
        page = self.browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        for project in PROJECTS:
            path = f"/portfolio/{project}/"
            page.goto(self.base + "/?utm_source=teste#case/" + project)
            expect(page).to_have_url(self.base + path + "?utm_source=teste")
            expect(page.locator("#case-detail-page h1")).to_be_visible()
            page.reload()
            expect(page.locator("#case-detail-page h1")).to_be_visible()
            expect(page.locator('link[rel="canonical"]')).to_have_attribute("href", ORIGIN + path)
            expect(page.locator('meta[property="og:image"]')).to_have_attribute("content", ORIGIN + "/portfolio-previas/" + project + ".jpg")
        page.goto(self.base + "/#case-jv-salvaia-mobile")
        expect(page).to_have_url(self.base + "/portfolio/jv-salvaia/#mobile")
        expect(page.locator("#project-image-view")).to_be_visible()
        page.goto(self.base + "/#portfolio")
        expect(page).to_have_url(self.base + "/portfolio/")
        page.locator('a[href="/portfolio/toledo-seguranca/"]').filter(has_text="Ver o projeto").click()
        expect(page.locator("#case-detail-page h1")).to_have_text("Toledo Segurança")
        page.go_back()
        expect(page.locator("#portfolio")).to_be_visible()
        page.go_forward()
        expect(page.locator("#case-detail-page h1")).to_be_visible()
        page.close()



    def test_back_from_case_preserves_filtered_mockup_and_scroll(self):
        with self.browser.new_page(viewport={"width": 390, "height": 700}, reduced_motion="reduce") as page:
            page.goto(self.base + "/portfolio/")
            filter_button = page.get_by_role("button", name="Sites Institucionais")
            filter_button.click()
            expect(filter_button).to_have_attribute("aria-pressed", "true")
            card = page.locator("#portfolio article").last
            mobile = card.get_by_role("button", name="Ver imagem mobile")
            mobile.click()
            link = card.get_by_role("link", name="Ver o projeto")
            link.scroll_into_view_if_needed()
            original_scroll = page.evaluate("window.scrollY")
            self.assertGreater(original_scroll, 700)
            link.click()
            expect(page.locator("#case-detail-page h1")).to_be_visible()
            page.go_back()
            expect(filter_button).to_have_attribute("aria-pressed", "true")
            expect(mobile).to_have_attribute("aria-pressed", "true")
            page.wait_for_function("top => Math.abs(window.scrollY - top) <= 2", arg=original_scroll)


if __name__ == "__main__":
    unittest.main()
