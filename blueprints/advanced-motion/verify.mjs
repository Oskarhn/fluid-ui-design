import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serveLibrary } from '../reference-components/test-server.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const host = await serveLibrary();
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const checks = [];

try {
  for (const [width, reduced] of [[1280, false], [390, false], [320, true]]) {
    const context = await browser.newContext({ viewport: { width, height: 900 },
      reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const escapes = [], errors = [];
    await context.route('**/*', route => {
      if (route.request().url().startsWith(host.origin + '/')) return route.continue();
      escapes.push(route.request().url());
      return route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(6500);
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(host.origin + '/blueprints/advanced-motion/index.html');
    await page.evaluate(async () => {
      for (const name of ['water','arches','light']) {
        const image = new Image();
        image.src = '../../media/preview-loops/' + name + '.jpg';
        await image.decode();
      }
    });
    const status = text => page.waitForFunction(text => document.querySelector('#status')?.textContent === text, text);
    const tab = name => page.getByRole('navigation', { name: 'Motion studies' }).getByRole('button', { name, exact: true });
    const action = name => page.locator('#controls').getByRole('button', { name, exact: true });
    const stage = page.locator('#stage');
    const screen = page.locator('#canvas');
    const bitmap = () => screen.evaluate(el => el.toDataURL());
    const repaint = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const changed = before => page.waitForFunction(before => document.querySelector('#canvas').toDataURL() !== before, before);

    await status('Water image');
    await stage.scrollIntoViewIfNeeded();
    await repaint();
    const initial = await bitmap();
    if (!reduced) {
      const bounds = await stage.boundingBox();
      await page.mouse.move(bounds.x + bounds.width * .23, bounds.y + bounds.height * .5);
      await page.mouse.move(bounds.x + bounds.width * .55, bounds.y + bounds.height * .63, { steps: 6 });
      await changed(initial);
    }
    await action('Show second image').press('Enter');
    await status('Arches image');
    await changed(initial);
    await action('Show water image').press('Space');
    await status('Water image');
    await page.waitForFunction(initial => document.querySelector('#canvas').toDataURL() === initial, initial);
    checks.push('liquid reveal ' + width);

    await tab('Object momentum').click();
    await status('Three objects at rest');
    await repaint();
    const rest = await bitmap();
    if (width === 1280) {
      const box = await stage.boundingBox();
      await page.mouse.click(box.x + box.width * .25, box.y + box.height * .51);
    } else await action('Nudge sphere').press('Enter');
    await status(reduced ? 'Sphere selected' : 'Sphere nudged');
    await changed(rest);
    checks.push('object momentum ' + width);

    await tab('Genie scroll').click();
    await status('Water card');
    const scroll = page.getByRole('region', { name: 'Scroll the study' });
    const extent = await scroll.evaluate(el => el.scrollHeight - el.clientHeight);
    const box = await stage.boundingBox();
    await page.mouse.move(box.x + box.width * .5, box.y + box.height * .54);
    await page.mouse.wheel(0, Math.round(extent * .51));
    await status('Arches card');
    assert.ok(await scroll.evaluate(el => el.scrollTop > 0));
    if (!reduced) {
      await repaint();
      const pinched = await bitmap();
      const top = await scroll.evaluate(el => el.scrollTop);
      await page.waitForFunction(async ({ pinched, top }) => {
        const scroller = document.querySelector('#scroller');
        const canvas = document.querySelector('#canvas');
        if (scroller.scrollTop !== top) return false;
        const current = canvas.toDataURL();
        if (current === pinched) return false;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return scroller.scrollTop === top && canvas.toDataURL() === current;
      }, { pinched, top }, { polling: 100 });
    }
    await page.getByRole('slider', { name: 'Card position' }).press('End');
    await status('Window light card');
    await page.getByRole('slider', { name: 'Card position' }).press('Home');
    await status('Water card');
    checks.push('Genie scroll and keyboard ' + width);

    await tab('Click-path reveal').click();
    const mask = page.locator('#visual .second');
    const closed = await mask.evaluate(el => getComputedStyle(el).clipPath);
    await action('Open reveal').press('Enter');
    await status('Arches image');
    await action('Close reveal').click();
    await status('Water image');
    await action('Open reveal').click();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#visual .second')).clipPath
      === 'polygon(0px 0px, 100% 0px, 100% 100%, 0px 100%)');
    assert.notEqual(await mask.evaluate(el => getComputedStyle(el).clipPath), closed);
    checks.push('click-path retargeting ' + width);

    await tab('Cylinder carousel').click();
    await status('Water · 1 of 6');
    await action('Previous image').click();
    await status('Light study · 6 of 6');
    await action('Next image').press('ArrowRight');
    await status('Water · 1 of 6');
    await action('Next image').click();
    await status('Arches · 2 of 6');
    assert.equal(await page.locator('.rotor').evaluate(el => el.style.getPropertyValue('--rotation')), '-60deg');
    assert.equal(await page.locator('.cylinder-card.is-current').count(), 1);
    checks.push('cylinder selection and wrap ' + width);

    await tab('Cursor build').click();
    await status('Layout');
    await repaint();
    const layout = await bitmap();
    const progress = page.getByRole('slider', { name: 'Build progress' });
    await progress.press('End');
    await status('Preview complete');
    await changed(layout);
    await progress.press('Home');
    await status('Layout');
    checks.push('cursor build and reverse ' + width);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.deepEqual(errors, []);
    assert.deepEqual(escapes, []);
    await context.close();
  }
  console.log(JSON.stringify({ passed: checks.length, checks }, null, 2));
} finally {
  await browser.close();
  await host.close();
}
