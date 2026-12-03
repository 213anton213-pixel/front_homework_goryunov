import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  type Dispatch,
  type ReactNode,
} from 'react';
import {
  createSession,
  reduceGame,
  type GameAction,
  type GameSession,
} from './state.ts';
import {
  loadGame,
  loadTheme,
  saveGame,
  saveTheme,
  type Theme,
} from './storage.ts';

type GameContextValue = GameSession & {
  dispatch: Dispatch<GameAction>;
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [session, dispatch] = useReducer(reduceGame, undefined, () =>
    createSession(loadGame()),
  );
  const [theme, setTheme] = useState(loadTheme);

  useEffect(() => saveGame(session.game), [session.game]);
  useEffect(() => saveTheme(theme), [theme]);

  return (
    <GameContext.Provider value={{ ...session, dispatch, theme, setTheme }}>
      <div className="page" data-theme={theme}>
        {children}
      </div>
    </GameContext.Provider>
  );
}

export function useGame() {
  const value = useContext(GameContext);
  if (!value) throw new Error('Для доступа к игре нужен GameProvider.');
  return value;
}
