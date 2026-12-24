const {test, expect} = require('@playwright/test');

// centre d'un connecteur, d'une catégorie ou d'un titre
const mid = async l => { const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
const drag = async (page, a, b) => {
  const [x, y] = await mid(a), [X, Y] = await mid(b);
  await page.mouse.move(x, y); await page.mouse.down();
  await page.mouse.move(x + 9, y + 9); await page.mouse.move(X, Y, {steps: 5}); await page.mouse.up();
};
const serie = (page, dev, blk, side) => page.locator(`.dev:has(h3>span:text-is("${dev}")) .bk[data-blk="${blk}"][data-bs=${side}]`).first();
const etat = page => page.evaluate(() => JSON.parse(localStorage['routing-studio']));

async function appareil(page, nom, piece, series) {
  await page.click('#bar [data-do=gear]');
  await page.fill('#fn', nom);
  await page.selectOption('#fr', {label: piece});
  for (const [texte, sens] of series) {
    await page.fill('#sq', texte); await page.selectOption('#sd', sens); await page.click('[data-do=sadd]');
  }
  await page.click('#dlg [type=submit]'); await page.click('#zf');
}

test.beforeEach(async ({page}) => {
  const err = [];
  page.on('pageerror', e => err.push(e.message));
  page.err = err;
  await page.goto('/');
});
test.afterEach(({page}) => expect(page.err).toEqual([]));

test('un micro va jusqu’à la console en passant par le Dante', async ({page}) => {
  await page.click('#start [type=submit]');
  await appareil(page, 'RIO', 'Grand studio', [['MIC 01-16', 'in'], ['DANTE 01-16', 'out']]);
  await appareil(page, 'DM7', 'Régie', [['DANTE 01-16', 'in']]);
  await drag(page, serie(page, 'RIO', 'MIC', 'l'), serie(page, 'RIO', 'DANTE', 'r'));   // patch interne
  await drag(page, serie(page, 'RIO', 'DANTE', 'r'), serie(page, 'DM7', 'DANTE', 'l')); // routage Dante
  expect((await etat(page)).ties.filter(t => t.int).length).toBe(32);

  await page.click('[data-do=lockall]');
  await page.fill('#pn', 'Test'); await page.click('#dlg [type=submit]');
  await page.click('#bar [data-do=mod]');
  await page.click('#dlg [data-model]:text-is("Voix")'); await page.click('#dlg [type=submit]');
  if (await page.isVisible('[data-do=hand]')) await page.click('[data-do=hand]');
  await page.click('#zf');
  await drag(page, page.locator('[data-port][aria-label="Voix Chant"]').first(), serie(page, 'RIO', 'MIC', 'l'));

  await page.click('#ml'); await page.click('#lists nav button:text-is("DM7")');
  const piste = page.locator('.tt tbody tr').first();
  await expect(piste.locator('[data-tl]')).toHaveAttribute('placeholder', 'Voix');
  await expect(piste).toContainText('RIO DANTE OUT 01');
});

test('l’exemple s’ouvre, le ruban et la patchlist s’affichent', async ({page}) => {
  await page.click('#start [data-do=demo]');
  await expect(page.locator('.dev').first()).toBeVisible();
  await page.click('[data-do=ribtg]');
  expect(await page.locator('.dev').count()).toBeGreaterThan(5);
  await page.click('#ml');
  await expect(page.locator('.tt tbody tr').first()).toBeVisible();
});

test('tout dépatcher un appareil, puis annuler', async ({page}) => {
  await page.click('#start [data-do=demo]'); await page.click('#zf');
  // liaisons qui partent d'un appareil donné
  const depuis = async nom => { const s = await etat(page), d = s.devs.find(d => d.name === nom), ids = new Set(d.ports.map(p => p.id)); return s.conns.filter(c => ids.has(c.s)).length; };
  expect(await depuis('Batterie')).toBe(10);
  const [x, y] = await mid(page.locator('.dev>h3>span:text-is("Batterie")'));
  await page.mouse.click(x, y);
  await page.click('[data-do=unpatch]'); await page.click('#dlg [type=submit]');
  expect(await depuis('Batterie')).toBe(0);
  await page.click('#un');
  expect(await depuis('Batterie')).toBe(10);
});

test('une fiche technique devient un élément et reste liée', async ({page}) => {
  await page.click('[data-do=demo]'); await page.click('#mf');
  for (const nom of ['Groupe A', 'Groupe B', 'Groupe C']) {
    await page.click('[data-do=ftnew]'); await page.keyboard.type(nom); await page.keyboard.press('Enter');
    await page.keyboard.type('Kick'); await page.keyboard.press('Tab'); await page.keyboard.type('B52'); await page.keyboard.press('Enter');
    await page.keyboard.type('Voix'); await page.keyboard.press('Enter');
  }
  await expect(page.locator('.ft')).toHaveCount(3);
  await page.locator('.ft').first().locator('[data-ftadd]').click();
  await page.click('[data-do=hand]'); await page.click('#mf');
  const c = page.locator('.ft').first().locator('[data-c=n]').first();
  await c.fill('Grosse caisse'); await c.press('Tab');
  const s = await etat(page), d = s.devs.find(x => x.ft);
  expect(s.fts.map(f => f.rows.length)).toEqual([2, 2, 2]);
  expect(d.ports.map(p => [p.n, p.mic || ''])).toEqual([['Grosse caisse', 'B52'], ['Voix', '']]);
});
