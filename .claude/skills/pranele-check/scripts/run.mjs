// Runs manual-check cases in Chrome, takes screenshots and writes one shareable HTML report.
// Usage: node run.mjs <cases.mjs> <output folder>
// Env: BASE_URL, CHECK_PASSWORD, IDS (JSON of sample record names), PW_DIR (folder with playwright-core)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join, resolve } from "node:path"
import { pathToFileURL } from "node:url"

const [casesPath, outDir] = process.argv.slice(2)
const { BASE_URL, CHECK_PASSWORD, IDS = "{}", PW_DIR } = process.env
if (!casesPath || !outDir || !BASE_URL || !CHECK_PASSWORD || !PW_DIR) throw new Error("Missing arguments, see the header")
if (!/^http:\/\/(localhost|127\.0\.0\.1):/.test(BASE_URL)) throw new Error("Only run against a local test site")
const { chromium } = createRequire(join(resolve(PW_DIR), "x.js"))("playwright-core")
const { info, cases } = await import(pathToFileURL(resolve(casesPath)))
mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({ channel: "chrome", headless: true })
const results = []
for (const c of cases) {
	const context = await browser.newContext({ viewport: { width: 1360, height: 800 }, locale: "en-IN" })
	const page = await context.newPage()
	page.setDefaultTimeout(12000)
	const r = { id: c.id, title: c.title, as: c.as, steps: c.steps, checks: [], shots: [], consoleErrors: [], status: "Pass" }
	page.on("pageerror", (e) => r.consoleErrors.push(e.message))
	const check = (text, ok, actual = "") => {
		r.checks.push({ text, ok: Boolean(ok), actual: String(actual) })
		if (!ok) r.status = "Fail"
	}
	const tools = {
		page,
		ids: JSON.parse(IDS),
		check,
		login: async (email) => {
			await context.clearCookies()
			const res = await context.request.post(`${BASE_URL}/api/method/login`, { form: { usr: email, pwd: CHECK_PASSWORD } })
			if (!res.ok()) throw new Error(`Login failed for ${email}: ${res.status()}`)
		},
		open: async (path) => {
			await page.goto(`${BASE_URL}/crm${path}`, { waitUntil: "load" })
			// The test site has no live updates, and the app keeps asking for them: do not wait for silence.
			await page.waitForLoadState("networkidle", { timeout: 3000 }).catch(() => {})
			await page.locator(".animate-pulse").first().waitFor({ state: "detached", timeout: 2000 }).catch(() => {})
		},
		text: () => page.locator("body").innerText(),
		// Calls the server as the signed-in person, the way someone would without using our screens.
		request: (method, path, body) =>
			page.evaluate(
				async ([method, path, body]) => {
					const res = await fetch(path, {
						method,
						headers: { "Content-Type": "application/json", Accept: "application/json", "X-Frappe-CSRF-Token": window.csrf_token },
						body: body ? JSON.stringify(body) : undefined,
					})
					return { status: res.status, body: await res.text() }
				},
				[method, path, body],
			),
		shot: async (caption) => {
			const file = `${c.id}-${r.shots.length + 1}.png`
			await page.screenshot({ path: join(outDir, file) })
			r.shots.push({ file, caption })
		},
	}
	try {
		await c.run(tools)
	} catch (e) {
		check("The case ran to the end", false, e.message.split("\n")[0])
		await tools.shot("Where the case stopped").catch(() => {})
	}
	await context.close()
	results.push(r)
	console.log(`${r.status.toUpperCase()} ${r.id} ${r.title}`)
	for (const k of r.checks) console.log(`   ${k.ok ? "ok  " : "FAIL"} ${k.text}${k.actual ? ` [${k.actual.slice(0, 200)}]` : ""}`)
	for (const k of new Set(r.consoleErrors)) console.log(`   page error: ${k.slice(0, 200)}`)
}
// Closing can take long; the report does not wait for it.
await Promise.race([browser.close(), new Promise((done) => setTimeout(done, 3000))])

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch])
const failed = results.filter((r) => r.status === "Fail").length
const img = (f) => `data:image/png;base64,${readFileSync(join(outDir, f)).toString("base64")}`
const badge = (s) => `<span class="badge ${s.toLowerCase()}">${s}</span>`
writeFileSync(
	join(outDir, "report.html"),
	`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(info.title)}</title>
<style>body{font:15px/1.5 system-ui,sans-serif;color:#1c1c1c;background:#fff;max-width:960px;margin:32px auto;padding:0 20px}h1{font-size:26px;margin:0 0 4px}h2{font-size:18px;margin:0}table{border-collapse:collapse;width:100%;margin:12px 0}th,td{border:1px solid #ddd;padding:7px 10px;text-align:left;vertical-align:top}th{background:#f5f5f5}section{border-top:1px solid #ddd;padding:24px 0;break-inside:avoid-page}img{width:100%;border:1px solid #ddd;border-radius:6px}figure{margin:16px 0}figcaption{color:#555;font-size:13px;margin-bottom:6px}.badge{font-size:12px;font-weight:600;padding:2px 9px;border-radius:99px}.pass{background:#dff3e4;color:#14572a}.fail{background:#fbdfdf;color:#8a1616}.muted{color:#555}</style>
<h1>${esc(info.title)}</h1><p class="muted">${esc(info.where)} Checked ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}.</p>
<p><b>${results.length - failed} of ${results.length} test cases passed.</b> ${esc(info.summary)}</p>
<table><tr><th>No.</th><th>Test case</th><th>Signed in as</th><th>Result</th></tr>${results.map((r) => `<tr><td>${r.id}</td><td>${esc(r.title)}</td><td>${esc(r.as)}</td><td>${badge(r.status)}</td></tr>`).join("")}</table>
${results
	.map(
		(r) => `<section><h2>${r.id} ${esc(r.title)} ${badge(r.status)}</h2><p class="muted">Signed in as ${esc(r.as)}</p>
<table><tr><th>Step</th><th>Expected</th></tr>${r.steps.map((s) => `<tr><td>${esc(s.step)}</td><td>${esc(s.expected)}</td></tr>`).join("")}</table>
<ul>${r.checks.map((k) => `<li>${k.ok ? "Passed" : "<b>Failed</b>"}: ${esc(k.text)}${k.ok || !k.actual ? "" : ` <span class="muted">(got: ${esc(k.actual)})</span>`}</li>`).join("")}</ul>
${r.shots.map((s) => `<figure><figcaption>${esc(s.caption)}</figcaption><img alt="${esc(s.caption)}" src="${img(s.file)}"></figure>`).join("")}</section>`,
	)
	.join("")}</html>`,
)
writeFileSync(join(outDir, "results.json"), JSON.stringify(results, null, 1))
process.exit(failed ? 1 : 0)
