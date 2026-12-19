import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../services/api';

/**
 * Runs an API function on mount (and when `deps` change) and tracks
 * loading / error / data / isDemo for the page that uses it.
 */
export function useApi(fn, deps = []) {
  const [state, setState] = useState({ data: null, isDemo: false, loading: true, error: null });

  const load = useCallback(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn()
      .then((res) => active && setState({ data: res.data, isDemo: res.isDemo, loading: false, error: null }))
      .catch((err) => active && setState({ data: null, isDemo: false, loading: false, error: getErrorMessage(err) }));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => load(), [load]);

  return { ...state, reload: load };
}
