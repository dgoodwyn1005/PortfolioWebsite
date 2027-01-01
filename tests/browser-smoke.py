"""Run with python tests/browser-smoke.py; requires Playwright and Chromium.
Uses an isolated local Supabase fixture, never a real database or email provider.
"""
import json
import os
from pathlib import Path
import shutil
import subprocess
import threading
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

class Fixture(BaseHTTPRequestHandler):
    resume_published = False
    resume_id = '12345678-0000-4000-8000-000000000001'
    def log_message(self, *args):
        pass

    def do_GET(self):
        from urllib.parse import urlparse, parse_qs
        path = urlparse(self.path)
        query = parse_qs(path.query)
        rows = []
        if '/storage/v1/object/' in path.path and path.path.endswith('/resume-archive/' + self.resume_id + '.pdf'):
            data = b'%PDF-1.4\n% fixture only\n%%EOF\n'
            self.send_response(200)
            self.send_header('Content-Type', 'application/pdf')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        if path.path.endswith('/companies'):
            slug = query.get('slug', ['eq.wyntech'])[0].removeprefix('eq.')
            rows = [dict(id=slug, slug=slug, name=slug.title(), primary_color='#334455',
                         description='Fixture company', tagline='Professional services',
                         hero_title='Professional services', hero_subtitle='Fixture introduction',
                         is_active=True, contact_email='test@example.test')]
        elif path.path.endswith('/resume_versions'):
            if self.resume_published and query.get('is_active') == ['eq.true']:
                rows = [dict(id=self.resume_id, discipline=kind) for kind in ['technology', 'music', 'athletics']
                        if query.get('discipline', ['eq.' + kind]) == ['eq.' + kind]]
        elif path.path.endswith('/projects'):
            rows = [dict(id='sonisphere', title='Sonisphere', slug='sonisphere', description='Interactive music visualization', tech=['Web Audio'], image_url=None, live_url='https://www.sonisphere.dev', github_url='https://github.com/dgoodwyn1005/Sonisphere', year=None, world='build')]
        elif path.path.endswith('/company_services'):
            rows = [dict(id='service', title='Web Development', description='Fixture service',
                         price='Custom quote', features=['Accessible'], is_visible=True)]
        data = json.dumps(rows).encode()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

server = ThreadingHTTPServer(('127.0.0.1', 54329), Fixture)
threading.Thread(target=server.serve_forever, daemon=True).start()
environment = dict(os.environ, NEXT_PUBLIC_SUPABASE_URL='http://127.0.0.1:54329',
                   NEXT_PUBLIC_SUPABASE_ANON_KEY='local-fixture-only', SUPABASE_SERVICE_ROLE_KEY='local-fixture-server-only')
log = open('/tmp/portfolio-browser-server.log', 'w')
process = subprocess.Popen(['node', 'node_modules/next/dist/bin/next', 'dev', '-p', '3001'],
                           env=environment, stdout=log, stderr=log)
try:
    for _ in range(120):
        try:
            urllib.request.urlopen('http://127.0.0.1:3001/robots.txt', timeout=1)
            break
        except Exception:
            time.sleep(.5)
    else:
        raise RuntimeError('Next dev did not start')
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which('chromium') or None, args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 1280, 'height': 900}, reduced_motion='reduce')
        # No real providers are configured. Every privileged route must reject anonymous access
        # before parsing a body or invoking Stripe/Blob.
        for method, path in [
            ('POST', '/api/upload'), ('GET', '/api/images'), ('DELETE', '/api/images'),
            ('POST', '/api/stripe/invoice'), ('POST', '/api/admin/leads/retry-owner'), ('GET', '/api/stripe/seed-products'),
            ('POST', '/api/stripe/seed-products'), ('POST', '/api/stripe/test'),
            ('POST', '/api/stripe/products'), ('PUT', '/api/stripe/products'),
            ('DELETE', '/api/stripe/products'),
            ('GET', '/api/admin/resumes'),
            ('GET', '/api/admin/resumes?id=12345678-0000-4000-8000-000000000001'),
            ('POST', '/api/admin/resumes'), ('PATCH', '/api/admin/resumes'),
        ]:
            result = page.request.fetch('http://127.0.0.1:3001' + path, method=method)
            assert result.status == 401, (method, path, result.status)
        print('PASS anonymous privileged API rejection')
        for route in ['/admin/audio', '/admin/images', '/admin/invoices', '/admin/submissions', '/admin/companies/digital-products', '/admin/companies/silent-pianist']:
            response = page.request.get('http://127.0.0.1:3001' + route, max_redirects=0)
            assert response.status in [307, 308], (route, response.status)
            assert '/admin/login' in response.headers.get('location', ''), route
        webhook = page.request.post('http://127.0.0.1:3001/api/stripe/webhook', data={'type':'invoice.paid'})
        assert webhook.status == 503, webhook.status
        checkout = page.request.post('http://127.0.0.1:3001/api/stripe/checkout', data={'priceId':'price_untrusted','successUrl':'https://example.test'})
        assert checkout.status == 503
        assert 'no-store' in checkout.headers['cache-control']
        for route in ['/api/testimonials', '/api/waitlist']:
            invalid = page.request.post('http://127.0.0.1:3001' + route, data={'status':'approved','email':'not-an-email'})
            assert invalid.status == 400, (route, invalid.status)
        page.goto('http://127.0.0.1:3001/success')
        assert page.get_by_role('heading', name='Payment status').count() == 1
        assert page.get_by_text('This page does not verify a payment.', exact=False).count() == 1
        print('PASS admin route boundaries, disabled public checkout and honest payment status')

        empty_resume = page.request.get('http://127.0.0.1:3001/resume.pdf')
        assert empty_resume.status == 404, empty_resume.status
        assert 'no-store' in empty_resume.headers['cache-control']
        print('PASS unpublished public resume returns 404')
        Fixture.resume_published = True
        published_resume = page.request.get('http://127.0.0.1:3001/resume.pdf?id=other-version')
        assert published_resume.status == 200, published_resume.status
        assert published_resume.body().startswith(b'%PDF-1.4')
        assert published_resume.headers['content-type'] == 'application/pdf'
        assert 'no-store' in published_resume.headers['cache-control']
        for path, kind in [('/resume.pdf', 'technology'), ('/music-resume.pdf', 'music'), ('/athletics-resume.pdf', 'athletics')]:
            response = page.request.get('http://127.0.0.1:3001' + path + '?download=1')
            assert response.status == 200 and 'attachment' in response.headers['content-disposition']
            if kind != 'technology':
                assert kind in response.headers['content-disposition']
        page.goto('http://127.0.0.1:3001/')
        page.get_by_text('View résumés', exact=True).click()
        for path in ['/resume.pdf','/music-resume.pdf','/athletics-resume.pdf']:
            assert page.locator('.dg-home a[href="' + path + '"]').is_visible()
        for route, expected in [('/build', ['/resume.pdf']), ('/music', ['/music-resume.pdf']),
                                ('/life', ['/athletics-resume.pdf']),
                                ('/career', ['/resume.pdf', '/music-resume.pdf', '/athletics-resume.pdf'])]:
            page.goto('http://127.0.0.1:3001' + route)
            assert page.locator('main a[download]').evaluate_all('(links) => links.map(a => a.pathname)') == expected
        Fixture.resume_published = False
        for path in ['/music-resume.pdf','/athletics-resume.pdf']:
            assert page.request.get('http://127.0.0.1:3001' + path).status == 404
        print('PASS résumé selection, downloads and unpublished disciplines')
        print('PASS published resume uses only the active version, with no public archive selector')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('console', lambda message: errors.append(message.text)
                if message.type == 'error' and any(word in message.text.lower()
                    for word in ['hydration', 'did not match', 'minified react']) else None)
        page.goto('http://127.0.0.1:3001/')
        assert page.locator('link[rel="icon"][href*="/brand-icon"]').count() >= 1
        assert page.locator('link[rel="icon"][href*="apple-icon.png"]').count() == 0
        assert page.locator('[data-profile-portrait]').count() == 0
        icon = page.request.get('http://127.0.0.1:3001/brand-icon')
        assert icon.status == 200 and icon.headers['content-type'].startswith('image/png')
        print('PASS personal favicon fallback and no empty profile image frame')
        for route in ['/', '/career', '/build', '/build/sonisphere', '/music', '/life', '/wyntech', '/wynora']:
            response = page.goto('http://127.0.0.1:3001' + route)
            assert response.status == 200, (route, response.status)
            page.wait_for_timeout(350)
            assert page.locator('main').count() == 1, route
            if route == '/career':
                assert 'VSU GPA 3.44/4.0' in page.locator('main').inner_text()
                assert 'May 2027 graduate opportunities' in page.locator('main').inner_text()
                assert 'Founder & Software Developer' in page.locator('main').inner_text()
            elif route == '/life':
                assert 'Aug 2025 – Feb 2026' in page.locator('#athletic-history').inner_text()
                assert '107 and 105 three-pointers' in page.locator('#athletic-history').inner_text()
            elif route == '/music':
                assert '250+' in page.locator('#performance-experience').inner_text()
                assert '200+' in page.locator('#performance-experience').inner_text()
            elif route == '/wynora':
                assert '250+' in page.locator('section[aria-label="Performance experience"]').inner_text()
            elif route == '/build/sonisphere':
                assert 'October 16, 2026' in page.locator('#engineering').inner_text()
            if route not in ['/wyntech', '/wynora']:
                assert page.locator('nav[aria-label="Footer navigation"] a[href="/#work-with-me"]').count() == 1, route
            if route in ['/', '/career', '/life']:
                href = '#work-with-me' if route == '/' else '/#work-with-me'
                assert page.locator(f'nav[aria-label="Primary navigation"] a[href="{href}"]:visible').count() == 1, route
            print('PASS route', route)
        page.goto('http://127.0.0.1:3001/career')
        page.locator('nav[aria-label="Primary navigation"] a[href="/#work-with-me"]:visible').click()
        page.wait_for_url('**/#work-with-me')
        page.wait_for_function("document.getElementById('work-with-me-heading').getBoundingClientRect().top >= 64 && document.getElementById('work-with-me-heading').getBoundingClientRect().top < innerHeight - 40")
        page.goto('http://127.0.0.1:3001/life')
        page.locator('nav[aria-label="Footer navigation"] a[href="/#work-with-me"]').click()
        page.wait_for_url('**/#work-with-me')
        page.wait_for_function("document.getElementById('work-with-me-heading').getBoundingClientRect().top >= 64 && document.getElementById('work-with-me-heading').getBoundingClientRect().top < innerHeight - 40")
        print('PASS consistent Work With Me navigation from career and footer')
        for width in [320, 375, 430, 768, 1024, 1280]:
            page.set_viewport_size({'width': width, 'height': 850})
            for route in ['/', '/career', '/build', '/build/sonisphere', '/music', '/life']:
                assert page.goto('http://127.0.0.1:3001' + route).status == 200
                page.wait_for_timeout(350)
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), (route, width)
                if width >= 1024 and route in ['/build', '/life', '/music', '/build/sonisphere']:
                    current = page.locator('nav[aria-label="Primary navigation"] a[aria-current]:visible')
                    assert current.get_attribute('href') == '/' + route.split('/')[1]
                    if route == '/life':
                        assert page.locator('main h1').last.evaluate("""el => {
                            const text = document.createRange()
                            text.selectNodeContents(el)
                            return text.getBoundingClientRect().right < el.parentElement.nextElementSibling.getBoundingClientRect().left
                        }"""), (width, "Life headline overlaps story card")
                if route == '/music':
                    assert page.locator('main a[href="/wynora#contact"]').first.is_visible(), (route, width, 'booking link')
                elif route == '/build':
                    assert page.locator('#sonisphere').get_by_text('Web Audio', exact=True).count() == 1
                    assert page.locator('a[href="https://github.com/dgoodwyn1005/Sonisphere"]').count() == 0
                    assert page.locator('main a[href="/wyntech#contact"]').first.is_visible(), (route, width, 'project link')
                elif route == '/build/sonisphere':
                    assert page.get_by_role('button', name='Load live demo').is_visible()
                    assert page.locator('iframe').count() == 0
                    assert page.locator('a[href="https://github.com/dgoodwyn1005/Sonisphere"]').count() == 0
                    assert page.get_by_role('heading', name='The hard decisions.').count() == 1
                elif route == '/career':
                    assert page.get_by_text('B.S. in Computer Science · Expected graduation May 2027 · VSU GPA 3.44/4.0', exact=True).count() == 1
                    assert page.locator('main a[href="/build/sonisphere#engineering"]').count() == 1
                    assert page.get_by_role('link', name='View résumé', exact=True).count() == 0
                elif route == '/':
                    assert page.locator('main a[href="/build/sonisphere"]').first.is_visible()
                    assert page.locator('main a[href="/career"]').first.is_visible()
                    assert page.get_by_text('Expected graduation · May 2027', exact=True).count() == 1
                    assert page.locator('main a[href="/wynora#contact"]').first.is_visible()
                    assert page.locator('main a[href="/wyntech#contact"]').first.is_visible()
            print('PASS public responsive routes and conversion links', width)
        page.set_viewport_size({'width': 1280, 'height': 900})
        # Identity film: simulate Instagram to verify opt-in, fallback and responsive layout.
        identity_url = 'https://www.instagram.com/reel/DYhiQHSucmg/embed/'
        identity_requests = []
        def identity_fixture(route):
            identity_requests.append(route.request.url)
            route.fulfill(status=200, content_type='text/html', body='<html><body>Fixture Instagram reel</body></html>')
        page.route(identity_url, identity_fixture)
        for width in [320, 430, 1280]:
            page.set_viewport_size({'width': width, 'height': 850})
            page.goto('http://127.0.0.1:3001/#identity')
            identity = page.locator('#identity')
            assert identity.get_by_role('heading', name='Identity.').count() == 1
            assert identity.locator('iframe').count() == 0
            assert page.locator('nav[aria-label="Primary navigation"]').get_by_role('link', name='DG Deshawn Goodwyn — Home').count() == 1
            assert identity.locator('[data-world]').evaluate_all('(els) => els.map(e => e.pathname)') == ['/build', '/music', '/life']
            before = len(identity_requests)
            assert identity.get_by_role('link', name='Watch on Instagram').get_attribute('href') == 'https://www.instagram.com/reel/DYhiQHSucmg/'
            identity.get_by_role('button', name='Watch Identity').click()
            identity.frame_locator('iframe').get_by_text('Fixture Instagram reel').wait_for()
            assert len(identity_requests) == before + 1
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
            identity.get_by_role('button', name='Close film').click()
            assert identity.locator('iframe').count() == 0
            identity.get_by_role('button', name='Watch Identity').wait_for()
        page.unroute(identity_url, identity_fixture)
        page.goto('http://127.0.0.1:3001/life')
        assert page.locator('main a[href="/#identity"]').count() == 1
        page.set_viewport_size({'width': 1280, 'height': 900})
        print('PASS Identity opt-in, mocked Instagram, responsive frame, close and Life link')
        # Mock the allowlisted production embed; no external renderer or audio runs in CI.
        page.route('https://www.sonisphere.dev/embed', lambda route: route.fulfill(status=200, content_type='text/html', body='<html><body>Fixture stage<script>setTimeout(() => parent.postMessage({type:"sonisphere:embed-ready"}, "*"), 300)</script></body></html>'))
        page.goto('http://127.0.0.1:3001/build/sonisphere')
        page.get_by_role('button', name='Load live demo').click()
        page.get_by_text('Live Sonisphere', exact=True).wait_for()
        assert page.locator('iframe[title="Live Sonisphere interactive music visualizer"]').count() == 1
        page.get_by_role('button', name='Close demo').click()
        assert page.locator('iframe').count() == 0
        page.unroute('https://www.sonisphere.dev/embed')
        print('PASS flagship opt-in, mocked ready handshake and close')
        page.goto('http://127.0.0.1:3001/')
        for name, target in [('Build', '/build'), ('Music', '/music'), ('Life', '/life')]:
            assert page.locator(f'nav a[href="{target}"]').count(), name
        assert page.get_by_role('link', name='Work With Me').first.is_visible()
        for slug, label in [('wyntech', 'Start a Project'), ('wynora', 'Request Booking')]:
            for width in [320, 375, 430, 768, 1024, 1280]:
                page.set_viewport_size({'width': width, 'height': 850})
                page.goto(f'http://127.0.0.1:3001/{slug}')
                page.wait_for_timeout(350)
                assert any(link.is_visible() for link in page.locator("nav").get_by_role("link", name=label, exact=True).all()), (slug, width, "CTA missing")
                assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), (slug, width, page.locator('body *').evaluate_all('(els) => els.filter(e => e.getBoundingClientRect().right > innerWidth).map(e => [e.tagName, e.className]).slice(0, 12)'))
            page.set_viewport_size({'width': 375, 'height': 850})
            page.goto(f'http://127.0.0.1:3001/{slug}')
            page.get_by_role('button', name='Open navigation', exact=True).click()
            assert page.get_by_role('button', name='Close navigation', exact=True).get_attribute('aria-expanded') == 'true'
            page.keyboard.press('Escape')
            assert page.get_by_role('button', name='Open navigation', exact=True).get_attribute('aria-expanded') == 'false'
            page.locator('section[aria-labelledby="inquiry-guide-heading"] a[href*="?service="]').first.click()
            page.wait_for_timeout(500)
            assert '?service=Web%20Development#contact' in page.url
            assert page.locator('#contact-form').get_by_text('Web Development', exact=True).is_visible()
            required = page.locator('#contact-form [required]').evaluate_all('(elements) => elements.map(e => e.name)')
            assert sorted(required) == ['email', 'message', 'name'], required
            optional = page.locator('#contact-form details')
            assert optional.count() == 1 and optional.get_attribute('open') is None
            optional.locator('summary').click()
            assert optional.get_attribute('open') is not None
            optional.locator('summary').click()
            assert page.locator('#contact-form').get_by_text('$450', exact=False).count() == 0
            captured = []
            def handle_submission(route):
                captured.append(route.request.post_data_json)
                route.fulfill(status=201, content_type='application/json', body='{"success":true}')
            page.route('**/api/contact', handle_submission)
            page.locator('#contact-form input[name="name"]').fill('Test Visitor')
            page.locator('#contact-form input[name="email"]').fill('visitor@example.test')
            page.locator('#contact-form textarea[name="message"]').fill('Please send details')
            page.locator('#contact-form button[type="submit"]').click()
            page.get_by_role('heading', name='Message sent.').wait_for()
            assert captured[-1]['selectedService'] == 'Web Development'
            assert captured[-1]['companySlug'] == slug
            page.unroute('**/api/contact', handle_submission)
            print('PASS mobile CTA, menu, service selection, simplified form submission', slug)
        # A touch viewport and shorter heights catch first-screen issues beyond overflow checks.
        mobile = browser.new_page(viewport={'width': 320, 'height': 568}, is_mobile=True, has_touch=True, device_scale_factor=2, reduced_motion='reduce')
        mobile.goto('http://127.0.0.1:3001/')
        first_action = mobile.locator('main a[href="#work-with-me"]').first
        first_action.wait_for()
        rect = first_action.bounding_box()
        assert rect and rect['y'] + rect['height'] <= 568, rect
        assert mobile.locator('[data-arrival-reveal]').count() == 0
        assert mobile.locator('main #explore a').count() == 3
        assert mobile.locator(".dg-home > svg").count() == 0
        assert mobile.locator('iframe').count() == 0
        # Verify real scrolling from the header, not merely the existence of a link.
        mobile.goto('http://127.0.0.1:3001/?utm_source=instagram&utm_medium=social&utm_campaign=bio')
        top_cta = mobile.locator('nav[aria-label="Primary navigation"] a[href="#work-with-me"]:visible')
        assert top_cta.count() == 1
        top_cta.tap()
        mobile.wait_for_function("location.hash === '#work-with-me' && location.search.includes('utm_source=instagram') && document.getElementById('work-with-me-heading').getBoundingClientRect().top >= 64 && document.getElementById('work-with-me-heading').getBoundingClientRect().top < innerHeight - 40")
        mobile.evaluate("window.scrollTo({top:0,behavior:'instant'})")
        top_cta.tap()
        mobile.wait_for_function("document.getElementById('work-with-me-heading').getBoundingClientRect().top >= 64 && document.getElementById('work-with-me-heading').getBoundingClientRect().top < innerHeight - 40")
        mobile.evaluate("window.scrollTo({top:0,behavior:'instant'})")
        first_action.tap()
        mobile.wait_for_function("document.getElementById('work-with-me-heading').getBoundingClientRect().top < innerHeight - 40")
        print('PASS top Work with me button, tagged bio links, repeat taps and hero scroll')
        mobile.locator('#work-with-me a[href="/wynora#contact"]').first.tap()
        mobile.wait_for_url('**/wynora#contact')
        mobile.locator('form#contact-form').wait_for()
        assert mobile.locator('#contact-form').count() == 1
        mobile.locator('[data-mobile-action-bar]').wait_for(state='hidden')
        mobile.locator('#contact-form input[name="name"]').focus()
        assert mobile.locator('[data-mobile-action-bar]').count() == 0
        mobile.goto('http://127.0.0.1:3001/build')
        mobile.locator('#projects').scroll_into_view_if_needed()
        mobile.locator('[data-mobile-action-bar]').wait_for()
        assert mobile.locator('[data-mobile-action-bar] a[href="/wyntech#contact"]').count() == 1
        mobile.get_by_role('button', name='Open navigation', exact=True).click()
        mobile.locator('[data-mobile-action-bar]').wait_for(state='hidden')
        mobile.close()
        print('PASS small touch viewport, direct booking, safe contextual action visibility')
        arrival = browser.new_page(viewport={'width': 390, 'height': 740}, is_mobile=True, has_touch=True, reduced_motion='no-preference')
        arrival.goto('http://127.0.0.1:3001/')
        arrival.wait_for_function("sessionStorage.getItem('dg-arrival-v2') === '1'")
        arrival.locator('[data-arrival-reveal]').wait_for(state='visible')
        assert arrival.locator('.dg-arrival-reveal').evaluate("e => getComputedStyle(e).pointerEvents") == 'none'
        assert arrival.locator('#home-heading').is_visible()
        assert arrival.locator('.dg-primary').evaluate("""el => {
            const r = el.getBoundingClientRect()
            return el.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2))
        }""")
        assert arrival.locator('#explore a').evaluate_all('(els) => els.map(e => e.pathname)') == ['/build', '/music', '/life']
        arrival.locator('[data-arrival-reveal]').wait_for(state='hidden', timeout=2000)
        arrival.goto('http://127.0.0.1:3001/')
        arrival.wait_for_timeout(400)
        assert arrival.locator('[data-arrival-reveal]').count() == 0
        arrival.close()
        print('PASS unobstructed once-per-session arrival and world order')
        page.set_viewport_size({'width': 1280, 'height': 850})
        page.goto('http://127.0.0.1:3001/')
        page.locator('nav[aria-label="Primary navigation"] a[href="#work-with-me"]:visible').click()
        page.wait_for_function("location.hash === '#work-with-me' && document.getElementById('work-with-me-heading').getBoundingClientRect().top >= 64 && document.getElementById('work-with-me-heading').getBoundingClientRect().top < innerHeight - 40")
        print('PASS desktop Work with me header navigation')
        page.locator('nav[aria-label="Primary navigation"] a[href="/#projects"]:visible').click()
        page.locator('.dg-nav-link[aria-current="location"][href="/#projects"]').wait_for()
        page.locator('.dg-primary').hover()
        assert page.locator('.dg-primary').evaluate("el => !el.style.getPropertyValue('--pull-x')")
        page.emulate_media(reduced_motion="no-preference")
        page.locator('.dg-primary').hover(position={'x': 8, 'y': 8})
        page.wait_for_function("document.querySelector('.dg-primary').style.getPropertyValue('--pull-x') !== ''")
        page.mouse.move(1, 1)
        page.wait_for_function("!document.querySelector('.dg-primary').style.getPropertyValue('--pull-x')")
        print('PASS active Work indicator, reduced motion and pointer release')
        for route in ['/', '/career', '/build', '/build/sonisphere', '/music', '/life', '/wyntech', '/wynora']:
            assert page.goto('http://127.0.0.1:3001' + route).status == 200
            page.wait_for_timeout(600)
        assert not errors, errors
        print('PASS no browser runtime/hydration errors')
        browser.close()
finally:
    process.terminate()
    process.wait(timeout=15)
    server.shutdown()
    log.close()
