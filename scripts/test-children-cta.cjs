// Run with Playwright and Chrome installed: node scripts/test-children-cta.cjs [base URL]
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function check() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ isMobile: true, hasTouch: true });
    await page.goto(new URL('/children', process.argv[2] || 'http://127.0.0.1:3000').href);
    const button = page.getByRole('button', { name: /записаться на бесплатное занятие/i }).first();
    await button.waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 360, 375, 390, 430, 600, 767, 768, 820, 860, 960, 1024, 1101, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 844 });
      for (const scale of [1, 1.1, 1.25]) {
        const fits = await button.evaluate((element, factor) => {
          const label = element.firstElementChild;
          label.style.removeProperty('font-size');
          if (factor > 1) label.style.fontSize = parseFloat(getComputedStyle(label).fontSize) * factor + 'px';
          const box = element.getBoundingClientRect();
          const arrow = element.lastElementChild.getBoundingClientRect();
          const photo = element.nextElementSibling.getBoundingClientRect();
          const oneLine = label.clientHeight <= Math.ceil(parseFloat(getComputedStyle(label).lineHeight));
          return (factor > 1.1 || oneLine) && box.left >= 0 && box.right <= innerWidth &&
            (box.bottom <= photo.top || box.right <= photo.left) &&
            arrow.width > 0 && arrow.right < box.right && arrow.top >= box.top &&
            arrow.bottom <= box.bottom && label.getBoundingClientRect().right <= arrow.left &&
            label.scrollWidth <= label.clientWidth + 1;
        }, scale);
        assert.ok(fits, 'Signup button overflow at width ' + width + ', scale=' + scale);
      }
    }
  } finally {
    await browser.close();
  }
}

check();
