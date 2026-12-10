import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.route(
    (url) => url.hostname !== '127.0.0.1',
    (route) => route.abort(),
  );
});

test('игрок проходит задание, восстанавливает партию и начинает новую', async ({
  page,
}) => {
  await page.goto('/');
  await page
    .getByRole('link', { name: 'Каталог заданий', exact: true })
    .click();
  await page.getByRole('link', { name: /arcanine/i }).click();
  await page.getByRole('button', { name: 'Начать задание' }).click();
  await expect(page).toHaveURL('/');

  const target = page.getByLabel('Ваша цель', { exact: true });
  const sum = page.getByLabel('Сейчас в сумме', { exact: true });
  const input = page.getByRole('textbox', { name: 'Какое число добавим?' });
  const add = page.getByRole('button', { name: 'Добавить' });
  const list = page.getByRole('list', { name: 'Выбранные числа' });
  await expect(target).toHaveText('14');

  await input.fill('10');
  await input.press('Enter');
  await expect(page.getByText('Введите целое число от 1 до 9.')).toBeVisible();
  await expect(input).toHaveValue('10');
  await expect(input).toBeFocused();
  await expect(list.getByRole('listitem')).toHaveCount(0);

  await input.fill('2');
  await input.press('Enter');
  await input.fill('5');
  await add.click();
  await expect(sum).toHaveText('7');
  await input.fill('7');
  await list.getByRole('button', { name: 'Удалить число 5' }).click();
  await expect(input).toHaveValue('7');
  await page.reload();
  await expect(target).toHaveText('14');
  await expect(sum).toHaveText('2');
  await expect(input).toHaveValue('7');
  await expect(
    list.getByRole('button', { name: 'Удалить число 2' }),
  ).toBeVisible();

  await input.press('Enter');
  await input.fill('5');
  await add.click();
  await expect(sum).toHaveText('14');
  await expect(list.getByRole('listitem')).toHaveCount(3);
  const victory = page.getByText(/Победа!/);
  await expect(victory).toBeVisible();
  await expect(add).toBeDisabled();
  await page.reload();
  await expect(victory).toBeVisible();

  await page.getByRole('button', { name: 'Новая игра' }).click();
  await expect(list.getByRole('listitem')).toHaveCount(0);
  await expect(sum).toHaveText('0');
  await expect(input).toHaveValue('');
  await expect(add).toBeEnabled();
  await expect(victory).toHaveCount(0);
});

test('при сбое партнёра можно играть и повторить загрузку заданий', async ({
  page,
}) => {
  const endpoint = '**/mock-api/type/**';
  await page.route(endpoint, (route) => route.fulfill({ status: 503 }));
  await page.goto('/');
  await page
    .getByRole('link', { name: 'Каталог заданий', exact: true })
    .click();
  const retry = page.getByRole('button', { name: 'Повторить' });
  await expect(retry).toBeVisible();
  await page.getByRole('link', { name: 'Игра', exact: true }).click();
  const theme = page.getByRole('button', { name: 'Тёмная тема' });
  await theme.click();
  const input = page.getByRole('textbox', { name: 'Какое число добавим?' });
  await input.fill('4');
  await input.press('Enter');
  await input.fill('8');

  await page
    .getByRole('link', { name: 'Каталог заданий', exact: true })
    .click();
  await expect(retry).toBeVisible();
  await page.unroute(endpoint);
  await retry.click();
  await expect(page.getByRole('link', { name: /arcanine/i })).toBeVisible();
  await expect(retry).toHaveCount(0);
  await page.getByRole('link', { name: 'Игра', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Удалить число 4' }),
  ).toBeVisible();
  await expect(input).toHaveValue('8');
  await page.reload();
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
  await expect(input).toHaveValue('8');
});
