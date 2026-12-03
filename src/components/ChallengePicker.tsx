import { useState } from 'react';
import { useGame } from '../GameContext.tsx';
import { groups, type Group } from '../partner.ts';
import { useChallenges } from '../useChallenges.ts';

export default function ChallengePicker() {
  const { game, dispatch } = useGame();
  const active = game.challenge;
  const [group, setGroup] = useState<Group>(active?.group ?? 'fire');
  const [selectedId, setSelectedId] = useState(active?.id);
  const { status, challenges, retry } = useChallenges(group);
  const selected =
    challenges.find((item) => item.id === selectedId) ?? challenges[0];
  const current = challenges.find((item) => item.id === active?.id);
  let activeMessage = '';
  if (active) {
    activeMessage = `Текущее задание: №${active.id} · ${groups[active.group]}.`;
    if (active.group === group && status === 'ready') {
      activeMessage = current
        ? `Текущее задание: ${current.name} (№${active.id}).`
        : 'Это задание больше недоступно. Партию можно закончить.';
    }
  }

  function startChallenge() {
    if (!selected) return;
    dispatch({
      type: 'new',
      game: {
        target: selected.target,
        numbers: [],
        draft: '',
        challenge: { group, id: selected.id },
      },
    });
  }

  return (
    <section className="board catalog" aria-labelledby="catalog-title">
      <h2 id="catalog-title">Задания Покедекса</h2>
      <p>
        Выберите покемона для новой партии. Цель — сумма цифр его номера в
        каталоге.
      </p>
      <label htmlFor="group">Тип покемона</label>
      <select
        id="group"
        value={group}
        onChange={(event) => {
          setGroup(event.currentTarget.value as Group);
          setSelectedId(undefined);
        }}
      >
        {Object.entries(groups).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>

      <div aria-live="polite">
        {status === 'loading' && <p>Загружаем задания…</p>}
        {status === 'error' && <p>Не удалось загрузить задания.</p>}
        {status === 'ready' && !selected && <p>Заданий для этого типа нет.</p>}
        {activeMessage && <p>{activeMessage}</p>}
      </div>
      {status === 'error' && (
        <button className="secondary" type="button" onClick={retry}>
          Повторить
        </button>
      )}
      {selected && (
        <>
          <label htmlFor="pokemon">Покемон</label>
          <select
            id="pokemon"
            value={selected.id}
            onChange={(event) =>
              setSelectedId(Number(event.currentTarget.value))
            }
          >
            {challenges.map((item) => (
              <option
                key={item.id}
                value={item.id}
              >{`${item.name} · №${item.id} · цель ${item.target}`}</option>
            ))}
          </select>
          <button className="secondary" type="button" onClick={startChallenge}>
            Начать задание
          </button>
        </>
      )}
    </section>
  );
}
