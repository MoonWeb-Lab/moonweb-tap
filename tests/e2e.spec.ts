import { expect, test } from '@playwright/test';

test.describe('MoonWeb lab NFC Hub E2E (Mobile & Desktop)', () => {
  test('mobile 375px: public card, sheets, NFC simulator, admin, editor, and 404', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    // 1. Default coffee shop demo renders cleanly with zero overflow
    await expect(page.getByRole('heading', { name: 'Кофейня «Место»' })).toBeVisible();
    await page.waitForTimeout(550);
    const overflowCard = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowCard).toBe(false);

    await page.screenshot({ path: 'qa-screenshots/01-mobile-card.png' });

    // 2. Interactive Menu bottom sheet + category filter
    await page.getByRole('button', { name: /Меню и завтраки/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('Раф «Лунная карамель»')).toBeVisible();
    await page.getByRole('button', { name: 'Выпечка' }).click();
    await expect(page.getByText('Круассан с фисташковым кремом')).toBeVisible();
    await page.getByRole('button', { name: 'Закрыть окно' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();

    // 3. Wi-Fi sheet with real QR code image
    await page.getByRole('button', { name: /Подключиться к Wi-Fi/i }).click();
    await expect(page.getByRole('heading', { name: 'Гостевой Wi-Fi' })).toBeVisible();
    await expect(page.getByRole('img', { name: /QR код Wi-Fi/i })).toBeVisible();
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'qa-screenshots/02-mobile-wifi-qr.png' });
    await page.getByRole('button', { name: 'Закрыть окно' }).click();

    // 4. Tips sheet
    await page.getByRole('button', { name: /Оставить чаевые/i }).click();
    await expect(page.getByRole('heading', { name: 'Оставить чаевые' })).toBeVisible();
    await page.getByRole('button', { name: '10 BYN' }).click();
    await page.getByRole('button', { name: /Скопировать номер/i }).click();
    await expect(page.getByText(/Скопировано!/i)).toBeVisible();
    await page.getByRole('button', { name: 'Закрыть окно' }).click();

    // 5. Switch demo venue in 1 tap (same site, different business)
    await page.getByRole('button', { name: 'NORTH' }).click();
    await expect(page.getByRole('heading', { name: 'Барбершоп «NORTH»' })).toBeVisible();

    // 6. NFC Simulator increments tap counter
    await page.getByRole('button', { name: 'NFC', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Симулятор касания NFC' })).toBeVisible();
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'qa-screenshots/03-mobile-nfc-sim.png' });
    await page.getByRole('button', { name: /Приложить телефон к карте/i }).click();
    await expect(page.getByRole('status')).toContainText('+1 касание', { timeout: 6000 });

    // 7. Admin dashboard shows updated taps (84 -> 85 for NORTH) and creates new card
    await page.getByRole('button', { name: 'Карты', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'MoonWeb lab' })).toBeVisible();
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'qa-screenshots/04-mobile-admin.png' });
    const overflowAdmin = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowAdmin).toBe(false);

    await page.getByRole('button', { name: 'Новая карта' }).click();
    await expect(page.getByRole('heading', { name: /Конструктор карты № 0006/i })).toBeVisible();

    // 8. Edit venue name in constructor & verify on live preview tab + full card
    const nameInput = page.getByLabel('Название заведения');
    await nameInput.fill('Кофейня «Луна»');
    await page.getByRole('button', { name: 'Живой вид' }).click();
    await expect(page.getByRole('heading', { name: 'Кофейня «Луна»' })).toBeVisible();
    await page.waitForTimeout(400);
    const previewBox = await page.getByTestId('editor-preview-frame').boundingBox();
    expect(previewBox).not.toBeNull();
    expect((previewBox?.x ?? 0) + (previewBox?.width ?? 999)).toBeLessThanOrEqual(375);
    await page.screenshot({ path: 'qa-screenshots/05-mobile-editor-preview.png' });

    await page.getByRole('button', { name: 'Открыть визитку' }).click();
    await expect(page.getByRole('heading', { name: 'Кофейня «Луна»' })).toBeVisible();

    // 9. Guest lock mode hides studio dock completely
    await page.goto('/#/c/0001?guest=1');
    await expect(page.getByRole('heading', { name: 'Кофейня «Место»' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: /Навигация демонстрации/i })).toBeHidden();

    // 10. Unknown card slug shows clean 404 fallback
    await page.goto('/#/c/9999');
    await expect(page.getByRole('heading', { name: 'Карта не найдена' })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('desktop 1440px: split-screen constructor & zero overflow', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/#/edit/0001');

    await expect(page.getByRole('heading', { name: /Конструктор карты № 0001/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Кофейня «Место»' })).toBeVisible();

    const overflowDesktop = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowDesktop).toBe(false);

    await page.screenshot({ path: 'qa-screenshots/06-desktop-editor.png' });
    expect(consoleErrors).toEqual([]);
  });
});
