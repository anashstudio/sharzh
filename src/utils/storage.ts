import { DEFAULT_APP_STATE } from '../data/defaultState';
import { AppState, ArchivedCycle } from '../types/building';

const STORAGE_KEY = 'sharjban_building_state_v1';

function normalizeArchives(rawArchives: unknown): ArchivedCycle[] {
  if (!Array.isArray(rawArchives)) return DEFAULT_APP_STATE.archives;
  return rawArchives.map((arc, idx) => {
    const a = arc as Partial<ArchivedCycle>;
    const unitSnapshots = Array.isArray(a.unitSnapshots)
      ? a.unitSnapshots.map((u, uIdx) => ({
          unitId: u.unitId || `arc-u-${idx}-${uIdx}`,
          unitName: u.unitName || `واحد ${uIdx + 1}`,
          floor: u.floor || '',
          residentName: u.residentName || '',
          phone: u.phone || '',
          residents: typeof u.residents === 'number' ? u.residents : 0,
          area: typeof u.area === 'number' ? u.area : 0,
          isVacant: Boolean(u.isVacant),
          shares: Array.isArray(u.shares) ? u.shares : [],
          currentMonthCharge: typeof u.currentMonthCharge === 'number' ? u.currentMonthCharge : u.totalPayable || 0,
          roundedCurrentCharge: typeof u.roundedCurrentCharge === 'number' ? u.roundedCurrentCharge : u.totalPayable || 0,
          previousBalance: typeof u.previousBalance === 'number' ? u.previousBalance : 0,
          totalPayable: typeof u.totalPayable === 'number' ? u.totalPayable : 0,
          paid: Boolean(u.paid),
          messageSent: Boolean(u.messageSent),
        }))
      : [];

    return {
      id: a.id || `arc-${idx}`,
      periodLabel: a.periodLabel || 'دوره قبلی',
      archivedAt: a.archivedAt || new Date().toISOString(),
      totalAmount: typeof a.totalAmount === 'number' ? a.totalAmount : 0,
      collectedAmount: typeof a.collectedAmount === 'number' ? a.collectedAmount : 0,
      totalExpensesAmount: typeof a.totalExpensesAmount === 'number' ? a.totalExpensesAmount : a.totalAmount || 0,
      unitsCount: typeof a.unitsCount === 'number' ? a.unitsCount : unitSnapshots.length,
      paidCount: typeof a.paidCount === 'number' ? a.paidCount : unitSnapshots.filter((u) => u.paid).length,
      expensesSnapshot: Array.isArray(a.expensesSnapshot) ? a.expensesSnapshot : [],
      unitSnapshots,
    };
  });
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      settings: { ...DEFAULT_APP_STATE.settings, ...(parsed.settings || {}) },
      units: Array.isArray(parsed.units) ? parsed.units : DEFAULT_APP_STATE.units,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : DEFAULT_APP_STATE.expenses,
      archives: parsed.archives !== undefined ? normalizeArchives(parsed.archives) : DEFAULT_APP_STATE.archives,
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportAppStateJson(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportedState(jsonText: string): AppState | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<AppState>;
    if (!parsed || !parsed.settings || !Array.isArray(parsed.units) || !Array.isArray(parsed.expenses)) {
      return null;
    }
    return {
      settings: { ...DEFAULT_APP_STATE.settings, ...parsed.settings },
      units: parsed.units,
      expenses: parsed.expenses,
      archives: parsed.archives !== undefined ? normalizeArchives(parsed.archives) : [],
    };
  } catch {
    return null;
  }
}
