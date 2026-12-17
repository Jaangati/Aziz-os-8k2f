---
version: alpha
name: Atlas
description: A private daily planner with dark glass, teal light and champagne details.
colors:
  graphite: "#f4f5ef"
  paper: "#101c1e"
  canvas: "#05090b"
  line: "#304547"
  muted: "#afc2c2"
  selection: "#173b3c"
  violet: "#94e1d4"
rounded:
  panel: 18px
  control: 12px
  icon: 10px
---

# Atlas design system

## 1. Visual theme and atmosphere

Build a calm personal workspace. Keep the orbital A, wordmark and stationary logo within the animated particle sphere. Use dark glass throughout, lit by a restrained teal radial glow. On Today, route curved paths from the violet particle core through selectable life areas to the original destinations. Give the user's next action visual priority.

## 2. Color palette and roles

Use the semantic palette above through app/foundations.css. Graphite is the historical token name for light text. Champagne #f1d5a5 carries primary actions on dark glass. Muted carries dates and descriptions. Line separates adjacent surfaces. Selection and mint indicate active states. Reserve #ffaaa8 for destructive actions and #f1d5a5 for warnings. Always pair a status color with text. Retain original bank artwork. No decorative blue.

## 3. Typography

Use Host Grotesk when installed, then system UI. Page titles scale from 26 to 34 px at weight 650. Section titles use 16 px at 600. Body uses 14 px with 1.5 line height. Supporting details use 12–13 px. Use tabular numerals for money and dates. Label currency, period and source. Distinguish missing information from zero.

## 4. Components

Use one primary action per group. Champagne filled buttons, outlined secondary actions and teal selection. The control height is independent of the radius. Use 40 px desktop controls and 44 px mobile controls. Icons are Lucide line icons with 1.75 stroke, typically 18 px. Preserve accessible names and visible keyboard focus. Use a native dialog or equivalent focus management. Make empty states explain the first action. Keep the planner date and period visible.

## 5. Layout

Use a 4 px spacing scale with 12 px gaps and 16 px panel padding. Keep the sidebar grouped by purpose. Keep one heading per view. Align financial figures to the right in rows. Group values by currency. Limit competing charts and keep labels outside the plotted values.

## 6. Depth and elevation

On small screens collapse the map into a compact switcher. Keep all routes available without motion. Use one-pixel lines on resting panels, a soft shadow for overlays and a subtle rise for pointer hover. Use 160 ms transitions for controls and 220 ms for panel entrances. Avoid layout movement when hovering. Respect reduced motion and preserve the static hero mark.

## 7. Guardrails

Keep the current account, record data and route intact during visual changes. Preserve input and selection on errors. Never add invented payments, chart values or progress. Avoid repeated headings, decorative gradients on every tile, unlabeled controls and nested scrolling except bounded dialogs.

## 8. Responsive behavior

At 1000 px collapse the four wealth metrics into pairs. At 650 px use touch sizing and a compact toolbar. Preserve the bottom navigation and safe area. At 390 px wrap long amounts and names. Do not hide overflow to mask layout errors. Test keyboard, focus, hover, reduced motion, error and empty states.

## 9. Agent prompt guide

Read this file before implementation. Reuse tokens and components. Start with the main user decision. Check the affected view at phone and desktop widths, run design regression tests, and report remaining gaps. Update rules and tests together for intentional changes.

Format adapted from [VoltAgent's collection](https://github.com/VoltAgent/awesome-design-md). [Linear](https://github.com/VoltAgent/awesome-design-md/blob/main/design-md/linear.app/DESIGN.md) informed typography and hierarchy. Atlas keeps its own palette and dark surfaces.
