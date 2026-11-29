import { expect, test } from '@playwright/test';

test.describe('MoonWeb lab NFC Hub E2E (Niche Customization & Full Button Control)', () => {
  test('mobile 375px: niche-specific editor (barber hides KBJU), full button customization, 10-card batch', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    // 1. Coffee shop card & KBJU menu sheet
    await expect(page.getByRole('heading', { name: 'Кофейня «Место»' })).toBeVisible();
    await page.getByRole('button', { name: /Меню и завтраки/i }).click();
    await expect(page.getByText('С КБЖУ')).toBeVisible();
    await expect(page.getByText('315 ккал • Б 6 • Ж 18 • У 32')).toBeVisible();
    await page.getByRole('button', { name: 'Закрыть окно' }).click();

    // 2. Barbershop card: menu sheet shows "Онлайн-прайс" without KBJU
    await page.getByRole('button', { name: /NORTH/i }).click();
    await expect(page.getByRole('heading', { name: 'Барбершоп «NORTH»' })).toBeVisible();
    await page.getByRole('button', { name: /Услуги и прайс/i }).click();
    await expect(page.getByText('Онлайн-прайс')).toBeVisible();
    await expect(page.getByText('С КБЖУ')).toBeHidden();
    await page.getByRole('button', { name: 'Закрыть окно' }).click();

    // 3. Open Editor for Barbershop: NO "Показывать КБЖУ", section says "Услуги и прайс-лист"
    await page.getByRole('button', { name: 'Редактор', exact: true }).click();
    await expect(page.getByRole('heading', { name: /Ссылка для записи на NFC-карту/i })).toBeVisible();
    await expect(page.getByText(/#\/c\/0002\?guest=1/)).toBeVisible();

    // Verify UI prevents text cursor placement while inputs allow typing, and URL box copies on click
    const cursorStyles = await page.evaluate(() => {
      const urlBox = document.querySelector('[data-testid="nfc-url-box"]') as HTMLElement | null;
      const bodyStyle = getComputedStyle(document.body);
      const boxStyle = urlBox ? getComputedStyle(urlBox) : null;
      return {
        bodyUserSelect: bodyStyle.userSelect,
        bodyCaretColor: bodyStyle.caretColor,
        boxUserSelect: boxStyle?.userSelect,
        boxCursor: boxStyle?.cursor,
      };
    });
    expect(cursorStyles.bodyUserSelect).toBe('none');
    expect(cursorStyles.bodyCaretColor).toBe('rgba(0, 0, 0, 0)');
    expect(cursorStyles.boxUserSelect).toBe('none');
    expect(cursorStyles.boxCursor).toBe('pointer');

    await page.getByRole('button', { name: 'С панелью демо' }).click();
    await expect(page.getByText(/^http:\/\/.*\/#\/c\/0002$/)).toBeVisible();
    await page.getByRole('button', { name: 'Для гостя' }).click();
    await page.getByTestId('nfc-url-box').click();
    await expect(page.getByRole('button', { name: 'Скопировано' })).toBeVisible();
    await page.screenshot({ path: 'qa-screenshots/12-nfc-link-box.png' });

    await expect(page.getByRole('heading', { name: /4\. Услуги и прайс-лист/i })).toBeVisible();
    await expect(page.getByText('Показывать КБЖУ')).toBeHidden();

    // Expand service item and verify "Длительность" field instead of "Вес / объём"
    await page.getByRole('button', { name: /Мужская стрижка 45 BYN/i }).click();
    await expect(page.getByText('Длительность', { exact: true })).toBeVisible();
    await page.waitForTimeout(300);
    await page.screenshot({ path: 'qa-screenshots/10-barber-editor-niche.png' });

    // Customize a button: change badge, title, and type
    await page.getByRole('button', { name: /Настроить кнопку Услуги и прайс/i }).click();
    await expect(page.getByRole('button', { name: 'Ссылка на свой сайт' })).toBeVisible();
    const badgeInput = page.getByLabel(/Бейдж справа/i);
    await expect(badgeInput).toHaveCount(1);
    await badgeInput.fill('ТОП');
    await page.getByRole('button', { name: 'Ссылка на свой сайт' }).click();
    await expect(page.getByPlaceholder(/https:\/\/site\.ru\/price/i)).toBeVisible();
    await page.getByRole('button', { name: 'Встроенный прайс' }).first().click();

    // 4. Admin Dashboard: 1-tap NFC link copy, +10 batch cards & create new venue
    await page.getByRole('button', { name: 'Карты', exact: true }).click();
    const firstVenueCard = page.locator('article').first();
    await expect(firstVenueCard.getByRole('button', { name: /NFC-ссылка #0001/i })).toBeVisible();
    await firstVenueCard.getByRole('button', { name: '+10 карт' }).click();
    await expect(firstVenueCard).toContainText('13 карт(ы)');

    // Switch to Registry tab -> shows venues -> click venue to see its cards (#0008)
    await page.getByRole('button', { name: /Реестр карт/i }).click();
    await expect(page.getByText('#0008', { exact: true })).toBeHidden();
    await page.getByRole('button', { name: /Кофейня «Место» 13 карт/i }).click();
    await expect(page.getByText('#0008', { exact: true })).toBeVisible();
    await page.waitForTimeout(260);
    await page.screenshot({ path: 'qa-screenshots/14-registry-grouped.png' });

    await page.getByRole('button', { name: 'Новое заведение' }).click();
    await expect(page.getByRole('heading', { name: /Настройка: Новое заведение/i })).toBeVisible();

    // Switch new venue niche from Cafe -> Barbershop and verify editor adapts
    await page.getByRole('button', { name: 'Барбершоп', exact: true }).click();
    await expect(page.getByRole('heading', { name: /4\. Услуги и прайс-лист/i })).toBeVisible();
    await expect(page.getByText('Показывать КБЖУ')).toBeHidden();

    const nameInput = page.getByLabel('Название заведения');
    await nameInput.fill('Барбершоп «Стиль»');
    await page.getByRole('button', { name: 'Живой вид' }).click();
    await expect(
      page.getByTestId('editor-preview-frame').getByRole('heading', { name: 'Барбершоп «Стиль»', exact: true })
    ).toBeVisible();
    const previewBox = await page.getByTestId('editor-preview-frame').boundingBox();
    expect(previewBox).not.toBeNull();
    expect((previewBox?.x ?? 0) + (previewBox?.width ?? 999)).toBeLessThanOrEqual(375);

    // 5. Superadmin opens Owner Portal & verifies complete single-venue isolation
    await page.goto('/#/owner/mwl_north_3b7d1e5a');
    await expect(page.getByRole('heading', { name: 'Барбершоп «NORTH»' })).toBeVisible();
    await expect(page.getByText('Личный кабинет')).toBeVisible();
    await expect(page.getByText('#0002')).toBeVisible();
    // Other cafes & global dock must NOT appear in Owner Portal
    await expect(page.getByText('Кофейня «Место»')).toBeHidden();
    await expect(page.getByText('BOTANICA')).toBeHidden();
    await expect(page.getByText('#0001')).toBeHidden();
    await expect(page.getByRole('navigation', { name: /Навигация демонстрации/i })).toBeHidden();
    await expect(page.getByRole('navigation', { name: /Навигация кабинета владельца/i })).toBeVisible();
    await page.screenshot({ path: 'qa-screenshots/13-owner-portal-cards.png' });

    // Owner Editor hides superadmin blocks & "+10 карт"
    await page.getByRole('navigation', { name: /Навигация кабинета владельца/i })
      .getByRole('button', { name: 'Редактор' })
      .click();
    await expect(page.getByRole('heading', { name: /4\. Услуги и прайс-лист/i })).toBeVisible();
    await expect(page.getByText('Доступ в личный кабинет владельца')).toBeHidden();
    await expect(page.getByRole('button', { name: '+10 карт' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'С панелью демо' })).toBeHidden();

    // Invalid owner token shows access denied with no admin link
    await page.goto('/#/owner/wrong_secret_token');
    await expect(page.getByRole('heading', { name: 'Нет доступа к кабинету' })).toBeVisible();

    // 6. Guest lock & 404
    await page.goto('/#/c/0002?guest=1');
    await expect(page.getByRole('heading', { name: 'Барбершоп «NORTH»' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: /Навигация демонстрации/i })).toBeHidden();

    await page.goto('/#/c/9999');
    await expect(page.getByRole('heading', { name: 'Карта не найдена' })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('desktop 1440px: barbershop editor split-screen & zero overflow', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/#/edit/venue-north');

    await expect(page.getByRole('heading', { name: /Настройка: Барбершоп «NORTH»/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /4\. Услуги и прайс-лист/i })).toBeVisible();
    await expect(page.getByText('Показывать КБЖУ')).toBeHidden();

    const overflowDesktop = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowDesktop).toBe(false);

    await page.screenshot({ path: 'qa-screenshots/11-desktop-barber-editor.png' });
    expect(consoleErrors).toEqual([]);
  });
});
