import { defaultMenuPlans } from './default-menu.js';

const PREFIX = 'tiffinbox_v1_';

export function readData(key) {
  const saved = localStorage.getItem(PREFIX + key);
  if (saved !== null) return JSON.parse(saved);

  const initial = key === 'plans'
    ? defaultMenuPlans.map((plan, i) => ({
        ...plan,
        _id: `default-${i + 1}`
      }))
    : [];

  writeData(key, initial);
  return initial;
}

export function writeData(key, data) {
  localStorage.setItem(PREFIX + key, JSON.stringify(data));
  return data;
}

export function createId() {
  return crypto.randomUUID();
}
