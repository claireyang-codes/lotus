import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

/** Loads the signed-in user's records for one entity (RLS scopes them). */
export function useEntity(name, { sort = "-created_date", limit = 300 } = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    try {
      const page = await base44.entities[name].filter({}, { sort, limit });
      setItems(page?.items ?? []);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [name, sort, limit]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { items, loading, error, reload };
}

export default useEntity;