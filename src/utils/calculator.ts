import {
  AllocationMethod,
  BuildingSettings,
  BuildingSummary,
  ExpenseCategory,
  ExpenseItem,
  RoundingStep,
  Unit,
  UnitCalculation,
  UnitExpenseShare,
} from '../types/building';
import { formatCardCompact, formatToman } from './persian';

export const ALLOCATION_METHOD_LABELS: Record<AllocationMethod, { label: string; hint: string }> = {
  equal: {
    label: 'مساوی بین واحدها',
    hint: 'مبلغ کل به تعداد مساوی بین واحدها تقسیم می‌شود',
  },
  residents: {
    label: 'بر اساس تعداد ساکنین (نفری)',
    hint: 'متناسب با تعداد افراد ساکن هر واحد (مناسب آب و زباله)',
  },
  area: {
    label: 'بر اساس متراژ واحد',
    hint: 'متناسب با مساحت هر واحد به متر مربع (مناسب تعمیرات و مشاعات)',
  },
  coefficient: {
    label: 'بر اساس ضریب سهم',
    hint: 'متناسب با ضریب دلخواه هر واحد (مثلاً تجاری ۲ یا واحد خاص ۱.۵)',
  },
  fixed_per_unit: {
    label: 'مبلغ ثابت به ازای هر واحد',
    hint: 'مبلغ وارد شده عیناً به هر واحد مشمول اضافه می‌شود',
  },
  fixed_per_resident: {
    label: 'مبلغ ثابت به ازای هر نفر',
    hint: 'مبلغ وارد شده در تعداد ساکنین هر واحد ضرب می‌شود',
  },
  custom_units: {
    label: 'فقط واحدهای انتخابی',
    hint: 'مبلغ کل فقط بین واحدهایی که تیک بزنید مساوی تقسیم می‌شود',
  },
};

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  water: 'آب مشاع',
  electricity: 'برق مشاع',
  gas: 'گاز و موتورخانه',
  cleaning: 'نظافت و سرایداری',
  elevator: 'آسانسور و سرویس',
  maintenance: 'تعمیرات و نگهداری',
  reserve: 'صندوق ذخیره ساختمان',
  other: 'سایر هزینه‌ها',
};

export function roundAmount(value: number, step: RoundingStep): number {
  if (!step || step <= 0) return Math.round(value);
  return Math.round(value / step) * step;
}

/**
 * Calculates total effective cost of an expense item (especially for fixed-per-unit / fixed-per-resident)
 */
export function getExpenseEffectiveTotal(expense: ExpenseItem, units: Unit[]): number {
  if (!expense.enabled) return 0;

  switch (expense.method) {
    case 'fixed_per_unit': {
      const eligibleCount = units.filter((u) => expense.includeVacant || !u.isVacant).length;
      return expense.amount * eligibleCount;
    }
    case 'fixed_per_resident': {
      const totalResidents = units.reduce((sum, u) => sum + (u.isVacant ? 0 : Math.max(0, u.residents)), 0);
      return expense.amount * totalResidents;
    }
    default:
      return expense.amount;
  }
}

export function calculateBuildingCharges(
  units: Unit[],
  expenses: ExpenseItem[],
  settings: BuildingSettings
): { unitResults: UnitCalculation[]; summary: BuildingSummary } {
  const sharesByUnitId: Record<string, UnitExpenseShare[]> = {};
  for (const unit of units) {
    sharesByUnitId[unit.id] = [];
  }

  let totalExpensesAmount = 0;

  for (const expense of expenses) {
    if (!expense.enabled || expense.amount <= 0) continue;

    let weights: { unitId: string; weight: number }[] = [];
    let isFixedPerItem = false;

    switch (expense.method) {
      case 'equal': {
        weights = units
          .filter((u) => expense.includeVacant || !u.isVacant)
          .map((u) => ({ unitId: u.id, weight: 1 }));
        break;
      }
      case 'residents': {
        weights = units
          .filter((u) => !u.isVacant && u.residents > 0)
          .map((u) => ({ unitId: u.id, weight: u.residents }));
        break;
      }
      case 'area': {
        weights = units
          .filter((u) => (expense.includeVacant || !u.isVacant) && u.area > 0)
          .map((u) => ({ unitId: u.id, weight: u.area }));
        break;
      }
      case 'coefficient': {
        weights = units
          .filter((u) => (expense.includeVacant || !u.isVacant) && u.coefficient > 0)
          .map((u) => ({ unitId: u.id, weight: u.coefficient }));
        break;
      }
      case 'custom_units': {
        const selectedSet = new Set(expense.selectedUnitIds);
        weights = units
          .filter((u) => selectedSet.has(u.id))
          .map((u) => ({ unitId: u.id, weight: 1 }));
        break;
      }
      case 'fixed_per_unit': {
        isFixedPerItem = true;
        const eligible = units.filter((u) => expense.includeVacant || !u.isVacant);
        for (const u of eligible) {
          sharesByUnitId[u.id].push({
            expenseId: expense.id,
            title: expense.title,
            category: expense.category,
            method: expense.method,
            amount: expense.amount,
          });
          totalExpensesAmount += expense.amount;
        }
        break;
      }
      case 'fixed_per_resident': {
        isFixedPerItem = true;
        for (const u of units) {
          const count = u.isVacant ? 0 : Math.max(0, u.residents);
          if (count > 0) {
            const share = expense.amount * count;
            sharesByUnitId[u.id].push({
              expenseId: expense.id,
              title: expense.title,
              category: expense.category,
              method: expense.method,
              amount: share,
            });
            totalExpensesAmount += share;
          }
        }
        break;
      }
    }

    if (!isFixedPerItem) {
      const totalWeight = weights.reduce((acc, w) => acc + w.weight, 0);
      if (totalWeight > 0) {
        totalExpensesAmount += expense.amount;
        for (const w of weights) {
          const rawShare = (expense.amount * w.weight) / totalWeight;
          sharesByUnitId[w.unitId].push({
            expenseId: expense.id,
            title: expense.title,
            category: expense.category,
            method: expense.method,
            amount: rawShare,
          });
        }
      }
    }
  }

  const unitResults: UnitCalculation[] = units.map((unit) => {
    const shares = sharesByUnitId[unit.id] || [];
    const currentMonthCharge = shares.reduce((sum, s) => sum + s.amount, 0);
    const roundedCurrentCharge = roundAmount(currentMonthCharge, settings.roundingStep);
    const totalPayable = roundedCurrentCharge + unit.previousBalance;

    return {
      unit,
      shares,
      currentMonthCharge,
      roundedCurrentCharge,
      previousBalance: unit.previousBalance,
      totalPayable,
    };
  });

  const totalPreviousBalance = unitResults.reduce((s, r) => s + r.previousBalance, 0);
  const totalPayableAllUnits = unitResults.reduce((s, r) => s + Math.max(0, r.totalPayable), 0);
  const totalCollected = unitResults
    .filter((r) => r.unit.paid)
    .reduce((s, r) => s + Math.max(0, r.totalPayable), 0);
  const totalPending = Math.max(0, totalPayableAllUnits - totalCollected);

  const summary: BuildingSummary = {
    totalExpensesAmount,
    totalPreviousBalance,
    totalPayableAllUnits,
    totalCollected,
    totalPending,
    paidCount: units.filter((u) => u.paid).length,
    unpaidCount: units.filter((u) => !u.paid).length,
    totalResidents: units.reduce((s, u) => s + (u.isVacant ? 0 : Math.max(0, u.residents)), 0),
    totalArea: units.reduce((s, u) => s + Math.max(0, u.area), 0),
    activeUnitsCount: units.filter((u) => !u.isVacant).length,
  };

  return { unitResults, summary };
}

/**
 * Generates a crisp, mobile-friendly Persian billing message with optional item breakdown and copy-ready bank card number.
 */
export function buildUnitBillMessage(calc: UnitCalculation, settings: BuildingSettings): string {
  const { unit, shares, roundedCurrentCharge, previousBalance, totalPayable } = calc;
  const lines: string[] = [];

  const greeting = settings.customGreeting?.trim()
    ? settings.customGreeting.trim()
    : 'سلام و وقت بخیر';

  lines.push(`${greeting} ${unit.residentName ? `${unit.residentName} عزیز` : 'ساکن گرامی'}`);
  lines.push(`🏢 ${settings.buildingName || 'ساختمان'} — ${unit.name}`);
  lines.push(`📅 صورت‌حساب دوره: ${settings.periodLabel}`);
  lines.push('────────────────');

  if (settings.includeBreakdownInMessage && shares.length > 0) {
    for (const share of shares) {
      lines.push(`• ${share.title}: ${formatToman(Math.round(share.amount), true)}`);
    }
    if (settings.roundingStep > 0 && Math.abs(roundedCurrentCharge - calc.currentMonthCharge) >= 1) {
      lines.push(`جمع رندشده این دوره: ${formatToman(roundedCurrentCharge, true)}`);
    }
  } else {
    lines.push(`• جمع شارژ دوره: ${formatToman(roundedCurrentCharge, true)}`);
  }

  if (previousBalance > 0) {
    lines.push(`• مانده بدهی قبلی: ${formatToman(previousBalance, true)}`);
  } else if (previousBalance < 0) {
    lines.push(`• کسر بستانکاری قبلی: ${formatToman(Math.abs(previousBalance), true)}`);
  }

  lines.push('────────────────');
  if (totalPayable <= 0) {
    lines.push(`✅ وضعیت حساب: تسویه / بستانکار (${formatToman(Math.abs(totalPayable), true)})`);
  } else {
    lines.push(`💰 مبلغ قابل پرداخت: ${formatToman(totalPayable, true)}`);
  }

  const compactCard = formatCardCompact(settings.cardNumber);
  if (compactCard && totalPayable > 0) {
    lines.push('');
    lines.push('💳 شماره کارت جهت واریز:');
    lines.push(compactCard);
    if (settings.cardOwner?.trim()) {
      lines.push(`به نام: ${settings.cardOwner.trim()}`);
    }
  }

  if (settings.shebaNumber?.trim() && totalPayable > 0) {
    lines.push(`شبا: ${settings.shebaNumber.trim()}`);
  }

  if (settings.customFooter?.trim()) {
    lines.push('');
    lines.push(settings.customFooter.trim());
  }

  return lines.join('\n');
}

export interface GroupMessageOptions {
  selectedExpenseIds: string[];
  layout: 'compact' | 'detailed';
  includeResidentName: boolean;
  includePreviousBalance: boolean;
  includeCardInfo: boolean;
  onlyUnpaid: boolean;
  skipZeroUnits: boolean;
}

/**
 * Generates a single unified message for the building's group chat (WhatsApp/Eitaa/Telegram)
 * breaking down one or more selected expenses per unit.
 */
export function buildGroupExpensesMessage(
  unitResults: UnitCalculation[],
  expenseTitlesById: Record<string, string>,
  settings: BuildingSettings,
  options: GroupMessageOptions
): string {
  const selectedSet = new Set(options.selectedExpenseIds);
  const selectedTitles = options.selectedExpenseIds
    .map((id) => expenseTitlesById[id])
    .filter(Boolean);

  const lines: string[] = [];
  lines.push(`🏢 ${settings.buildingName || 'ساختمان'} — دوره ${settings.periodLabel}`);

  if (selectedTitles.length > 0) {
    lines.push(`گزارش ${selectedTitles.join(' و ')} به تفکیک هر واحد به شرح زیر است:`);
  } else {
    lines.push('گزارش شارژ واحدها به شرح زیر است:');
  }
  lines.push('────────────────');

  let includedCount = 0;

  for (const calc of unitResults) {
    if (options.onlyUnpaid && calc.unit.paid) continue;

    const matchedShares = calc.shares.filter((s) => selectedSet.has(s.expenseId));
    const rawSelectedSum = matchedShares.reduce((sum, s) => sum + s.amount, 0);
    const roundedSum = roundAmount(rawSelectedSum, settings.roundingStep);
    const prevBal = options.includePreviousBalance ? calc.previousBalance : 0;
    const unitTotal = roundedSum + prevBal;

    if (options.skipZeroUnits && unitTotal <= 0 && matchedShares.length === 0) {
      continue;
    }

    includedCount++;
    const namePart =
      options.includeResidentName && calc.unit.residentName
        ? `${calc.unit.name} (${calc.unit.residentName})`
        : calc.unit.name;

    if (options.layout === 'compact') {
      const parts: string[] = matchedShares.map(
        (s) => `${s.title}: ${formatToman(Math.round(s.amount))}`
      );
      if (prevBal > 0) parts.push(`بدهی قبلی: ${formatToman(prevBal)}`);
      if (prevBal < 0) parts.push(`بستانکاری: −${formatToman(Math.abs(prevBal))}`);

      const breakdownStr = parts.length > 0 ? `${parts.join(' ، ')} ← ` : '';
      const totalStr =
        unitTotal <= 0 ? 'تسویه (۰ تومان)' : `جمعاً ${formatToman(unitTotal, true)}`;
      lines.push(`• ${namePart}: ${breakdownStr}${totalStr}`);
    } else {
      lines.push(`▫️ ${namePart}`);
      for (const s of matchedShares) {
        lines.push(`  - ${s.title}: ${formatToman(Math.round(s.amount), true)}`);
      }
      if (prevBal > 0) {
        lines.push(`  - مانده بدهی قبلی: ${formatToman(prevBal, true)}`);
      } else if (prevBal < 0) {
        lines.push(`  - کسر بستانکاری قبلی: ${formatToman(Math.abs(prevBal), true)}`);
      }
      lines.push(
        unitTotal <= 0
          ? '  ← وضعیت: تسویه (۰ تومان)'
          : `  ← جمع قابل پرداخت: ${formatToman(unitTotal, true)}`
      );
      lines.push('');
    }
  }

  if (includedCount === 0) {
    lines.push('موردی برای نمایش با فیلتر انتخاب‌شده وجود ندارد.');
  }

  if (options.layout === 'compact') {
    lines.push('────────────────');
  } else if (lines[lines.length - 1] !== '') {
    lines.push('────────────────');
  } else {
    lines[lines.length - 1] = '────────────────';
  }

  if (options.includeCardInfo) {
    const compactCard = formatCardCompact(settings.cardNumber);
    if (compactCard) {
      lines.push('💳 شماره کارت جهت واریز:');
      lines.push(compactCard);
      if (settings.cardOwner?.trim()) {
        lines.push(`به نام: ${settings.cardOwner.trim()}`);
      }
    }
    if (settings.shebaNumber?.trim()) {
      lines.push(`شبا: ${settings.shebaNumber.trim()}`);
    }
  }

  if (settings.customFooter?.trim()) {
    lines.push(settings.customFooter.trim());
  }

  return lines.join('\n');
}
