import { expect, test } from '@playwright/test';

test.describe('MoonWeb lab NFC Hub E2E (Multi-Card Venues, KBJU Menu & Customization)', () => {
  test('mobile 375px: rich menu with KBJU, 10-card batch issuing, editor modes, NFC sim, and 404', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    // 1. Coffee shop demo card renders cleanly
    await expect(page.getByRole('heading', { name: 'Кофейня «Место»' })).toBeVisible();
    await expect(page.getByText('Столик № 1 (у окна)')).toBeVisible();
    await page.waitForTimeout(550);
    const overflowCard = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowCard).toBe(false);

    // 2. Menu sheet shows dish thumbnails, weight, and KBJU
    await page.getByRole('button', { name: /Меню и завтраки/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('С КБЖУ')).toBeVisible();
    await expect(page.getByText('315 ккал • Б 6 • Ж 18 • У 32')).toBeVisible();
    await expect(page.getByRole('img', { name: 'Раф «Лунная карамель»' })).toBeVisible();
    await page.waitForTimeout(350);
    await page.screenshot({ path: 'qa-screenshots/07-mobile-menu-kbju.png' });

    // Expand dish details for full KBJU breakdown
    await page.getByText('Раф «Лунная карамель»').click();
    await expect(page.getByText('Белки')).toBeVisible();
    await page.getByRole('button', { name: 'Закрыть окно' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();

    // 3. Switch demo venue & run NFC Simulator
    await page.getByRole('button', { name: /NORTH/i }).click();
    await expect(page.getByRole('heading', { name: 'Барбершоп «NORTH»' })).toBeVisible();
    await page.getByRole('button', { name: 'NFC', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Симулятор касания NFC' })).toBeVisible();
    await page.getByRole('button', { name: /Приложить телефон к карте/i }).click();
    await expect(page.getByRole('status')).toContainText('+1 касание', { timeout: 6000 });

    // 4. Admin Dashboard: test +10 batch cards for 1 venue & check Card Registry
    await page.getByRole('button', { name: 'Карты', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'MoonWeb lab' })).toBeVisible();

    const firstVenueCard = page.locator('article').first();
    await expect(firstVenueCard).toContainText('3 карт(ы)');
    await firstVenueCard.getByRole('button', { name: '+10 карт' }).click();
    await expect(firstVenueCard).toContainText('13 карт(ы)');
    await page.waitForTimeout(350);
    await page.screenshot({ path: 'qa-screenshots/08-mobile-admin-10cards.png' });

    // Switch to Registry tab and verify issued card #0008 exists
    await page.getByRole('button', { name: /Реестр карт/i }).click();
    await expect(page.getByText('#0008', { exact: true })).toBeVisible();

    // Create new venue and customize it
    await page.getByRole('button', { name: 'Новое заведение' }).click();
    await expect(page.getByRole('heading', { name: /Настройка: Новое заведение/i })).toBeVisible();

    const nameInput = page.getByLabel('Название заведения');
    await nameInput.fill('Кофейня «Луна»');

    // Toggle menu mode to External URL and back to Builtin
    await page.getByRole('button', { name: 'Ссылка на своё меню' }).click();
    await expect(page.getByPlaceholder(/https:\/\/site\.ru\/menu/i)).toBeVisible();
    await page.getByRole('button', { name: 'Встроенное меню' }).click();

    await page.getByRole('button', { name: 'Живой вид' }).click();
    await expect(
      page.getByTestId('editor-preview-frame').getByRole('heading', { name: 'Кофейня «Луна»', exact: true })
    ).toBeVisible();
    const previewBox = await page.getByTestId('editor-preview-frame').boundingBox();
    expect(previewBox).not.toBeNull();
    expect((previewBox?.x ?? 0) + (previewBox?.width ?? 999)).toBeLessThanOrEqual(375);

    // 5. Spare unassigned card (#0005), Guest lock (?guest=1), and 404 (#/c/9999)
    await page.goto('/#/c/0005');
    await expect(page.getByRole('heading', { name: 'Карта пока свободна' })).toBeVisible();

    await page.goto('/#/c/0001?guest=1');
    await expect(page.getByRole('heading', { name: 'Кофейня «Место»' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: /Навигация демонстрации/i })).toBeHidden();

    await page.goto('/#/c/9999');
    await expect(page.getByRole('heading', { name: 'Карта не найдена' })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('desktop 1440px: split-screen constructor with rich menu & multi-card section', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/#/edit/venue-mesto');

    await expect(page.getByRole('heading', { name: /Настройка: Кофейня «Место»/i })).toBeVisible();
    await expect(
      page.getByTestId('editor-preview-frame').getByRole('heading', { name: 'Кофейня «Место»', exact: true })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: /6\. NFC-карты заведения/i })).toBeVisible();

    const overflowDesktop = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowDesktop).toBe(false);

    await page.screenshot({ path: 'qa-screenshots/09-desktop-editor-v2.png' });
    expect(consoleErrors).toEqual([]);
  });
});
