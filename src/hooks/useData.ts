import { useCallback, useEffect, useState } from 'react';
import { toFrenchDbError } from '../utils/dbErrors';

type Loaders = Record<string, () => Promise<unknown>>;
type Result<L extends Loaders> = { [K in keyof L]: Awaited<ReturnType<L[K]>> };

/** Charge plusieurs listes en parallèle. `loaders` doit être défini hors du composant. */
export function useData<L extends Loaders>(loaders: L) {
  const [data, setData] = useState<Result<L> | null>(null);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      const entries = await Promise.all(
        Object.entries(loaders).map(async ([key, load]) => [key, await load()]),
      );
      setData(Object.fromEntries(entries) as Result<L>);
      setError('');
    } catch (err) {
      setError(toFrenchDbError(err));
    }
  }, [loaders]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, error, reload };
}
