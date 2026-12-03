import type { Connect, Plugin } from 'vite';

const pokemonByType: Record<string, [string, number][]> = {
  fire: [
    ['charizard', 6],
    ['arcanine', 59],
  ],
  water: [
    ['squirtle', 7],
    ['vaporeon', 134],
  ],
  grass: [['oddish', 43]],
  electric: [['pikachu', 25]],
  ice: [],
};

const respond: Connect.NextHandleFunction = (request, response, next) => {
  const match = /^\/mock-api\/type\/([a-z]+)\/?$/.exec(request.url ?? '');
  if (!match) return next();

  const group = match[1];
  const scenario = process.env.MOCK_SCENARIO;
  const entries = Object.hasOwn(pokemonByType, group)
    ? pokemonByType[group]
    : undefined;

  function send() {
    response.setHeader('Content-Type', 'application/json');
    response.setHeader('Cache-Control', 'no-store');
    if (scenario === 'error' || !entries) {
      response.statusCode = entries ? 500 : 404;
      response.end(JSON.stringify({ detail: 'Ошибка загрузки' }));
      return;
    }

    const pokemon = (scenario === 'empty' ? [] : entries).map(([name, id]) => ({
      pokemon: { name, url: `https://example.test/api/v2/pokemon/${id}/` },
    }));
    response.end(JSON.stringify({ name: group, pokemon }));
  }

  if (scenario === 'slow') setTimeout(send, 2500);
  else send();
};

export const mockPartner: Plugin = {
  name: 'mock-partner',
  configureServer(server) {
    server.middlewares.use(respond);
  },
  configurePreviewServer(server) {
    server.middlewares.use(respond);
  },
};
