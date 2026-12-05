import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

// The last list received for each resource. When a page is opened again, it shows
// this copy at once and refreshes it from the backend in the background.
const cache = new Map();

// Called after a record is added, edited or deleted, so no page shows the old list.
export function forgetList(resource) {
  cache.delete(resource);
}

// Loads every record of one resource from the backend and keeps it in state.
// status is "loading", "ready" or "error". reload() fetches the list again,
// for example after a record was deleted.
export function useList(resource) {
  const [state, setState] = useState(() =>
    cache.has(resource)
      ? { status: 'ready', items: cache.get(resource), error: '' }
      : { status: 'loading', items: [], error: '' }
  );
  const [version, setVersion] = useState(0);

  useEffect(() => {
    // If the page is left before the answer arrives, ignore the answer.
    let active = true;
    // With a cached copy on screen there is no "Loading..." message.
    if (!cache.has(resource) || version > 0) {
      setState((previous) => ({ ...previous, status: 'loading', error: '' }));
    }

    api
      .list(resource)
      .then((items) => {
        cache.set(resource, items);
        if (active) setState({ status: 'ready', items, error: '' });
      })
      .catch((err) => {
        if (active) setState({ status: 'error', items: [], error: err.message });
      });

    return () => {
      active = false;
    };
  }, [resource, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);

  return { ...state, reload };
}
