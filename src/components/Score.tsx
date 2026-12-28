import { formatNumber } from '../utils/format';

/** Moyenne sur 20 avec barre de progression. */
export default function Score({ value }: { value: number }) {
  return (
    <div className="score">
      <strong>{formatNumber(value)} / 20</strong>
      <progress max={20} value={value} />
    </div>
  );
}
