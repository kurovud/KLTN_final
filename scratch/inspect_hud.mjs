import puppeteer from 'puppeteer';
const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1500, height: 1000 });
await page.goto('http://localhost:8080/builder', { waitUntil: 'networkidle0' });
const hudInfo = await page.evaluate(() => {
  const hud = document.querySelector('.pc3d-hud-bottom');
  if (!hud) return 'No HUD';
  const rect = hud.getBoundingClientRect();
  const children = Array.from(hud.children).map(c => {
    const r = c.getBoundingClientRect();
    return { tag: c.tagName, class: c.className, left: r.left, right: r.right, width: r.width, height: r.height, text: c.innerText.replace(/\n/g, ' ') };
  });
  return { hudRect: { left: rect.left, right: rect.right, width: rect.width }, children };
});
console.log(JSON.stringify(hudInfo, null, 2));
await browser.close();
