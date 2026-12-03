import { z } from 'zod';

export const groups = {
  fire: 'Огненные',
  water: 'Водные',
  grass: 'Травяные',
  electric: 'Электрические',
  ice: 'Ледяные',
} as const;

export type Group = keyof typeof groups;
export type Challenge = { id: number; name: string; target: number };

const typeSchema = z.object({
  pokemon: z.array(
    z.object({
      pokemon: z.object({ name: z.string().trim().min(1), url: z.string() }),
    }),
  ),
});

export async function fetchChallenges(
  group: Group,
  signal: AbortSignal,
): Promise<Challenge[]> {
  const base = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, '');
  const response = await fetch(`${base}/type/${group}/`, {
    signal,
    cache: 'no-cache',
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const data = typeSchema.parse(await response.json());
  const challenges = new Map<number, Challenge>();
  for (const { pokemon } of data.pokemon) {
    const match = /\/pokemon\/([1-9]\d*)\/?$/.exec(pokemon.url);
    if (!match) throw new Error('В ссылке нет номера покемона.');
    const id = Number(match[1]);
    if (!Number.isSafeInteger(id)) throw new Error('Некорректный номер.');

    const target = Array.from(match[1], Number).reduce((sum, n) => sum + n, 0);
    if (target >= 6 && target <= 24) {
      challenges.set(id, { id, name: pokemon.name, target });
    }
  }
  return [...challenges.values()].sort((a, b) => a.id - b.id);
}
