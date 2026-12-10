import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.route(
    (url) => url.hostname !== '127.0.0.1',
    (route) => route.abort(),
  );
});

test('один переход назад восстанавливает фильтр, вперёд открывает то же задание', async ({
  page,
}) => {
  await page.goto('/');
  const firstDocument = await page.evaluate(() => performance.timeOrigin);
  const catalog = page.getByRole('link', {
    name: 'Каталог заданий',
    exact: true,
  });
  const game = page.getByRole('link', { name: 'Игра', exact: true });
  await expect(game).toHaveAttribute('aria-current', 'page');
  await catalog.click();
  await expect(catalog).toHaveAttribute('aria-current', 'page');
  await expect(game).not.toHaveAttribute('aria-current', 'page');

  const type = page.getByRole('combobox', { name: 'Тип покемона' });
  await type.selectOption('water');
  await expect(page).toHaveURL('/catalog?type=water');
  const result = page.getByRole('link', { name: /squirtle/i });
  await result.click();
  const title = page.getByRole('heading', { name: 'squirtle' });
  await expect(title).toBeVisible();
  await expect(page).toHaveURL('/catalog/water/7');
  await expect(catalog).toHaveAttribute('aria-current', 'page');

  await page.goBack();
  await expect(page).toHaveURL('/catalog?type=water');
  await expect(type).toHaveValue('water');
  await expect(result).toBeVisible();
  await expect(page.getByRole('link', { name: /arcanine/i })).toHaveCount(0);

  await page.goForward();
  await expect(page).toHaveURL('/catalog/water/7');
  await expect(title).toBeVisible();
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(firstDocument);
});

test('прямая ссылка открывает задание в чистой сессии и после обновления', async ({
  page,
}) => {
  const address = '/catalog/fire/59';
  await page.goto(address);
  const title = page.getByRole('heading', { name: 'arcanine' });
  const start = page.getByRole('button', { name: 'Начать задание' });
  await expect(title).toBeVisible();
  await expect(page.getByText('Цель: 14', { exact: true })).toBeVisible();
  await expect(start).toBeEnabled();

  await page.reload();
  await expect(page).toHaveURL(address);
  await expect(title).toBeVisible();
  await expect(start).toBeEnabled();
});

test('ссылка открывает задание в новой вкладке и оставляет исходный фильтр', async ({
  page,
  context,
}) => {
  await page.goto('/catalog?type=water');
  const type = page.getByRole('combobox', { name: 'Тип покемона' });
  await expect(type).toHaveValue('water');
  const [newTab] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('link', { name: /squirtle/i }).click({
      modifiers: ['ControlOrMeta'],
    }),
  ]);
  await expect(newTab).toHaveURL('/catalog/water/7');
  await expect(newTab.getByRole('heading', { name: 'squirtle' })).toBeVisible();
  await expect(page).toHaveURL('/catalog?type=water');
  await expect(type).toHaveValue('water');
});

test('с неизвестной страницы и удалённого задания можно вернуться в игру', async ({
  page,
}) => {
  const game = page
    .getByRole('navigation')
    .getByRole('link', { name: 'Игра', exact: true });

  await page.goto('/unknown');
  await expect(
    page.getByRole('heading', { name: 'Страница не найдена' }),
  ).toBeVisible();
  await game.click();
  await expect(page).toHaveURL('/');

  await page.goto('/catalog/fire/999');
  await expect(
    page.getByRole('heading', { name: 'Задание не найдено' }),
  ).toBeVisible();
  await game.click();
  await expect(page).toHaveURL('/');
  await expect(
    page.getByRole('textbox', { name: 'Какое число добавим?' }),
  ).toBeVisible();
});

test('после сетевой ошибки задание повторно загружается по тому же адресу', async ({
  page,
}) => {
  const endpoint = '**/mock-api/type/fire/';
  await page.route(endpoint, (route) => route.fulfill({ status: 503 }));
  const address = '/catalog/fire/59';
  await page.goto(address);
  const retry = page.getByRole('button', { name: 'Повторить' });
  await expect(retry).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Задание не найдено' }),
  ).toHaveCount(0);
  const firstDocument = await page.evaluate(() => performance.timeOrigin);
  await page.unroute(endpoint);
  await retry.click();
  await expect(page).toHaveURL(address);
  await expect(page.getByRole('heading', { name: 'arcanine' })).toBeVisible();
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(firstDocument);
});
