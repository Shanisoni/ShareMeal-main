import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../utils/errorMessage';

/**
 * Loads data for a page. Pass a function made with useCallback; it runs again
 * when that function changes. An old, slower answer never replaces a new one.
 */
export const useLoad = load => {
  const [state, setState] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    setState({ loading: true });
    load().then(
      data => isCurrent && setState({ loading: false, data }),
      error =>
        isCurrent &&
        setState({
          loading: false,
          error: errorMessage(error),
          notFound: error?.response?.status === 404,
        })
    );
    return () => {
      isCurrent = false;
    };
  }, [load, attempt]);

  const retry = useCallback(() => setAttempt(count => count + 1), []);
  const setData = useCallback(
    change => setState(old => ({ ...old, data: change(old.data) })),
    []
  );

  return { ...state, retry, setData };
};
