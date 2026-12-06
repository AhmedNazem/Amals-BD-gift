import { useSyncExternalStore } from 'react';

/** Amal's calendar day (YYYY-MM-DD) in Baghdad: the same clock that decides her daily note. */
export const amalDay = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baghdad', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

/** Her birthday is 30 November. */
export const isBirthday = (day: string) => day.slice(5) === '11-30';

const preview = () => new URLSearchParams(location.search).get('preview') === 'birthday';
const still = () => () => {};

/**
 * True on her birthday, by her calendar or by the given delivery day, and whenever the page is opened with
 * ?preview=birthday so the day can be reviewed before it comes. The server render is never a birthday, so hydration always matches.
 */
export function useBirthday(day?: string) {
  return useSyncExternalStore(
    still,
    () => preview() || isBirthday(day ?? amalDay()),
    () => false,
  );
}
