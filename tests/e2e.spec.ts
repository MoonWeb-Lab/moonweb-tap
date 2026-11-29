import { expect, test } from '@playwright/test';

test.describe('MoonWeb lab NFC Hub E2E (Bento Design, Niche Customization & Isolation)', () => {
  test('mobile 375px: bento card, cover/promo, clinic demo, niche editor, 10-card batch, and isolation', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    // 1. Coffee shop Bento card + Promo + KBJU Menu Sheet
    await expect(page.getByRole('heading', { name: 'Кофейня «Место»' })).toBeVisible();
    await expect(page.getByText('Комплимент к кофе за честный отзыв')).toBeVisible();
    await page.waitForTimeout(550);
    const overflowCard = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowCard).toBe(false);
    await page.screenshot({ path: 'qa-screenshots/15-bento-coffee-mobile.png' });

    await page.getByRole('button', { name: /Меню и КБЖУ/i }).click();
    await expect(page.getByText('С КБЖУ')).toBeVisible();
    await expect(page.getByText('315 ккал • Б 6 • Ж 18 • У 32')).toBeVisible();
    await page.getByRole('button', { name: 'Закрыть окно' }).click();

    // 2. Dental Clinic demo (#/c/0008?guest=1) — direct reference upgrade comparison
    await page.goto('/#/c/0008?guest=1');
    await expect(page.getByRole('heading', { name: 'Стоматология «Lumina»' })).toBeVisible();
    await expect(page.getByText('Набор для ухода в подарок за отзыв')).toBeVisible();
    await expect(page.getByRole('navigation', { name: /Навигация демонстрации/i })).toBeHidden();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'qa-screenshots/16-bento-clinic-mobile.png' });

    // 3. Barbershop card & Menu Sheet ("Онлайн-прайс", no KBJU)
    await page.goto('/#/c/0002');
    await expect(page.getByRole('heading', { name: 'Барбершоп «NORTH»' })).toBeVisible();
    await page.getByRole('button', { name: /Услуги и прайс/i }).click();
    await expect(page.getByText('Онлайн-прайс')).toBeVisible();
    await expect(page.getByText('С КБЖУ')).toBeHidden();
    await page.getByRole('button', { name: 'Закрыть окно' }).click();

    // 4. Editor for Barbershop: NfcLinkBox, no text cursor, no KBJU, Bento tile toggle
    await page.getByRole('button', { name: 'Редактор', exact: true }).click();
    await expect(page.getByRole('heading', { name: /Ссылка для записи на NFC-карту/i })).toBeVisible();
    await expect(page.getByText(/#\/c\/0002\?guest=1/)).toBeVisible();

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

    await page.getByTestId('nfc-url-box').click();
    await expect(page.getByRole('button', { name: 'Скопировано' })).toBeVisible();

    await expect(page.getByRole('heading', { name: /4\. Услуги и прайс-лист/i })).toBeVisible();
    await expect(page.getByText('Показывать КБЖУ')).toBeHidden();

    // Customize button badge, Bento tile toggle, and menu mode
    await page.getByRole('button', { name: /Настроить кнопку Услуги и прайс/i }).click();
    await expect(page.getByRole('button', { name: 'Ссылка на свой сайт' })).toBeVisible();
    const badgeInput = page.getByLabel(/Бейдж справа/i);
    await expect(badgeInput).toHaveCount(1);
    await badgeInput.fill('ТОП');
    await page.getByRole('button', { name: /Плитка 1\/2/i }).click();
    await page.getByRole('button', { name: /Широкая/i }).click();

    // 5. Admin Dashboard: +10 cards -> #0009, Grouped Registry, New Venue
    await page.getByRole('button', { name: 'Карты', exact: true }).click();
    const firstVenueCard = page.locator('article').first();
    await expect(firstVenueCard.getByRole('button', { name: /NFC-ссылка #0001/i })).toBeVisible();
    await firstVenueCard.getByRole('button', { name: '+10 карт' }).click();
    await expect(firstVenueCard).toContainText('13 карт(ы)');

    await page.getByRole('button', { name: /Реестр карт/i }).click();
    await expect(page.getByText('#0009', { exact: true })).toBeHidden();
    await page.getByRole('button', { name: /Кофейня «Место» 13 карт/i }).click();
    await expect(page.getByText('#0009', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Новое заведение' }).click();
    await expect(page.getByRole('heading', { name: /Настройка: Новое заведение/i })).toBeVisible();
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

    // 6. Isolated Owner Portal (#/owner/mwl_north_3b7d1e5a)
    await page.goto('/#/owner/mwl_north_3b7d1e5a');
    await expect(page.getByRole('heading', { name: 'Барбершоп «NORTH»' })).toBeVisible();
    await expect(page.getByText('Кофейня «Место»')).toBeHidden();
    await expect(page.getByRole('navigation', { name: /Навигация демонстрации/i })).toBeHidden();
    await expect(page.getByRole('navigation', { name: /Навигация кабинета владельца/i })).toBeVisible();

    await page.goto('/#/owner/wrong_secret_token');
    await expect(page.getByRole('heading', { name: 'Нет доступа к кабинету' })).toBeVisible();

    // 7. 404 check
    await page.goto('/#/c/9999');
    await expect(page.getByRole('heading', { name: 'Карта не найдена' })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('desktop 1440px: clinic split-screen constructor & zero overflow', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/#/edit/venue-lumina');

    await expect(page.getByRole('heading', { name: /Настройка: Стоматология «Lumina»/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /4\. Услуги клиники и прайс/i })).toBeVisible();
    await expect(page.getByText('Показывать КБЖУ')).toBeHidden();

    const overflowDesktop = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowDesktop).toBe(false);

    await page.waitForTimeout(450);
    await page.screenshot({ path: 'qa-screenshots/17-desktop-clinic-bento.png' });

    // 2. Test new niche chips (Hotel) + Design Studio customization + Custom Niche Builder
    await page.getByRole('button', { name: 'Отель', exact: true }).click();
    await expect(page.getByText('Ниша: Отель')).toBeVisible();

    await page.getByRole('button', { name: 'Своя ниша' }).click();
    await page.getByLabel('Название вашей ниши').fill('Ветеринарная клиника');
    await page.getByRole('button', { name: /Создать и применить/i }).click();
    await expect(page.getByText('Ниша: Ветеринарная клиника')).toBeVisible();
    await expect(page.getByRole('button', { name: '✦ Ветеринарная клиника' })).toBeVisible();

    // Apply light minimal vibe + tweak editorial typography & outline style
    await page.getByRole('button', { name: /Белый минимал/i }).click();
    await page.getByRole('button', { name: 'Люкс', exact: true }).click();
    await page.getByRole('button', { name: 'Контур', exact: true }).click();
    await page.getByRole('button', { name: 'Сетка', exact: true }).click();

    await page.waitForTimeout(400);
    await page.screenshot({ path: 'qa-screenshots/19-desktop-design-studio.png' });

    // Verify rendered light editorial guest card on 375px mobile too
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole('button', { name: 'Открыть визитку' }).click();
    await expect(page.getByRole('button', { name: /Прайс|Услуги/i }).first()).toBeVisible();
    const overflowLightMobile = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflowLightMobile).toBe(false);
    await page.waitForTimeout(750);
    await page.screenshot({ path: 'qa-screenshots/18-custom-niche-light-vibe.png' });

    // Test opening Menu/Price sheet on light surface
    await page.getByRole('button', { name: /Прайс|Услуги/i }).first().click();
    await page.waitForTimeout(300);
    await page.getByRole('button', { name: 'Закрыть окно' }).click();

    expect(consoleErrors).toEqual([]);
  });
});
