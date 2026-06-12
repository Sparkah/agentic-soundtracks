/* Hackathon demo recorder v3: engine page + gameplay-first Bandlings proof.
 * The game segment starts from a fresh board, then uses the game's own bot
 * seams to tap, buy, hatch and merge so the canvas shows real progression.
 * Temp tool for Built in London 2026-06-12. */
'use strict';
let puppeteer;
try { puppeteer = require('puppeteer'); }
catch (_) { puppeteer = require('/Users/timmarkin/Agents/Shared/skills/game-factory/tools/node_modules/puppeteer'); }
const fs = require('fs');
const path = require('path');

const OUT = '/tmp/hackathon_video';
fs.mkdirSync(OUT, { recursive: true });
const GAME = 'file:///Users/timmarkin/Agents/Games/173_bandlings/index.html';
const PAGE = 'file:///Users/timmarkin/Agents/hackathons/13-vercel-built-in-london/site/index.html';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function newGamePage(browser, fresh) {
  const page = await browser.newPage();
  await page.setViewport({ width: 393, height: 852, deviceScaleFactor: 2 });
  await page.evaluateOnNewDocument(() => { window.__GF_AUTOSTART = 1; });
  await page.goto(GAME, { waitUntil: 'networkidle0' });
  await page.evaluate(f => {
    try {
      localStorage.clear();
      if (!f) localStorage.setItem('bandlings_seen_tutorial', '1');
    } catch (e) {}
  }, fresh);
  await page.reload({ waitUntil: 'networkidle0' });
  await sleep(800);
  return page;
}

async function recordIntro(browser) {
  // fresh profile: autostart lands in PLAYING with the concert preview armed;
  // first tap starts the full-band teaser, next tap skips to the sparse start
  const page = await newGamePage(browser, true);
  const rec = await page.screencast({ path: `${OUT}/band_intro.webm` });
  await sleep(1200);
  await page.mouse.click(196, 430);   // gesture -> concert preview (all 5 lanes)
  await sleep(4200);                  // let the teaser play out
  await page.mouse.click(196, 430);   // skip / land in real sparse start
  await sleep(1500);
  for (let i = 0; i < 4; i++) {       // stage taps: noise + audible blips
    await page.mouse.click(150 + (i % 2) * 90, 380 + (i % 3) * 60);
    await sleep(900);
  }
  await page.mouse.click(45, 796);    // EGG buy button (bottom-left)
  await sleep(1800);
  await page.mouse.click(196, 430);   // tap where eggs land / stage
  await sleep(1200);
  await page.mouse.click(196, 470);
  await sleep(1600);
  await rec.stop();
  await page.close();
}

async function botAct(page, action, waitMs) {
  await page.evaluate(a => window.__gfBot && window.__gfBot.act(a), action);
  await sleep(waitMs || 900);
}

async function recordGameplayProof(browser) {
  // Deterministic clean save: one live monster and one matching egg. The clip
  // then shows the real canvas flow: hatch the egg, merge twins, tier/lane
  // upgrades. This avoids random gacha while keeping the gameplay authentic.
  const page = await browser.newPage();
  await page.setViewport({ width: 393, height: 852, deviceScaleFactor: 2 });
  await page.goto(GAME, { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    const emptyBoard = Array(20).fill(null);
    emptyBoard[0] = { sp: 0, tier: 1, uid: 1, egg: 0, rar: 0 };
    emptyBoard[1] = { sp: 0, tier: 1, uid: 2, egg: 1, rar: 0 };
    const state = {
      v: 2,
      gs: 'PLAYING',
      noise: 40,
      eggsBought: 1,
      setEarned: 0,
      uidSeq: 3,
      board: emptyBoard,
      bench: [null, null, null, null],
      meta: {
        seed: 1337421,
        unlocked: 1,
        disc: [1,0,0,0,0,0,0,0,0,0],
        stars: [0,0,0,0,0,0,0,0,0,0],
        best: 0,
        totalMerges: 0,
        maxTier: 1,
        lastClaimDay: 0,
        carry: 0,
        pity: 0,
        previewSeen: 1,
      },
      pendingCarry: 0,
      carryDoubled: false,
      eggTimerAcc: 0,
      eggBank: 0,
    };
    localStorage.setItem('bandlings_seen_tutorial', '1');
    localStorage.setItem('bandlings_run_v1', JSON.stringify(state));
    if (window.GF) window.GF.saveRun = function () {};
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await sleep(900);
  const rec = await page.screencast({ path: `${OUT}/band_gameplay.webm` });
  await sleep(1300);
  await page.mouse.click(136, 96);      // hatch matching egg -> visible twin
  await sleep(2400);
  await page.mouse.move(50, 96);        // drag the visible twins together
  await page.mouse.down();
  await page.mouse.move(136, 96, { steps: 12 });
  await page.mouse.up();
  await sleep(1200);
  const merged = await page.evaluate(() => {
    const s = window.__gfState ? window.__gfState() : {};
    return (s && s.merges) || 0;
  });
  if (!merged) await botAct(page, 'merge', 1200);
  await sleep(3200);                    // merge -> tier 2 / bass lane
  for (let i = 0; i < 3; i++) {
    await botAct(page, 'tap', 700);
  }
  await sleep(1800);
  await rec.stop();

  // Try to export this tiny band as a real generated WAV. It is optional for
  // assembly, but useful when the browser download path works.
  let ok = false;
  try {
    const cdp = await page.createCDPSession();
    await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: OUT });
    await page.evaluate(() => window._exportSong && window._exportSong());
    for (let i = 0; i < 30 && !ok; i++) {
      await sleep(500);
      ok = fs.existsSync(`${OUT}/bandlings-song.wav`);
    }
  } catch (_) {}
  await page.close();
  return ok;
}

async function recordGroove(browser) {
  // grown band: full stage, all lanes pulsing to the scheduler
  const page = await newGamePage(browser, false);
  await page.evaluate(() => window._setupForScreenshot(3));
  await page.mouse.click(196, 430);   // gesture so the AudioContext runs
  await sleep(1000);
  const rec = await page.screencast({ path: `${OUT}/band_groove.webm` });
  await sleep(5000);
  await page.mouse.click(196, 430);   // sparkle tap
  await sleep(4000);
  await page.mouse.click(345, 796);   // BAND book (collection) peek
  await sleep(2600);
  await page.mouse.click(196, 120);   // close
  await sleep(2400);
  await rec.stop();

  // export THIS board's actual song through the game's OfflineAudioContext path
  const cdp = await page.createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: OUT });
  await page.evaluate(() => window._exportSong && window._exportSong());
  let ok = false;
  for (let i = 0; i < 40 && !ok; i++) { await sleep(500); ok = fs.existsSync(`${OUT}/bandlings-song.wav`); }
  await page.close();
  return ok;
}

async function recordDemoPage(browser) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto(PAGE + '?seed=built-in-london&preset=synth', { waitUntil: 'networkidle0' });
  const rec = await page.screencast({ path: `${OUT}/demopage.webm` });
  await page.mouse.click(640, 80);
  await sleep(2600);
  await page.evaluate(() => { document.getElementById('seed').value = 'Doom Eternal'; });
  await sleep(500);
  await page.click('#newseed');
  await page.waitForSelector('#genome', { timeout: 10000 });
  await page.mouse.click(640, 80);
  await sleep(3300);
  await page.evaluate(() => window.scrollTo({ top: 640, behavior: 'smooth' }));
  await sleep(3000);
  await rec.stop();
  await page.close();
}

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--mute-audio'],
  });
  if (process.argv.includes('--page-only')) {
    await recordDemoPage(browser);
    await browser.close();
    const stat = fs.statSync(`${OUT}/demopage.webm`);
    console.log(JSON.stringify({ pageOnly: true, demopageBytes: stat.size }));
    return;
  }
  if (process.argv.includes('--gameplay-only')) {
    const wav = await recordGameplayProof(browser);
    await browser.close();
    const stat = fs.statSync(`${OUT}/band_gameplay.webm`);
    console.log(JSON.stringify({ gameplayOnly: true, wavExported: wav, gameplayBytes: stat.size }));
    return;
  }
  await recordIntro(browser);
  const gameplayWav = await recordGameplayProof(browser);
  const grooveWav = await recordGroove(browser);
  await recordDemoPage(browser);
  await browser.close();
  const sizes = {};
  for (const f of fs.readdirSync(OUT)) sizes[f] = fs.statSync(path.join(OUT, f)).size;
  console.log(JSON.stringify({ gameplayWavExported: gameplayWav, grooveWavExported: grooveWav, files: sizes }));
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
