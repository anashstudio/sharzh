/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, Receipt, Send, Settings, Users } from 'lucide-react';
import { AppLogo } from './components/AppLogo';
import { BillSendModal } from './components/BillSendModal';
import { CloseCycleModal } from './components/CloseCycleModal';
import { ExpenseModal } from './components/ExpenseModal';
import { ExpensesTab } from './components/ExpensesTab';
import { GroupMessageModal, SelectableExpenseOption } from './components/GroupMessageModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OverviewTab } from './components/OverviewTab';
import { SendQueueModal } from './components/SendQueueModal';
import { SettingsTab } from './components/SettingsTab';
import { UnitModal } from './components/UnitModal';
import { UnitsTab } from './components/UnitsTab';
import { DEFAULT_APP_STATE } from './data/defaultState';
import {
  AppState,
  ArchivedCycle,
  BuildingSettings,
  ExpenseCategory,
  ExpenseItem,
  Unit,
  UnitCalculation,
} from './types/building';
import { calculateBuildingCharges, getExpenseEffectiveTotal } from './utils/calculator';
import { setDisplayNumeralStyle } from './utils/persian';
import { exportAppStateJson, loadAppState, parseImportedState, saveAppState } from './utils/storage';
import { applyThemeToDocument } from './utils/theme';

type TabId = 'overview' | 'expenses' | 'units' | 'settings';

const NAV_ITEMS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'خلاصه', icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: 'expenses', label: 'هزینه‌ها', icon: <Receipt className="w-5 h-5" /> },
  { id: 'units', label: 'واحدها', icon: <Users className="w-5 h-5" /> },
  { id: 'settings', label: 'کارت و تنظیمات', icon: <Settings className="w-5 h-5" /> },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>('current');

  // Keep display numeral style synchronized before calculations/rendering
  setDisplayNumeralStyle(state.settings.numeralStyle);

  // Modals state
  const [expenseModalState, setExpenseModalState] = useState<{
    isOpen: boolean;
    expense: ExpenseItem | null;
    presetCategory?: ExpenseCategory;
    presetTitle?: string;
  }>({ isOpen: false, expense: null });

  const [unitModalState, setUnitModalState] = useState<{
    isOpen: boolean;
    unit: Unit | null;
  }>({ isOpen: false, unit: null });

  const [billModalState, setBillModalState] = useState<{
    unitId: string | null;
    archiveCalc: UnitCalculation | null;
    overridePeriodLabel?: string;
  }>({ unitId: null, archiveCalc: null });

  const [sendQueueOpen, setSendQueueOpen] = useState(false);
  const [groupMessageOpen, setGroupMessageOpen] = useState(false);
  const [closeCycleOpen, setCloseCycleOpen] = useState(false);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    const appTitle = state.settings.appName?.trim() || 'شارژبان';
    document.title = state.settings.buildingName?.trim()
      ? `${appTitle} — ${state.settings.buildingName.trim()}`
      : appTitle;
  }, [state.settings.appName, state.settings.buildingName]);

  useEffect(() => {
    applyThemeToDocument(state.settings.themeMode, state.settings.accentColor);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (state.settings.themeMode === 'system') {
        applyThemeToDocument('system', state.settings.accentColor);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [state.settings.themeMode, state.settings.accentColor]);

  const { unitResults, summary } = useMemo(
    () => calculateBuildingCharges(state.units, state.expenses, state.settings),
    [state.units, state.expenses, state.settings]
  );

  const selectedBillCalc: UnitCalculation | null = useMemo(() => {
    if (billModalState.archiveCalc) return billModalState.archiveCalc;
    if (!billModalState.unitId) return null;
    return unitResults.find((r) => r.unit.id === billModalState.unitId) || null;
  }, [billModalState, unitResults]);

  const billModalSettings: BuildingSettings = useMemo(() => {
    if (!billModalState.overridePeriodLabel) return state.settings;
    return {
      ...state.settings,
      periodLabel: billModalState.overridePeriodLabel,
    };
  }, [billModalState.overridePeriodLabel, state.settings]);

  const groupModalData = useMemo(() => {
    const activeArchive =
      selectedPeriodId !== 'current' && activeTab === 'overview'
        ? state.archives.find((a) => a.id === selectedPeriodId) || null
        : null;

    if (activeArchive) {
      const archiveCalcs: UnitCalculation[] = activeArchive.unitSnapshots.map((snap) => ({
        unit: {
          id: snap.unitId,
          name: snap.unitName,
          floor: snap.floor || '',
          residentName: snap.residentName,
          phone: snap.phone || '',
          residents: snap.residents,
          area: snap.area,
          coefficient: 1,
          isVacant: Boolean(snap.isVacant),
          previousBalance: snap.previousBalance,
          paid: snap.paid,
          messageSent: Boolean(snap.messageSent),
        },
        shares: snap.shares || [],
        currentMonthCharge: snap.currentMonthCharge,
        roundedCurrentCharge: snap.roundedCurrentCharge,
        previousBalance: snap.previousBalance,
        totalPayable: snap.totalPayable,
      }));
      const options: SelectableExpenseOption[] = (activeArchive.expensesSnapshot || []).map((e) => ({
        id: e.id,
        title: e.title,
        amount: e.amount,
      }));
      return {
        unitResults: archiveCalcs,
        expenseOptions: options,
        settings: { ...state.settings, periodLabel: activeArchive.periodLabel },
      };
    }

    const options: SelectableExpenseOption[] = state.expenses
      .filter((e) => e.enabled && e.amount > 0)
      .map((e) => ({
        id: e.id,
        title: e.title,
        amount: getExpenseEffectiveTotal(e, state.units),
      }));

    return {
      unitResults,
      expenseOptions: options,
      settings: state.settings,
    };
  }, [selectedPeriodId, activeTab, state.archives, state.expenses, state.units, state.settings, unitResults]);

  // Expense handlers
  const handleSaveExpense = (saved: ExpenseItem) => {
    setState((prev) => {
      const exists = prev.expenses.some((e) => e.id === saved.id);
      return {
        ...prev,
        expenses: exists
          ? prev.expenses.map((e) => (e.id === saved.id ? saved : e))
          : [...prev.expenses, saved],
      };
    });
  };

  const handleDeleteExpense = (id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));
  };

  const handleToggleExpense = (id: string) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, enabled: !e.enabled } : e)),
    }));
  };

  // Unit handlers
  const handleSaveUnit = (saved: Unit) => {
    setState((prev) => {
      const exists = prev.units.some((u) => u.id === saved.id);
      return {
        ...prev,
        units: exists ? prev.units.map((u) => (u.id === saved.id ? saved : u)) : [...prev.units, saved],
      };
    });
  };

  const handleDeleteUnit = (id: string) => {
    setState((prev) => ({
      ...prev,
      units: prev.units.filter((u) => u.id !== id),
      expenses: prev.expenses.map((e) => ({
        ...e,
        selectedUnitIds: e.selectedUnitIds.filter((uid) => uid !== id),
      })),
    }));
  };

  const handleTogglePaid = (unitId: string) => {
    if (billModalState.archiveCalc && selectedPeriodId !== 'current') {
      handleToggleArchiveUnitPaid(selectedPeriodId, unitId);
      setBillModalState((prev) =>
        prev.archiveCalc
          ? {
              ...prev,
              archiveCalc: {
                ...prev.archiveCalc,
                unit: { ...prev.archiveCalc.unit, paid: !prev.archiveCalc.unit.paid },
              },
            }
          : prev
      );
      return;
    }

    setState((prev) => ({
      ...prev,
      units: prev.units.map((u) => (u.id === unitId ? { ...u, paid: !u.paid } : u)),
    }));
  };

  const handleMarkSent = (unitId: string) => {
    if (selectedPeriodId !== 'current') {
      setState((prev) => ({
        ...prev,
        archives: prev.archives.map((arc) =>
          arc.id !== selectedPeriodId
            ? arc
            : {
                ...arc,
                unitSnapshots: arc.unitSnapshots.map((u) =>
                  u.unitId === unitId ? { ...u, messageSent: true } : u
                ),
              }
        ),
      }));
      return;
    }

    setState((prev) => ({
      ...prev,
      units: prev.units.map((u) => (u.id === unitId ? { ...u, messageSent: true } : u)),
    }));
  };

  // Archive handlers
  const handleToggleArchiveUnitPaid = (archiveId: string, unitId: string) => {
    setState((prev) => ({
      ...prev,
      archives: prev.archives.map((arc) => {
        if (arc.id !== archiveId) return arc;
        const updatedUnits = arc.unitSnapshots.map((u) =>
          u.unitId === unitId ? { ...u, paid: !u.paid } : u
        );
        const collectedAmount = updatedUnits
          .filter((u) => u.paid)
          .reduce((sum, u) => sum + Math.max(0, u.totalPayable), 0);
        const paidCount = updatedUnits.filter((u) => u.paid).length;
        return {
          ...arc,
          unitSnapshots: updatedUnits,
          collectedAmount,
          paidCount,
        };
      }),
    }));
  };

  const handleDeleteArchive = (archiveId: string) => {
    setState((prev) => ({
      ...prev,
      archives: prev.archives.filter((arc) => arc.id !== archiveId),
    }));
    setSelectedPeriodId('current');
  };

  // Settings & Cycle Close handlers
  const handleUpdateSettings = (patch: Partial<BuildingSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleCloseCycle = (
    nextPeriodLabel: string,
    carryUnpaid: boolean,
    resetExpenseAmounts: boolean
  ) => {
    const archive: ArchivedCycle = {
      id: `arc-${Date.now()}`,
      periodLabel: state.settings.periodLabel,
      archivedAt: new Date().toISOString(),
      totalAmount: summary.totalPayableAllUnits,
      collectedAmount: summary.totalCollected,
      totalExpensesAmount: summary.totalExpensesAmount,
      unitsCount: unitResults.length,
      paidCount: summary.paidCount,
      expensesSnapshot: state.expenses
        .filter((e) => e.enabled && e.amount > 0)
        .map((e) => ({
          id: e.id,
          title: e.title,
          category: e.category,
          amount: getExpenseEffectiveTotal(e, state.units),
          method: e.method,
        })),
      unitSnapshots: unitResults.map((r) => ({
        unitId: r.unit.id,
        unitName: r.unit.name,
        floor: r.unit.floor,
        residentName: r.unit.residentName,
        phone: r.unit.phone,
        residents: r.unit.residents,
        area: r.unit.area,
        isVacant: r.unit.isVacant,
        shares: r.shares,
        currentMonthCharge: r.currentMonthCharge,
        roundedCurrentCharge: r.roundedCurrentCharge,
        previousBalance: r.previousBalance,
        totalPayable: r.totalPayable,
        paid: r.unit.paid,
        messageSent: r.unit.messageSent,
      })),
    };

    const resultMap = new Map(unitResults.map((r) => [r.unit.id, r]));

    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        periodLabel: nextPeriodLabel,
      },
      units: prev.units.map((u) => {
        const calc = resultMap.get(u.id);
        let nextPrevBalance = 0;
        if (carryUnpaid && calc) {
          if (!u.paid && calc.totalPayable > 0) {
            nextPrevBalance = calc.totalPayable;
          } else if (calc.totalPayable < 0) {
            nextPrevBalance = calc.totalPayable;
          }
        }
        return {
          ...u,
          previousBalance: nextPrevBalance,
          paid: false,
          messageSent: false,
        };
      }),
      expenses: resetExpenseAmounts
        ? prev.expenses.map((e) => ({ ...e, amount: 0 }))
        : prev.expenses,
      archives: [archive, ...prev.archives].slice(0, 36),
    }));
    setSelectedPeriodId('current');
  };

  const handleExportJson = () => {
    const dataStr = exportAppStateJson(state);
    const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sharjban-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (json: string): boolean => {
    const parsed = parseImportedState(json);
    if (!parsed) return false;
    setState(parsed);
    setSelectedPeriodId('current');
    return true;
  };

  const handleResetDefault = () => {
    setState(DEFAULT_APP_STATE);
    setSelectedPeriodId('current');
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#F7F8FA] dark:bg-slate-950 text-[#111827] dark:text-slate-100 transition-colors">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 pt-safe bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[#E5E7EB] dark:border-slate-800">
        <div className="max-w-6xl mx-auto h-14 px-4 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Customizable Brand */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('overview');
              setSelectedPeriodId('current');
            }}
            className="flex items-center gap-2 text-base font-extrabold tracking-tight text-[#111827] dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            <AppLogo
              iconId={state.settings.appIconId}
              customIconUrl={state.settings.appCustomIconUrl}
              size="sm"
            />
            <span className="max-w-[160px] truncate">{state.settings.appName || 'شارژبان'}</span>
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-[var(--accent)] border-[var(--accent)] font-semibold'
                      : 'border-transparent hover:text-[#111827] dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSendQueueOpen(true)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:bg-[var(--accent-hover)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>ارسال گروهی</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 pt-4 pb-24 md:pb-10">
        {activeTab === 'overview' && (
          <OverviewTab
            settings={state.settings}
            summary={summary}
            unitResults={unitResults}
            archives={state.archives}
            selectedPeriodId={selectedPeriodId}
            onSelectPeriod={setSelectedPeriodId}
            onOpenSendQueue={() => setSendQueueOpen(true)}
            onOpenGroupMessage={() => setGroupMessageOpen(true)}
            onOpenBillModal={(calc, overridePeriodLabel) =>
              setBillModalState({
                unitId: calc.unit.id,
                archiveCalc: overridePeriodLabel ? calc : null,
                overridePeriodLabel,
              })
            }
            onTogglePaid={handleTogglePaid}
            onToggleArchiveUnitPaid={handleToggleArchiveUnitPaid}
            onDeleteArchive={handleDeleteArchive}
            onAddExpense={() => setExpenseModalState({ isOpen: true, expense: null })}
            onGoToSettings={() => setActiveTab('settings')}
            onOpenCloseCycle={() => setCloseCycleOpen(true)}
          />
        )}

        {activeTab === 'expenses' && (
          <ExpensesTab
            expenses={state.expenses}
            units={state.units}
            density={state.settings.density}
            onAddPreset={(category, title) =>
              setExpenseModalState({
                isOpen: true,
                expense: null,
                presetCategory: category,
                presetTitle: title,
              })
            }
            onEditExpense={(expense) => setExpenseModalState({ isOpen: true, expense })}
            onToggleExpense={handleToggleExpense}
            onOpenGroupMessage={() => setGroupMessageOpen(true)}
          />
        )}

        {activeTab === 'units' && (
          <UnitsTab
            unitResults={unitResults}
            summary={summary}
            density={state.settings.density}
            onAddUnit={() => setUnitModalState({ isOpen: true, unit: null })}
            onEditUnit={(unit) => setUnitModalState({ isOpen: true, unit })}
            onTogglePaid={handleTogglePaid}
            onOpenBillModal={(calc) =>
              setBillModalState({ unitId: calc.unit.id, archiveCalc: null })
            }
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            settings={state.settings}
            archives={state.archives}
            onUpdateSettings={handleUpdateSettings}
            onSelectArchiveInOverview={(archiveId) => {
              setSelectedPeriodId(archiveId);
              setActiveTab('overview');
            }}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onResetDefault={handleResetDefault}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Navigation (Natural Thumb Zone, 56px height) */}
      <nav
        aria-label="منوی اصلی"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-[#E5E7EB] dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-4 h-14 items-center">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'text-[var(--accent)]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {item.icon}
                <span className={`text-[11px] whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Bottom Sheets */}
      <BillSendModal
        calc={selectedBillCalc}
        settings={billModalSettings}
        onClose={() => setBillModalState({ unitId: null, archiveCalc: null })}
        onMarkSent={handleMarkSent}
        onTogglePaid={handleTogglePaid}
      />

      <SendQueueModal
        isOpen={sendQueueOpen}
        onClose={() => setSendQueueOpen(false)}
        unitResults={unitResults}
        settings={state.settings}
        onMarkSent={handleMarkSent}
      />

      <GroupMessageModal
        isOpen={groupMessageOpen}
        onClose={() => setGroupMessageOpen(false)}
        unitResults={groupModalData.unitResults}
        expenseOptions={groupModalData.expenseOptions}
        settings={groupModalData.settings}
      />

      <ExpenseModal
        isOpen={expenseModalState.isOpen}
        expense={expenseModalState.expense}
        presetCategory={expenseModalState.presetCategory}
        presetTitle={expenseModalState.presetTitle}
        units={state.units}
        onClose={() => setExpenseModalState({ isOpen: false, expense: null })}
        onSave={handleSaveExpense}
        onDelete={handleDeleteExpense}
      />

      <UnitModal
        isOpen={unitModalState.isOpen}
        unit={unitModalState.unit}
        nextUnitNumber={state.units.length + 1}
        onClose={() => setUnitModalState({ isOpen: false, unit: null })}
        onSave={handleSaveUnit}
        onDelete={handleDeleteUnit}
      />

      <CloseCycleModal
        isOpen={closeCycleOpen}
        currentPeriod={state.settings.periodLabel}
        summary={summary}
        onClose={() => setCloseCycleOpen(false)}
        onConfirm={handleCloseCycle}
      />

      <OfflineIndicator />
    </div>
  );
}
