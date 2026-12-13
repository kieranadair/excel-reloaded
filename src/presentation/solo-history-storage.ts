import { emptySoloHistory, parseSoloHistory, type SoloHistory } from '../game/solo-history';

const historyStorageKey = 'excelreloaded.solo-history.v1';
type HistoryStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function loadSoloHistory(storage?: HistoryStorage): SoloHistory {
  try {
    return parseSoloHistory((storage ?? globalThis.localStorage).getItem(historyStorageKey));
  } catch {
    return emptySoloHistory();
  }
}

export function saveSoloHistory(history: SoloHistory, storage?: HistoryStorage): boolean {
  try {
    (storage ?? globalThis.localStorage).setItem(historyStorageKey, JSON.stringify(history));
    return true;
  } catch {
    return false;
  }
}
