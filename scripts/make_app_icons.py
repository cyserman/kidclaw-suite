#!/usr/bin/env python3
"""Generate PWA icons and their contact sheet with Python Playwright.

Install playwright, Chromium (playwright install chromium or --chromium PATH),
and the system Noto Color Emoji font before running this script.
"""

import argparse
from base64 import b64encode
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
APPS = {
    "kidclaw-explorer": "🧭",
    "kidatlas": "☁️",
    "recorder-quest": "🎵",
    "heart-pocket-reader": "🌙",
    "builders-bench": "🔨",
    "harmonica-quest": "🎶",
}
PUBLIC_APPS = {"kidclaw-explorer", "heart-pocket-reader"}
NAVY = "#0f172a"
AMBER = "#f59e0b"
VARIANTS = (
    ("icon-192.png", 192, False),
    ("icon-512.png", 512, False),
    ("icon-192-maskable.png", 192, True),
    ("icon-512-maskable.png", 512, True),
    ("apple-touch-icon.png", 180, False),
    ("favicon.png", 32, False),
)


def make_svg(glyph, maskable=False):
    radius = 0 if maskable else 104
    glyph_size = 205 if maskable else 240
    return f"""
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <rect width="512" height="512" rx="{radius}" fill="{NAVY}"/>
      <text x="256" y="250" dominant-baseline="central" text-anchor="middle"
            font-family="Noto Color Emoji" font-size="{glyph_size}">{glyph}</text>
      <path transform="translate(340 340) scale(0.85)"
            d="M0 12 C-24 -15 -49 8 -32 29 L0 60 L32 29 C49 8 24 -15 0 12Z"
            fill="{AMBER}"/>
    </svg>
    """


def render_icon(page, glyph, size, output, maskable=False):
    page.set_viewport_size({"width": size, "height": size})
    page.set_content(f"""
        <style>body {{ margin: 0 }} svg {{ display: block; width: 100vw; height: 100vh }}</style>
        {make_svg(glyph, maskable)}
    """)
    page.evaluate("document.fonts.ready")
    page.screenshot(path=str(output), omit_background=True)


def render_contact_sheet(page, icons):
    headings = "".join(f"<th>{name.removesuffix('.png')}</th>" for name, _, _ in VARIANTS)
    rows = []
    for app, paths in icons.items():
        images = []
        for path in paths:
            encoded = b64encode(path.read_bytes()).decode("ascii")
            images.append(f'<td><img src="data:image/png;base64,{encoded}" alt=""></td>')
        rows.append(f"<tr><th>{app}</th>{''.join(images)}</tr>")

    page.set_viewport_size({"width": 1040, "height": 770})
    page.set_content(f"""
        <style>
          body {{ margin: 28px; color: {NAVY}; background: #f1f5f9; font: 16px system-ui }}
          h1 {{ margin: 0 0 16px }}
          table {{ width: 100%; text-align: center; border-collapse: collapse }}
          th, td {{ padding: 8px; border-bottom: 1px solid #cbd5e1 }}
          tbody th {{ text-align: left }}
          img {{ display: block; max-width: 100px; height: auto; margin: auto }}
        </style>
        <h1>KidClaw Suite app icons</h1>
        <table><thead><tr><th>App</th>{headings}</tr></thead>
        <tbody>{''.join(rows)}</tbody></table>
    """)
    page.screenshot(path=str(ROOT / "portal" / "brand" / "app-icon-preview.png"), full_page=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chromium", help="Path to a system Chromium executable")
    args = parser.parse_args()
    icons = {}
    (ROOT / "portal" / "brand").mkdir(parents=True, exist_ok=True)

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=args.chromium)
        page = browser.new_page()
        for app, glyph in APPS.items():
            public_dir = ROOT / "apps" / app
            if app in PUBLIC_APPS:
                public_dir /= "public"
            icon_dir = public_dir / "icons"
            icon_dir.mkdir(parents=True, exist_ok=True)
            icons[app] = []
            for name, size, maskable in VARIANTS:
                output = public_dir / name if name == "favicon.png" else icon_dir / name
                render_icon(page, glyph, size, output, maskable)
                icons[app].append(output)

        render_contact_sheet(page, icons)
        browser.close()


if __name__ == "__main__":
    main()
