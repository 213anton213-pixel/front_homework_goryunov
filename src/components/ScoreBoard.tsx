import { getSum } from '../game.ts';

type ScoreBoardProps = {
  target: number;
  numbers: readonly number[];
};

export default function ScoreBoard({ target, numbers }: ScoreBoardProps) {
  return (
    <div className="scoreboard">
      <div className="target">
        <span>Ваша цель</span>
        <output id="target" aria-label="Ваша цель">
          {target}
        </output>
      </div>
      <div className="current">
        <span>Сейчас в сумме</span>
        <output id="sum" aria-label="Сейчас в сумме">
          {getSum(numbers)}
        </output>
        <span id="count">Выбрано {numbers.length} из 3</span>
      </div>
    </div>
  );
}
