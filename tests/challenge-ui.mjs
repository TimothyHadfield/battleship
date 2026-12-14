// Challenge games + game log, headless: node tests/challenge-ui.mjs <url> [shotDir]
import { check } from '../../_profile/tools/challenge-check.mjs';
const sheet = (p) => p.locator('[data-opp="computer"]');
const open = async (p) => { if (!(await sheet(p).isVisible().catch(() => false))) { await p.locator('[data-act="newsheet"]:visible, [data-act="again"]:visible').first().click(); await p.waitForTimeout(300); } };
await check({
  game: 'battleship', url: process.argv[2], out: process.argv[3],
  ready: async (p) => { const no = p.getByText('No thanks', { exact: true }); if (await no.isVisible().catch(() => false)) await no.click(); await p.waitForTimeout(150); },
  setup: async (p) => { const close = p.locator('#sheet [data-act="close"]'); if (await close.isVisible().catch(() => false) && !(await sheet(p).isVisible())) { await close.click(); await p.waitForTimeout(300); await p.locator('[data-act="again"]:visible').click(); await p.waitForTimeout(300); } await open(p); await sheet(p).click(); await p.click('[data-level="easy"]'); await p.waitForTimeout(150); },
  start: async (p) => { await p.click('[data-act="start"]'); const q = p.locator('.pf-dlg [data-a="1"]'); if (await q.isVisible().catch(() => false)) await q.click(); await p.waitForTimeout(300); await p.click('[data-act="ready"]'); await p.waitForTimeout(400); },
  off: (p) => p.evaluate(() => !document.querySelector('#info [data-act="undo"], #info [data-act="best"], #info .tog')),
  move: async (p) => { await p.waitForFunction(() => document.querySelector('#bigGrid .cell.open') && document.querySelector('.firing'), null, { timeout: 9000 }); await p.locator('#bigGrid .cell.open').nth(40).click(); await p.click('[data-act="fire"]'); await p.waitForTimeout(1500); },
  resume: () => {},
  leave: async (p) => { await open(p); await p.click('[data-act="start"]'); },
  finish: async (p) => { for (let i = 0; i < 2000; i++) { if (await p.evaluate(() => Profile.log().at(-1) && !Profile.openGame())) return; const c = p.locator('.firing .cell.open'); const n = await c.count(); if (n && await p.locator('[data-act="fire"]').isVisible().catch(() => false)) { await p.evaluate(() => { const l = [...document.querySelectorAll('.firing .cell.open')]; if (l.length) { l[Math.floor(Math.random() * l.length)].click(); const f = document.querySelector('[data-act="fire"]'); if (f && !f.disabled) f.click(); } }); } await p.waitForTimeout(120); } },
  finishMs: 10000, need: ['n', 'f', 'k', 'l', 'v', 'o', 'sc', 'os'], x: ['acc', 'aim', 'sunk', 'lost', 'run'],
});
