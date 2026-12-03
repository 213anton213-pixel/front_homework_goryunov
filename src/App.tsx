import { createGame, isWon } from './game.ts';
import { GameProvider, useGame } from './GameContext.tsx';
import ScoreBoard from './components/ScoreBoard.tsx';
import NumberList from './components/NumberList.tsx';
import NumberForm from './components/NumberForm.tsx';
import ChallengePicker from './components/ChallengePicker.tsx';

function GameBoard() {
  const { game, message, dispatch } = useGame();
  const won = isWon(game);
  return (
    <section className="board" aria-label="Игровое поле">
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
        </header>
        <GameBoard />
        <ChallengePicker />
        <aside className="rules" aria-labelledby="rules-title">
          <h2 id="rules-title">Как играть</h2>
          <p>
            Добавьте ровно три разных целых числа от 1 до 9. Их сумма должна
            совпасть с целью. Не получилось? Удалите любое число и попробуйте
            другое.
          </p>
        </aside>
      </main>
    </GameProvider>
  );
}
