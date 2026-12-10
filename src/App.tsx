import { Link, NavLink, Route, Routes } from 'react-router';
import { createGame, isWon } from './game.ts';
import type { GameState } from './game.ts';
import { GameProvider, useGame } from './GameContext.tsx';
import { useChallenges } from './useChallenges.ts';
import ScoreBoard from './components/ScoreBoard.tsx';
import NumberList from './components/NumberList.tsx';
import NumberForm from './components/NumberForm.tsx';
import CatalogPage from './components/CatalogPage.tsx';
import ChallengePage from './components/ChallengePage.tsx';

function ActiveChallenge({ group, id }: NonNullable<GameState['challenge']>) {
  const { status, challenges } = useChallenges(group);
  const current = challenges.find((item) => item.id === id);

  return (
    <p className="active-challenge" aria-live="polite">
      {status === 'ready' && !current ? (
        'Это задание больше недоступно. Партию можно закончить.'
      ) : (
        <>
          Текущее задание:{' '}
          <Link to={`/catalog/${group}/${id}`}>
            {current ? `${current.name} (№${id})` : `№${id}`}
          </Link>
          .
        </>
      )}
    </p>
  );
}

function GameBoard() {
  const { game, message, dispatch } = useGame();
  const won = isWon(game);
  return (
    <section className="board" aria-label="Игровое поле">
      {game.challenge && <ActiveChallenge {...game.challenge} />}
      <ScoreBoard target={game.target} numbers={game.numbers} />
      <NumberList
        numbers={game.numbers}
        onRemove={(number) => dispatch({ type: 'remove', number })}
      />
      <NumberForm
        draft={game.draft}
        won={won}
        onDraftChange={(value) => dispatch({ type: 'input', value })}
        onAdd={() => dispatch({ type: 'add' })}
      />
      <p
        id="message"
        className={won ? 'message success' : 'message'}
        role="status"
        aria-live="polite"
      >
        {message}
      </p>
      <footer className="board-footer">
        <span>Прогресс сохраняется автоматически</span>
        <button
          id="new-game"
          className="secondary"
          type="button"
          onClick={() => dispatch({ type: 'new', game: createGame() })}
        >
          Новая игра
        </button>
      </footer>
    </section>
  );
}

function ThemeSwitch() {
  const { theme, setTheme } = useGame();
  return (
    <button
      className="secondary"
      type="button"
      aria-pressed={theme === 'dark'}
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    >
      Тёмная тема
    </button>
  );
}

function GamePage() {
  return (
    <>
      <GameBoard />
      <aside className="rules" aria-labelledby="rules-title">
        <h2 id="rules-title">Как играть</h2>
        <p>
          Добавьте ровно три разных целых числа от 1 до 9. Их сумма должна
          совпасть с целью. Не получилось? Удалите любое число и попробуйте
          другое.
        </p>
      </aside>
    </>
  );
}

function MissingPage() {
  return (
    <section className="board catalog" aria-labelledby="missing-page-title">
      <h2 id="missing-page-title">Страница не найдена</h2>
      <p>Проверьте адрес или вернитесь к игре.</p>
      <Link to="/">Вернуться к игре</Link>
    </section>
  );
}

export default function App() {
  return (
    <GameProvider>
      <main className="game">
        <header className="heading">
          <div className="heading-row">
            <p className="eyebrow">Числовая головоломка</p>
            <ThemeSwitch />
          </div>
          <h1>
            Собери <span>сумму.</span>
          </h1>
          <p>Три разных числа. Одна точная сумма.</p>
          <nav className="navigation" aria-label="Разделы">
            <NavLink to="/" end>
              Игра
            </NavLink>
            <NavLink to="/catalog">Каталог заданий</NavLink>
          </nav>
        </header>
        <Routes>
          <Route path="/" element={<GamePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/catalog/:type/:id" element={<ChallengePage />} />
          <Route path="*" element={<MissingPage />} />
        </Routes>
      </main>
    </GameProvider>
  );
}
