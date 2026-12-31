import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

// WCAG relative luminance from CSS OKLCH colors, converted to linear sRGB.
function luminance(color: string) {
  const match = color.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/)
  assert.ok(match, `Unexpected color syntax: ${color}`)
  const [L, C, hue] = match.slice(1).map(Number)
  const a = C * Math.cos(hue * Math.PI / 180)
  const b = C * Math.sin(hue * Math.PI / 180)
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3
  const m = (L - .1055613458 * a - .0638541728 * b) ** 3
  const s = (L - .0894841775 * a - 1.291485548 * b) ** 3
  const [r, g, blue] = [
    4.0767416621 * l - 3.3077115913 * m + .2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s,
    -.0041960863 * l - .7034186147 * m + 1.707614701 * s,
  ].map(channel => Math.max(0, Math.min(1, channel)))
  return .2126 * r + .7152 * g + .0722 * blue
}

function ratio(a: string, b: string) {
  const x = luminance(a)
  const y = luminance(b)
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05)
}

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8")
for (const selector of [":root", ".dark"]) {
  test(`readable contrast in ${selector}`, () => {
    const block = css.slice(css.indexOf(selector + " {")).split("}")[0]
    const colors = Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(oklch\([^;]+\));/g)].map(m => [m[1], m[2]]))
    for (const surface of ["background", "card", "popover", "muted", "secondary"]) {
      for (const ink of ["foreground", "muted-foreground", "primary-ink"]) {
        const value = ratio(colors[ink], colors[surface])
        assert.ok(value >= 4.5, `${ink} on ${surface}: ${value.toFixed(2)}:1`)
      }
      const boundary = ratio(colors.input, colors[surface])
      assert.ok(boundary >= 3, `input boundary on ${surface}: ${boundary.toFixed(2)}:1`)
    }
    assert.ok(ratio(colors.primary, colors["primary-foreground"]) >= 4.5)
  })
}
