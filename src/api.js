import { Client, Databases, Query } from 'appwrite';

const API = import.meta.env.DEV ? '/api' : 'https://trenzaq.com/api';
const client = new Client()
  .setEndpoint('https://nyc.cloud.appwrite.io/v1')
  .setProject('695b9396000d48d3dc60');
const databases = new Databases(client);

const DAY = 86_400_000;
// Match days follow East Africa Time (UTC+3)
const eatDate = (offset = 0) =>
  new Date(Date.now() + 3 * 3_600_000 + offset * DAY).toISOString().slice(0, 10);

// 2100 (EAT) -> the visitor's local "HH:mm"
function formatTime(raw, date) {
  const [y, m, d] = date.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d, Math.floor(raw / 100) - 3, raw % 100));
  return utc.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
}

const toTip = (t, date) => ({
  ...t,
  time: formatTime(Number(t.time), date),
  odds: (t.odds / 100).toFixed(2),
});

async function fromSpring(category, date) {
  const res = await fetch(`${API}/tips/${category}?date=${date}`, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  return (await res.json()).map((t) => toTip(t, date));
}

async function fromAppwrite(category, today, yesterday) {
  const { documents } = await databases.listDocuments('695baae500050fb084bf', 'games', [
    Query.equal('category', category),
    Query.greaterThanEqual('match-day', `${yesterday}T00:00:00.000`),
    Query.lessThanEqual('match-day', `${eatDate(1)}T00:00:00.000`),
  ]);
  const on = (date) =>
    documents.filter((d) => d['match-day'].slice(0, 10) === date).map((d) => toTip(d, date));
  return { today: on(today), previous: on(yesterday) };
}

export async function getTips(category) {
  const today = eatDate();
  const yesterday = eatDate(-1);
  try {
    const [t, p] = await Promise.all([fromSpring(category, today), fromSpring(category, yesterday)]);
    return { today: t, previous: p };
  } catch (error) {
    console.warn('Main API failed, using Appwrite:', error);
    return fromAppwrite(category, today, yesterday);
  }
}
