import { useEffect, useState } from 'react';

export function useMedia(query: string): boolean {
  const [on, setOn] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query), update = () => setOn(m.matches);
    update();
    m.addEventListener('change', update);
    return () => m.removeEventListener('change', update);
  }, [query]);
  return on;
}

/** The address after #: '' is a new decision, 'd/<id>' a saved one, 'sources' the sources page. */
const read = () => location.hash.replace(/^#\/?/, '');
export function useRoute(): [string, (to: string) => void] {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const update = () => setRoute(read());
    addEventListener('hashchange', update);
    return () => removeEventListener('hashchange', update);
  }, []);
  return [route, to => { location.hash = `/${to}`; setRoute(to); }];
}
