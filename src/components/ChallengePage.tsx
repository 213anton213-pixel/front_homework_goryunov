import { Link, useNavigate, useParams } from 'react-router';
import { useGame } from '../GameContext.tsx';
import { groups, type Group } from '../partner.ts';
import { useChallenges } from '../useChallenges.ts';
import ShareLink from './ShareLink.tsx';

function MissingChallenge() {
  return (
    <>
      <h2>Задание не найдено</h2>
      <p>Возможно, оно больше недоступно в каталоге.</p>
    </>
  );
}

function ChallengeDetails({ group, id }: { group: Group; id: number }) {
  const { status, challenges, retry } = useChallenges(group);
  const { game, dispatch } = useGame();
  const navigate = useNavigate();
  const challenge = challenges.find((item) => item.id === id);

  if (status === 'loading') {
    return <p role="status">Загружаем задания…</p>;
  }
  if (status === 'error') {
    return (
      <>
        <p role="status">Не удалось загрузить задания.</p>
        <button className="secondary" type="button" onClick={retry}>
          Повторить
        </button>
      </>
    );
  }
  if (!challenge) return <MissingChallenge />;

  const { name, target } = challenge;
  const isCurrent = game.challenge?.group === group && game.challenge.id === id;

  function startChallenge() {
    dispatch({
      type: 'new',
      game: { target, numbers: [], draft: '', challenge: { group, id } },
    });
    void navigate('/');
  }

  return (
    <>
      <h2>{name}</h2>
      <p>Номер в каталоге: {id}</p>
      <p>Цель: {target}</p>
      <div className="challenge-actions">
        {isCurrent ? (
          <Link className="secondary" to="/">
            Продолжить игру
          </Link>
        ) : (
          <button className="secondary" type="button" onClick={startChallenge}>
            Начать задание
          </button>
        )}
        <ShareLink label="Скопировать ссылку на задание" />
      </div>
    </>
  );
}

export default function ChallengePage() {
  const { type, id } = useParams<'type' | 'id'>();
  const group = type && Object.hasOwn(groups, type) ? (type as Group) : null;
  const number = Number(id);
  const knownAddress =
    group && id && /^[1-9]\d*$/.test(id) && Number.isSafeInteger(number);

  return (
    <section className="board catalog" aria-label="Карточка задания">
      {knownAddress ? (
        <ChallengeDetails group={group} id={number} />
      ) : (
        <MissingChallenge />
      )}
      <p>
        <Link
          className="text-link"
          to={group ? `/catalog?type=${group}` : '/catalog'}
        >
          К результатам
        </Link>
      </p>
    </section>
  );
}
