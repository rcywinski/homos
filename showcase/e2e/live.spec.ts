/**
 * The "Live" page in a real browser (phase 5, step 5.3): the page, the summary, the original paper panel, the
 * notice, the Live/assistant switch, nothing leaks and nothing is sent. Live is the home page (`/`) and the assistant
 * is at /assistant/. The chat server forwards /live/api to the stand-in bot (showcase/e2e/live-fixture-bot.ts); the
 * "main" server has no Live forward, for the "Live not configured" path.
 */
import { expect, test } from '@playwright/test';

const LIVE = 'http://127.0.0.1:8812';
const MAIN = 'http://127.0.0.1:8801';
const LIVE_DOWN = 'http://127.0.0.1:8813';

test('Live: notice, summary, six pool cards, events; only same-origin GETs', async ({ page }) => {
  const requests: { method: string; url: string }[] = [];
  page.on('request', (r) => requests.push({ method: r.method(), url: r.url() }));
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${LIVE}/`);
  await expect(page.locator('.live-notice').first()).toContainText('No wallet is connected and no transaction is ever sent');
  await expect(page.locator('.live-preview')).toHaveCount(0); // the preview notice exists only in a preview build
  await expect(page.locator('.paper-pool-card')).toHaveCount(6);
  const stats = page.locator('.morning-summary .morning-stat-value');
  // Four open, one of them out of range at its latest sample: 3 of 6 in range.
  await expect(stats.nth(1)).toHaveText('3/6');
  await expect(stats.nth(0)).toHaveText(/^\$60,\d{3}\.\d{2}$/);
  await expect(stats.nth(2)).toHaveText('$60.00'); // 10+11+12+13+14 (the pending pool has none)
  await expect(page.getByText('Recent events')).toBeVisible();
  await expect(page.locator('.paper-event-row')).toHaveCount(3);
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/0x[0-9a-fA-F]{40}/);
  expect(text).not.toMatch(/https?:\/\//);
  expect(text).not.toContain('/Users/');
  await expect(page.locator('form, input, textarea, select')).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(requests.every((r) => r.method === 'GET' && r.url.startsWith(LIVE))).toBe(true);
  expect(requests.some((r) => r.url.startsWith(`${LIVE}/live/api/paper?hours=168`))).toBe(true);
  expect(errors).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('Live: networks, start dates, value ranges, telemetry, observation analysis, walk-forward caption', async ({ page }) => {
  await page.goto(`${LIVE}/`);
  await expect(page.locator('.paper-pool-card')).toHaveCount(6);
  const headers = page.locator('.paper-pool-header');
  await expect(headers.nth(0)).toContainText('USDC/WETH · 0.30% · Ethereum');
  // Pending after a complete read with too few trades: the honest line, and the original network text is not shown.
  const arb = page.locator('.paper-pool-card', { hasText: 'Arbitrum' });
  await expect(arb.locator('.paper-pool-note')).toHaveText('too few trades in the last 24 hours to compute market statistics (fewer than 10); no position opened yet.');
  expect(await arb.innerText()).not.toContain('waiting for market data from the network');
  // Open, stale and quiet: the stale line says the last read found too few trades.
  await expect(page.locator('.paper-pool-card', { hasText: 'WETH/USDC · 0.30% · Base' }).locator('.paper-pool-note')).toHaveText(
    /^market statistics last read (\d+ min|\d+ h) ago; the last read found too few trades; fees are accrued on the last known yield\.$/,
  );
  await expect(page.locator('.paper-pool-start')).toHaveCount(6);
  // The line dates the current range (openedAt, 5 h ago in the fixture), not the start of watching (startedAt, 6 h ago).
  await expect(page.locator('.paper-pool-start', { hasText: /^current range opened / })).toHaveCount(4);
  await expect(page.locator('.paper-pool-start', { hasText: /^in cash; last range opened / })).toHaveCount(1);
  await expect(page.locator('.paper-pool-start', { hasText: 'not started yet' })).toHaveCount(1);
  const hhmm = (msAgo: number) => page.evaluate((ms) => new Date(Date.now() - ms).toLocaleString('pl-PL', { hour: '2-digit', minute: '2-digit' }), msAgo);
  const startLine = await page.locator('.paper-pool-start').first().innerText();
  // The fixture was written when its server started, a few minutes before this test: 5 h ago, give or take.
  const near5h = await Promise.all([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((m) => hhmm(5 * 3_600_000 + m * 60_000)));
  expect(near5h.some((t) => startLine.includes(t)), startLine).toBe(true);
  // The start line is its own line under the header, left-aligned with the pool name, above the statistics row.
  const card = page.locator('.paper-pool-card').first();
  const head = await card.locator('.paper-pool-header').boundingBox();
  const start = await card.locator('.paper-pool-start').boundingBox();
  const startText = await card.locator('.paper-pool-start').evaluate((el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    return r.getBoundingClientRect();
  });
  const stats = await card.locator('.paper-pool-start ~ *').first().boundingBox();
  expect(Math.abs(startText.left - head!.x)).toBeLessThanOrEqual(2);
  expect(start!.y).toBeGreaterThanOrEqual(head!.y + head!.height - 1);
  expect(stats!.y).toBeGreaterThanOrEqual(start!.y + start!.height - 1);
  await expect(page.locator('.paper-range-caption', { hasText: 'value shown:' })).toHaveCount(5);
  await expect(page.locator('.paper-event-pool').first()).toContainText(/· (Ethereum|Base|Arbitrum)$/);
  await page.locator('.telemetry-title', { hasText: 'Bot telemetry' }).click();
  await expect(page.locator('.telemetry-table').first()).toBeVisible();
  await page.locator('.telemetry-title', { hasText: 'Observation analysis' }).click();
  await expect(page.locator('.observation-pool-block svg').first()).toBeVisible();
  await expect(page.locator('.observation-walkforward-table')).toHaveCount(2);
  await expect(page.locator('.live-walkforward-note')).toContainText('computed on 22.09.2026 and fixed');
  // 5.4 review follow-ups: no raw state button, no watched positions, units on the cbBTC rows, the rule notes, the
  // fee-yield example, networks in the analysis titles, English strategy names, scale captions.
  await expect(page.getByRole('button', { name: 'Raw JSON' })).toHaveCount(0);
  await expect(page.getByText('Positions watched by the bot')).toHaveCount(0);
  await expect(page.locator('.telemetry-table th', { hasText: 'Fee yield of the active tick, %/day' })).toHaveCount(1);
  await expect(page.locator('.telemetry-table td', { hasText: 'WETH per cbBTC' })).toHaveCount(2);
  await expect(page.locator('.telemetry-table td', { hasText: '$100,000/cbBTC' })).toHaveCount(2);
  await expect(page.locator('.live-rule-note')).toContainText('plays ALGORITHM v1.2 on all six pools');
  await expect(page.locator('.live-telemetry-note')).toContainText('FlatWide hybrid');
  await expect(page.locator('.live-telemetry-note')).toContainText('Example, mainnet-usdc-weth-030 · Ethereum: 2.560%/day × 2 × 60 / 3,000 ticks = 0.102%/day');
  await expect(page.locator('.observation-pool-title', { hasText: 'USDC/WETH · 0.30% · Ethereum' })).toHaveCount(2);
  await expect(page.locator('.observation-walkforward-table td', { hasText: 'Passive ±50%' })).toHaveCount(1);
  await expect(page.locator('.observation-walkforward-table td', { hasText: 'Pasywny' })).toHaveCount(0);
  await expect(page.locator('.observation-chart-scale').first()).toContainText(/price scale shown: [\d,.]+ to [\d,.]+ · EMA gap scale shown: -5\.0% to [-\d.]+% \(safety-switch threshold -5%\)/);
  await expect(page.locator('.live-notice').first()).not.toContainText('the same algorithm');
  await expect(page.locator('.live-fee-note')).toContainText('upper estimate');
  // Statistics age: a column in telemetry, and a line on the stale pool's card only.
  await expect(page.locator('.telemetry-table th', { hasText: 'Statistics age' })).toHaveCount(1);
  // the fixture is written when its server starts, so the age grows during a long suite: match the form, not the minute
  await expect(page.locator('.telemetry-table td', { hasText: /^\d+ min ago \(last read 8 of 8 chunks failed\)$/ })).toHaveCount(1);
  await expect(page.locator('.paper-pool-note')).toHaveCount(3); // stale+incomplete, stale+quiet, pending+quiet
  await expect(page.locator('.paper-pool-card', { hasText: 'USDC/WETH · 0.05% · Ethereum' }).locator('.paper-pool-note')).toHaveText(
    /^market statistics last read \d+ min ago; the last 24 h read was incomplete \(8 of 8 chunks failed\); fees are accrued on the last known yield\.$/,
  );
  // 5.5: both rankings, read-only, with the dated note.
  await page.locator('.telemetry-title', { hasText: 'Daily ranking (TOP 10)' }).click();
  await page.locator('.telemetry-title', { hasText: 'WIDE ranking' }).click();
  await expect(page.locator('.topranking-status-in')).toHaveCount(1); // the simulation's pool
  await expect(page.getByText('WETH-USDT').first()).toBeVisible();
  await expect(page.getByText('TBTC-WBTC').first()).toBeVisible();
  await expect(page.locator('.live-ranking-note')).toHaveCount(2); // inside each ranking section
  await expect(page.locator('.live-ranking-note').first()).toContainText('fixed results of the research period');
  await expect(page.locator('.live-ranking-note').first()).toContainText('LP position / holding the two tokens 50/50 / the difference');
  await expect(page.locator('.telemetry-table th', { hasText: 'full run' })).toHaveCount(0);
  // Each note sits inside the section it explains.
  for (const cls of ['live-telemetry-note', 'live-walkforward-note', 'live-ranking-note']) {
    expect(await page.locator(`.telemetry-section .${cls}`).count(), cls).toBeGreaterThan(0);
  }
  await expect(page.locator('.live-ranking-note').first()).toContainText('17.08.2026 and 19.08.2026');
  const rankingText = await page.locator('body').innerText();
  expect(rankingText).not.toMatch(/https?:\/\//);
  expect(rankingText).not.toMatch(/0x[0-9a-fA-F]{40}/);
  await expect(page.locator('button', { hasText: /open|enter|add/i })).toHaveCount(0);
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/https?:\/\//);
  expect(text).not.toContain('/Users/');
  expect(text).not.toMatch(/0x[0-9a-fA-F]{40}/);
});

test('Site header: Live is the home page and the first tab, the assistant the second; links both ways', async ({ page }) => {
  await page.goto(`${LIVE}/`);
  const nav = page.getByRole('navigation', { name: 'Site sections' });
  await expect(page.locator('.site-header-name')).toHaveText('DeFi liquidity-provision trading system');
  await expect(page).toHaveTitle(/^DeFi liquidity-provision trading system/);
  const tabs = nav.getByRole('link');
  await expect(tabs).toHaveCount(2);
  await expect(tabs.nth(0)).toContainText('Live simulation');
  await expect(tabs.nth(1)).toContainText('AI assistant');
  await expect(tabs.nth(0)).toHaveAttribute('aria-current', 'page');
  await expect(tabs.nth(1)).not.toHaveAttribute('aria-current', 'page');
  await expect(tabs.nth(1)).toContainText('Ask about the closed 2026 project');
  for (const tab of await tabs.all()) expect((await tab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await tabs.nth(1).click();
  await expect(page).toHaveURL(`${LIVE}/assistant/`);
  await expect(page.getByRole('navigation', { name: 'Site sections' }).getByRole('link', { name: /AI assistant/ })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByTestId('honesty-notice')).toBeVisible();
  await page.getByTestId('crosslink-live').click();
  await expect(page).toHaveURL(`${LIVE}/`);
  await expect(page.getByRole('heading', { name: /Live: paper trading/ })).toBeVisible();
  await page.goto(`${LIVE}/assistant/`);
  await page.locator('.site-header-name').click();
  await expect(page).toHaveURL(`${LIVE}/`);
});

test('First screen: the conclusion, the demonstration notice and the call to action, before the portfolio figures', async ({ page }) => {
  for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto(`${LIVE}/`);
    const conclusion = page.getByTestId('honesty-notice');
    const demo = page.locator('.live-statements .live-notice').first();
    const cta = page.getByTestId('cta-assistant');
    await expect(conclusion).toContainText('the strategy did not reliably beat simply holding the tokens');
    await expect(conclusion).toContainText('Nothing here is investment or trading advice');
    await expect(demo).toContainText('No wallet is connected and no transaction is ever sent');
    await expect(cta).toContainText('Ask the AI assistant about this project');
    await expect(page.locator('.paper-pool-card')).toHaveCount(6);
    const w = viewport.width;
    const box = async (l: ReturnType<typeof page.locator>) => (await l.boundingBox())!;
    const c = await box(conclusion);
    const d = await box(demo);
    const a = await box(cta);
    const figures = await box(page.locator('.morning-summary'));
    const firstChart = await box(page.locator('.paper-pool-card svg').first());
    // Order: conclusion, demonstration notice, call to action, then the figures and the charts.
    expect(c.y, `${w}: conclusion above the notice`).toBeLessThan(d.y);
    expect(d.y, `${w}: notice above the call to action`).toBeLessThan(a.y);
    expect(a.y + a.height, `${w}: call to action above the figures`).toBeLessThanOrEqual(figures.y + 1);
    expect(a.y + a.height, `${w}: call to action above the first chart`).toBeLessThanOrEqual(firstChart.y);
    // The conclusion is at least as prominent as the demonstration notice.
    const size = (l: ReturnType<typeof page.locator>) => l.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(await size(conclusion), `${w}: conclusion font size`).toBeGreaterThanOrEqual(await size(demo));
    // On a desktop all three are on the first screen without scrolling.
    if (w >= 1280) expect(a.y + a.height, 'call to action within the first screen').toBeLessThanOrEqual(viewport.height);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${w}: no horizontal scroll`).toBeLessThanOrEqual(0);
  }
});

test('Call to action: opens the assistant with the example question filled in, nothing sent', async ({ page }) => {
  const sent: string[] = [];
  page.on('request', (r) => {
    if (r.method() !== 'GET' || /\/api\/(ask|guest)/.test(r.url())) sent.push(`${r.method()} ${r.url()}`);
  });
  await page.goto(`${LIVE}/`);
  await page.getByTestId('cta-assistant').click();
  await expect(page).toHaveURL(`${LIVE}/assistant/?example=holding`);
  await expect(page.getByLabel('Your question')).toHaveValue('Why did the strategy not beat simply holding the tokens?');
  await page.waitForTimeout(800);
  expect(sent).toEqual([]);
  await expect(page.getByTestId('chat-explanation')).toHaveCount(0);
  // Only the fixed ids are read: any other value leaves the input empty.
  for (const q of ['?example=nope', '?example=constructor', '?example=%3Cb%3Ex', '?question=hello']) {
    await page.goto(`${LIVE}/assistant/${q}`);
    await expect(page.getByLabel('Your question'), q).toHaveValue('');
  }
});

test('Both pages stay light under a dark colour scheme, with no horizontal scroll', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  for (const url of [`${LIVE}/`, `${LIVE}/assistant/`]) {
    await page.goto(url);
    await expect(page.locator('.site-header')).toBeVisible();
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const [r, g, b] = bg.match(/\d+/g)!.map(Number);
    expect(r + g + b, `${url} body ${bg}`).toBeGreaterThan(600); // light
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, url).toBeLessThanOrEqual(0);
  }
});

test('Live not configured: / redirects to the assistant, no Live link, the Live paths are the plain 404', async ({ page, request }) => {
  await page.goto(`${MAIN}/`);
  await expect(page).toHaveURL(`${MAIN}/assistant/`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('navigation', { name: 'Site sections' })).toHaveCount(0);
  await expect(page.locator('.site-header-name')).toHaveText('DeFi liquidity-provision trading system');
  await expect(page.getByTestId('crosslink-live')).toHaveCount(0);
  expect(await page.locator('body').innerText()).not.toMatch(/Live simulation|See it running/);
  await expect(page.getByRole('link', { name: 'Live' })).toHaveCount(0);
  for (const p of ['/live', '/live/', '/live/live.js', '/live/api/state']) {
    const r = await request.get(`${MAIN}${p}`);
    expect(r.status(), p).toBe(404);
    expect(await r.text(), p).toBe('Not found');
  }
});

test('Live configured: the old /live/ address is the plain 404, the API paths are unchanged', async ({ request }) => {
  const old = await request.get(`${LIVE}/live/`);
  expect(old.status()).toBe(404);
  expect(await old.text()).toBe('Not found');
  expect((await request.get(`${LIVE}/live/api/state`)).status()).toBe(200);
  const health = await request.get(`${LIVE}/api/health`);
  expect(health.status()).toBe(200);
  expect((await health.json()).live).toBe(true);
});

test('Live configured but the bot API down: the panel says it is unavailable', async ({ page }) => {
  await page.goto(`${LIVE_DOWN}/`);
  await expect(page.getByText('Paper trading unavailable')).toBeVisible();
  await expect(page.locator('.live-notice').first()).toBeVisible();
});

test('Live: the forward refuses writes and unknown routes', async ({ request }) => {
  expect((await request.post(`${LIVE}/live/api/state`)).status()).toBe(404);
  expect((await request.get(`${LIVE}/live/api/ledger`)).status()).toBe(404);
  expect((await request.get(`${LIVE}/live/api/results/walkforward-x-720d-30d.json`)).status()).toBe(404);
  const r = await request.get(`${LIVE}/live/api/state`);
  expect(r.status()).toBe(200);
  const body = await r.text();
  expect(body).not.toContain('0x1111111111111111111111111111111111111111');
  expect(body).not.toContain('SECRETKEY');
});

test('Live: one malformed data file fails only its own section', async ({ page }) => {
  // A daily-model file of the wrong shape (as a broken nightly step could write) is served to the page.
  await page.route('**/live/api/wide-daily', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ generatedAt: 'x', params: {}, pools: { 'u-3': { windows: { w365: {} } } } }) }),
  );
  await page.goto(`${LIVE}/`);
  await expect(page.locator('.paper-pool-card')).toHaveCount(6);
  await page.locator('.telemetry-title', { hasText: 'WIDE ranking' }).click();
  await expect(page.locator('.live-section-failed')).toContainText('WIDE ranking: this section could not be shown.');
  await expect(page.locator('.paper-pool-card')).toHaveCount(6);
  await expect(page.locator('.telemetry-title', { hasText: 'Observation analysis' })).toBeVisible();
});
