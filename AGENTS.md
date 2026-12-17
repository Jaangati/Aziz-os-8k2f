# Atlas project instructions

For every design or development task, read the root DESIGN.md before editing. Follow its typography, spacing, color, component, interaction and responsive rules across every module. Reuse the semantic tokens in app/foundations.css. Keep product behavior, owner access and data intact during visual changes.

Run node --test tests/design.test.mjs and check the affected views at desktop and phone widths. For Pages, run the build followed by tests/design_browser.py with Playwright and CHROMIUM_PATH. Document any unverified states. Ship generated assets only as part of a tested release.
