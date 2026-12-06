#!/usr/bin/env python3
"""
Browser smoke test for the built app (./index.html) and the dev page (src/index.html).

For each browser language it checks that the right UI language is picked, that the page
loads without script errors, that the 3D view starts, that no untranslated Chinese is left
in the English UI, and that a machining task can be started and graded and a DEMO runs.

Usage:  pip install playwright && python -m playwright install chromium
        python tools/build.py
        python tests/smoke_test.py            # all checks, exit code 1 on failure
        python tests/smoke_test.py --headed   # watch it run

Uses the installed Google Chrome if there is one, otherwise Playwright's Chromium.
three.js is loaded from the CDN, so an internet connection is needed.

Copyright (c) 2026 Sam Lin <samlin0925@gmail.com> - MIT License
"""
import re, sys, threading, functools, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import serve  # noqa: E402

# browser language -> (expected <html lang>, expected language menu value, expected title)
CASES = [
    ('en-US', 'en', 'en', 'Conventional Lathe Simulator'),
    ('fr-FR', 'en', 'en', 'Conventional Lathe Simulator'),   # unsupported -> English
    ('zh-TW', 'zh-Hant-TW', 'tw', '傳統車床操作模擬器'),
    ('zh-HK', 'zh-Hant-TW', 'tw', '傳統車床操作模擬器'),
    ('zh-CN', 'zh-Hans-CN', 'cn', '传统车床操作模拟器'),
]
CJK = re.compile(r'[㐀-鿿]')
LAUNCH_ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']


def start_server():
    serve.Handler.log_message = lambda *a: None
    srv = serve.Server(('127.0.0.1', 0), functools.partial(serve.Handler, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}'


def check_page(browser, url, locale, lang, sel, title, scenario):
    fails = []
    ctx = browser.new_context(locale=locale, viewport={'width': 1440, 'height': 900})
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(f'page error: {e}'))
    page.on('console', lambda m: errors.append(f'console error: {m.text}')
            if m.type == 'error' and 'favicon' not in m.text and '404' not in m.text else None)
    page.goto(url, wait_until='networkidle')
    # startup ends by writing the welcome line to the log (after the 3D view is created)
    page.wait_for_function("() => document.querySelector('#log li')", timeout=60000)
    page.wait_for_timeout(1000)
    got = page.evaluate("""() => ({lang: document.documentElement.lang, title: document.title,
        sel: document.querySelector('#selLang').value, err3d: !!document.querySelector('.err3d'),
        text: document.body.innerText})""")
    if got['lang'] != lang: fails.append(f'<html lang> is {got["lang"]!r}, expected {lang!r}')
    if got['sel'] != sel: fails.append(f'language menu is {got["sel"]!r}, expected {sel!r}')
    if got['title'] != title: fails.append(f'title is {got["title"]!r}, expected {title!r}')
    if got['err3d']: fails.append('3D view failed to start')
    if sel == 'en':
        left = sorted({l.strip() for l in got['text'].split('\n') if CJK.search(l)})
        # the language menu lists the Chinese language names on purpose
        left = [l for l in left if not re.fullmatch(r'(繁體中文|简体中文|English|\s)+', l)]
        if left: fails.append('untranslated text in English UI: ' + ' | '.join(left[:5]))
    if scenario:
        try:
            page.evaluate("() => { document.querySelector('[data-task]').click(); document.querySelector('#mcOk').click(); }")
            page.wait_for_selector('#tkGrade', state='attached', timeout=5000)
            page.evaluate("() => document.querySelector('#tkGrade').click()")
            page.wait_for_selector('#mTask.on', state='attached', timeout=5000)
            if not page.evaluate("() => /\\d/.test(document.querySelector('#mTaskBox').innerText)"):
                fails.append('grading dialog shows no score')
            page.evaluate("() => { document.querySelector('#mTask [data-close]').click(); document.querySelector('#tkQuit').click(); document.querySelector('#mcOk').click(); }")
            page.evaluate("() => { document.querySelector('#demoGrid button[data-demo]').click(); document.querySelector('#mcOk').click(); }")
            page.wait_for_timeout(8000)
            if not page.evaluate("() => /DEMO/.test(document.querySelector('#nbText').textContent)"):
                fails.append('DEMO did not start')
        except Exception as e:  # noqa: BLE001
            fails.append('scenario failed: ' + str(e).split('\n')[0])
    fails += errors
    ctx.close()
    return fails


def main():
    if not (ROOT / 'src/js/i18n/messages.generated.js').exists():
        sys.exit('Run `python tools/build.py` first.')
    srv, base = start_server()
    failed = 0
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(channel='chrome', headless='--headed' not in sys.argv, args=LAUNCH_ARGS)
        except Exception:  # noqa: BLE001 - Chrome not installed
            browser = p.chromium.launch(headless='--headed' not in sys.argv, args=LAUNCH_ARGS)
        for target, path in (('build', '/index.html'), ('dev', '/src/index.html')):
            for i, (locale, lang, sel, title) in enumerate(CASES):
                fails = check_page(browser, base + path, locale, lang, sel, title, scenario=i in (0, 2))
                print(f'{"FAIL" if fails else "ok  "}  {target:5s} {locale}')
                for f in fails: print('        ' + f[:300])
                failed += bool(fails)
        browser.close()
    srv.shutdown()
    print('All checks passed.' if not failed else f'{failed} check(s) failed.')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
