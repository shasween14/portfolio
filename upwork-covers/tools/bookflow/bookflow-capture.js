// Capture BookFlow from a seeded local copy; every image comes out 1280x800. args: <output dir>
const { chromium } = require('C:/laragon/www/project_qbotu_a3/node_modules/playwright-core');
const OUT = process.argv[2], B = 'http://localhost:3000';
const EXE = process.env.LOCALAPPDATA + '/ms-playwright/chromium-1208/chrome-win64/chrome.exe';
(async () => {
  const browser = await chromium.launch({ executablePath: EXE });
  // width = CSS layout width; the scale factor brings the picture back to 1280x800
  const open = async (width, storageState) => {
    const ctx = await browser.newContext({ viewport: { width, height: width * 0.625 }, deviceScaleFactor: 1280 / width, colorScheme: 'light', storageState });
    ctx.setDefaultTimeout(15000);
    // hide only Next's dev-mode badge
    await ctx.addInitScript(() => addEventListener('DOMContentLoaded', () => {
      const s = document.createElement('style'); s.textContent = 'nextjs-portal{display:none}'; document.head.append(s);
    }));
    return ctx.newPage();
  };
  const shot = async (p, n) => { await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/${n}.png` }); console.log(n); };

  const login = await open(1280);
  await login.goto(B + '/backoffice/login', { waitUntil: 'networkidle' });
  await login.fill('input[type=email]', 'test@example.com');
  await login.fill('input[type=password]', 'password');
  await login.click('button[type=submit]');
  await login.waitForURL(u => !u.pathname.endsWith('/login'));
  const auth = await login.context().storageState();

  const jobs = {
    async store() {
      const p = await open(1000); await p.goto(B + '/store', { waitUntil: 'networkidle' });
      await p.getByRole('button', { name: 'Hair', exact: true }).click();
      await p.getByRole('button', { name: /Haircut & Styling/ }).click();
      await shot(p, '1-store');
    },
    async complete() { const p = await open(1280); await p.goto(B + '/store/bookings/11/complete'); await p.getByText('Booking confirmed').waitFor(); await shot(p, '2-complete'); },
    async bookings() { const p = await open(1440, auth); await p.goto(B + '/backoffice/bookings', { waitUntil: 'networkidle' }); await shot(p, '3-bookings'); },
    async detail() { const p = await open(1440, auth); await p.goto(B + '/backoffice/bookings/8'); await p.getByText('Customer details').waitFor(); await shot(p, '4-booking-detail'); },
    async services() { const p = await open(1280, auth); await p.goto(B + '/backoffice/service', { waitUntil: 'networkidle' }); await shot(p, '5-services'); },
  };
  const r = await Promise.allSettled(Object.values(jobs).map(f => f()));
  r.forEach((x, i) => x.status === 'rejected' && console.log('FAIL', Object.keys(jobs)[i], x.reason.message.slice(0, 300)));
  await browser.close();
})();
