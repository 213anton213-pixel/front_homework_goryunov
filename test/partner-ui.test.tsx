import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from '../src/App.tsx';

const request = vi.fn<typeof fetch>();

function pokemon(id: number, name: string) {
  return {
    pokemon: { name, url: `https://partner.test/api/v2/pokemon/${id}/` },
  };
}

function pendingReply() {
  let send!: (response: Response) => void;
  const promise = new Promise<Response>((resolve) => {
    send = resolve;
  });
  return { promise, send };
}

function restoreChallenge() {
  localStorage.setItem(
    'sum-game',
    JSON.stringify({
      target: 6,
      numbers: [1, 2],
      draft: '3',
      challenge: { id: 6, group: 'fire' },
    }),
  );
}

beforeEach(() => {
  request.mockReset().mockRejectedValue(new Error('Неожиданный запрос'));
  vi.stubGlobal('fetch', request);
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('показывает загрузку, затем предлагает задания с достижимой целью', async () => {
  localStorage.setItem(
    'sum-game',
    JSON.stringify({ target: 9, numbers: [], draft: '' }),
  );
  const reply = pendingReply();
  request.mockReturnValue(reply.promise);
  render(<App />);
  expect(screen.getByText('Загружаем задания…')).toBeTruthy();

  reply.send(
    Response.json({
      pokemon: [
        pokemon(4, 'charmander'),
        pokemon(6, 'charizard'),
        pokemon(59, 'arcanine'),
      ],
    }),
  );
  const arcanine = await screen.findByRole('option', { name: /arcanine/i });
  expect(screen.queryByRole('option', { name: /charmander/i })).toBeNull();
  expect(screen.queryByText('Загружаем задания…')).toBeNull();
  await userEvent.selectOptions(
    screen.getByRole('combobox', { name: 'Покемон' }),
    arcanine,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Начать задание' }));
  expect(screen.getByLabelText('Ваша цель').textContent).toBe('14');
});

test.each([
  ['нет связи', () => Promise.reject(new TypeError('Нет связи'))],
  [
    'ошибка сервера',
    () => Promise.resolve(Response.json({ pokemon: [] }, { status: 500 })),
  ],
  [
    'неверный формат',
    () => Promise.resolve(Response.json({ pokemon: [{ name: 'wrong' }] })),
  ],
])(
  '%s: можно повторить загрузку и получить задания',
  async (_title, firstReply) => {
    request
      .mockImplementationOnce(firstReply)
      .mockResolvedValueOnce(
        Response.json({ pokemon: [pokemon(6, 'charizard')] }),
      );
    render(<App />);
    const retry = await screen.findByRole('button', { name: 'Повторить' });
    expect(screen.getByText(/не удалось загрузить задания/i)).toBeTruthy();
    expect(screen.queryByRole('option', { name: /charizard/i })).toBeNull();
    await userEvent.click(retry);
    expect(
      await screen.findByRole('option', { name: /charizard/i }),
    ).toBeTruthy();
  },
);

test('при пустом ответе игрок видит сообщение и может продолжать обычную партию', async () => {
  request.mockResolvedValue(Response.json({ pokemon: [] }));
  render(<App />);
  expect(await screen.findByText('Заданий для этого типа нет.')).toBeTruthy();
  await userEvent.type(
    screen.getByRole('textbox', { name: /какое число/i }),
    '5{Enter}',
  );
  expect(screen.getByRole('button', { name: 'Удалить число 5' })).toBeTruthy();
});

test('поздний ответ для огненного типа не заменяет выбранные водные задания', async () => {
  const fire = pendingReply();
  const water = pendingReply();
  request.mockImplementation((url) => {
    if (String(url).endsWith('/type/fire/')) return fire.promise;
    if (String(url).endsWith('/type/water/')) return water.promise;
    return Promise.reject(new Error('Неизвестный тип'));
  });
  render(<App />);
  await userEvent.selectOptions(
    screen.getByRole('combobox', { name: 'Тип покемона' }),
    'water',
  );
  water.send(Response.json({ pokemon: [pokemon(7, 'squirtle')] }));
  expect(await screen.findByRole('option', { name: /squirtle/i })).toBeTruthy();

  await act(async () => {
    fire.send(Response.json({ pokemon: [pokemon(6, 'charizard')] }));
  });
  expect(screen.getByRole('option', { name: /squirtle/i })).toBeTruthy();
  expect(screen.queryByRole('option', { name: /charizard/i })).toBeNull();
});

test('загрузка заданий сохраняет фокус и незаконченный ввод', async () => {
  const reply = pendingReply();
  request.mockReturnValue(reply.promise);
  render(<App />);
  const input = screen.getByRole('textbox', { name: /какое число/i });
  await userEvent.type(input, '7');

  reply.send(Response.json({ pokemon: [pokemon(6, 'charizard')] }));
  await screen.findByRole('option', { name: /charizard/i });
  expect(document.activeElement).toBe(input);
  expect(screen.getByDisplayValue('7')).toBe(input);
});

test('выбранная тема восстанавливается после повторного запуска', async () => {
  request.mockImplementation(() =>
    Promise.resolve(Response.json({ pokemon: [] })),
  );
  const view = render(<App />);
  await userEvent.click(
    screen.getByRole('button', { name: 'Тёмная тема', pressed: false }),
  );
  expect(
    screen.getByRole('button', { name: 'Тёмная тема', pressed: true }),
  ).toBeTruthy();

  view.unmount();
  render(<App />);
  await screen.findByText('Заданий для этого типа нет.');
  expect(
    screen.getByRole('button', { name: 'Тёмная тема', pressed: true }),
  ).toBeTruthy();
});

test('восстановленная партия показывает актуальное имя и сохраняет ход игрока', async () => {
  restoreChallenge();
  request.mockResolvedValue(
    Response.json({ pokemon: [pokemon(6, 'renamed-charizard')] }),
  );
  render(<App />);
  expect(
    await screen.findByText(/Текущее задание: renamed-charizard/i),
  ).toBeTruthy();
  expect(screen.getByLabelText('Ваша цель').textContent).toBe('6');
  expect(screen.getByLabelText('Сейчас в сумме').textContent).toBe('3');
  expect(screen.getByDisplayValue('3')).toBeTruthy();
});

test('после удаления задания партнёром можно завершить сохранённую партию', async () => {
  restoreChallenge();
  request.mockResolvedValue(
    Response.json({ pokemon: [pokemon(59, 'arcanine')] }),
  );
  render(<App />);
  expect(
    await screen.findByText(
      'Это задание больше недоступно. Партию можно закончить.',
    ),
  ).toBeTruthy();
  expect(screen.getByDisplayValue('3')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Удалить число 1' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Удалить число 2' })).toBeTruthy();
  await userEvent.click(screen.getByRole('button', { name: 'Добавить' }));
  expect(screen.getByText(/Победа!/)).toBeTruthy();
});
