import { Link, useSearchParams } from 'react-router';
import { groups, type Group } from '../partner.ts';
import { useChallenges } from '../useChallenges.ts';
import ShareLink from './ShareLink.tsx';

export default function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const type = params.get('type');
  const group = type && Object.hasOwn(groups, type) ? (type as Group) : 'fire';
  const { status, challenges, retry } = useChallenges(group);

  return (
    <section className="board catalog" aria-labelledby="catalog-title">
      <h2 id="catalog-title">Задания Покедекса</h2>
      <p>Выберите покемона для новой партии. Цель — сумма цифр его номера.</p>
      <label htmlFor="group">Тип покемона</label>
      <select
        id="group"
        value={group}
        onChange={(event) => setParams({ type: event.currentTarget.value })}
      >
        {Object.entries(groups).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>

      {type !== null && type !== group && (
        <p>Такого типа нет. Показаны огненные задания.</p>
      )}
      <ShareLink label="Скопировать ссылку на результаты" />
      <div aria-live="polite">
        {status === 'loading' && <p>Загружаем задания…</p>}
        {status === 'error' && <p>Не удалось загрузить задания.</p>}
        {status === 'ready' && challenges.length === 0 && (
          <p>Заданий для этого типа нет.</p>
        )}
      </div>
      {status === 'error' && (
        <button className="secondary" type="button" onClick={retry}>
          Повторить
        </button>
      )}
      {challenges.length > 0 && (
        <ul className="challenge-list" aria-label="Задания">
          {challenges.map((challenge) => (
            <li key={challenge.id}>
              <Link to={`/catalog/${group}/${challenge.id}`}>
                {challenge.name} · №{challenge.id} · цель {challenge.target}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
