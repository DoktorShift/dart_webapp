// Run against an already-running local build, e.g. node scripts/check-match-night.mjs 3000 webkit.
// Isolated browser storage, no remote requests, no live relay writes.
import assert from "node:assert/strict"
import { chromium, webkit } from "playwright"

const port = Number(process.argv[2] ?? 3000)
const url = "http://127.0.0.1:" + port
const browser = await (process.argv[3] === "webkit" ? webkit : chromium).launch()
const context = await browser.newContext({ locale: "en-US", serviceWorkers: "block", reducedMotion: "reduce" })
const page = await context.newPage()
const errors = []
page.on("pageerror", (error) => errors.push(error.message))
await context.route("**/*", (route) => (new URL(route.request().url()).origin === url ? route.continue() : route.abort()))
await context.routeWebSocket(/^wss?:/, (socket) => socket.close())
page.setDefaultTimeout(9000)
const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
const tap = (name) => button(name).first().click()
const check = async (label) => {
  await page.waitForTimeout(260)
  const overflow = await page.evaluate(() =>
    [...document.querySelectorAll("main, [role=dialog], .night-home, .night-pick, .night-nav, .night-strip, [data-scroll-container]")]
      .filter((node) => node.clientWidth && node.scrollWidth > node.clientWidth + 2)
      .map((node) => node.className),
  )
  assert.deepEqual(overflow, [], label)
  assert.deepEqual(errors, [], label)
  console.log("OK", label)
}

try {
  await page.goto(url)
  await button("Choose players").first().waitFor()
  // The saved score can differ from the server-rendered default on a return visit.
  await page.evaluate(() => localStorage.setItem("dart-scorer.rules.v1", JSON.stringify({ x01: { startScore: 301 } })))
  await page.reload()
  await page.getByRole("heading", { name: "301", exact: true }).waitFor()
  await check("Saved rules on reload")
  await page.evaluate(() => localStorage.removeItem("dart-scorer.rules.v1"))
  await page.reload()
  await button("Choose players").first().waitFor()
  for (const [width, height] of [
    [320, 548],
    [390, 844],
    [568, 320],
    [640, 740],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height })
    await check("Play " + width)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await tap(/^Practice/)
  await tap(/^Practice board/)
  await tap("Done")
  await tap("Players")
  await tap("Clubs")
  await tap("Tournaments")
  await tap("Standings")
  await tap("Players")
  await page.locator(".night-pick button[aria-pressed=true]").filter({ hasText: "Tournaments" }).waitFor()
  await tap("Friends")
  await check("Social navigation and section restoration")
  await tap("Profile")
  await tap("Settings")
  await page.locator("summary").filter({ hasText: "Appearance" }).click()
  await page.getByRole("radio", { name: "Light" }).click()
  await page.locator("html.light").waitFor()
  await check("Settings and theme")
  await tap("Play")
  await tap(/With friends/)
  await tap("Done")
  const inputs = page.locator(".night-setup input[type=text],.night-setup input:not([type])")
  await inputs.nth(0).fill("Mia")
  await inputs.nth(1).fill(" mia ")
  assert.ok(await button("Start 501").isDisabled())
  await inputs.nth(1).fill("Leo")
  await tap("Cricket")
  await tap("X01")
  assert.equal(await inputs.first().inputValue(), "Mia")
  await button("Move Mia").press("ArrowDown")
  assert.equal(await inputs.first().inputValue(), "Leo")
  await check("Game modes and keyboard order")
  await tap("Start 501")
  await tap("Treble")
  await tap("T20")
  await page.locator(".night-score[aria-current]").filter({ hasText: "441" }).waitFor()
  await tap("Undo last dart")
  await page.locator(".night-score[aria-current]").filter({ hasText: "501" }).waitFor()
  // Repeated identical hits must be outside the scorer’s 70 ms contact bounce window.
  for (let dart = 0; dart < 3; dart++) {
    await tap("20")
    await page.waitForTimeout(100)
  }
  await tap("Menu")
  await tap("Visit history")
  await page.getByRole("dialog").getByText("60", { exact: true }).first().waitFor()
  await tap("Done")
  await tap("Menu")
  await tap("Invite viewers")
  await button("Show QR code").waitFor()
  assert.equal(await page.getByRole("dialog").locator("canvas").count(), 0)
  await tap("Done")
  await tap("Pause")
  await tap("Save and leave")
  await button("Continue").waitFor()
  await page.reload()
  await tap("Continue")
  await page.locator(".night-score").filter({ hasText: "441" }).waitFor()
  await check("Scoring, undo, menus, pause and restore")
} finally {
  await browser.close()
}
