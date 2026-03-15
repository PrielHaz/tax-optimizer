export interface TaxLot {
  principal: number;
  monthsSinceDeposit: number;
  depositMonthIndex: number;
}

export interface PortfolioState {
  totalPrincipal: number;
  totalAdjustedPrincipal: number;
  totalValue: number;
  totalProfit: number;
  realProfit: number;
  realTaxIfSoldAll: number;
  nominalTaxIfSoldAll: number;
}

export interface AccumulationData extends PortfolioState {
  month: number;
  year: number;
}

export interface WithdrawalData {
  month: number;
  year: number;
  fifoState: PortfolioState;
  lifoState: PortfolioState;
  fifoYearlySales: any[];
  lifoYearlySales: any[];
}

export interface SimulationParams {
  initialDeposit: number;
  monthlyDeposit: number;
  yearsOfDeposits: number;
  annualReturn: number;
  annualInflation: number;
  taxRate: number;
  monthlyWithdrawal: number;
  withdrawalInflationAdjusted: boolean;
  withdrawalYears: number; // how many years to show in retirement
}

const getMonthlyRate = (annualRate: number) => Math.pow(1 + annualRate, 1 / 12) - 1;

export function calculatePortfolioState(
  lots: TaxLot[],
  monthlyReturn: number,
  monthlyInflation: number,
  taxRate: number,
  additionalMonths: number = 0 // Months passed since accumulation phase ended
): PortfolioState {
  let totalPrincipal = 0;
  let totalValue = 0;
  let totalAdjustedPrincipal = 0;

  for (const lot of lots) {
    const totalMonths = lot.monthsSinceDeposit + additionalMonths;
    totalPrincipal += lot.principal;

    // lot current value
    const lotValue = lot.principal * Math.pow(1 + monthlyReturn, totalMonths);
    totalValue += lotValue;

    // lot adjusted principal
    const lotAdjusted = lot.principal * Math.pow(1 + monthlyInflation, totalMonths);
    totalAdjustedPrincipal += lotAdjusted;
  }

  const totalNominalProfit = Math.max(0, totalValue - totalPrincipal);
  const nominalTaxIfSoldAll = totalNominalProfit * taxRate;

  const realProfit = Math.max(0, totalValue - totalAdjustedPrincipal);
  const realTaxIfSoldAll = realProfit * taxRate;

  return {
    totalPrincipal,
    totalAdjustedPrincipal,
    totalValue,
    totalProfit: totalNominalProfit,
    realProfit,
    nominalTaxIfSoldAll,
    realTaxIfSoldAll,
  };
}

export function simulateAccumulation(params: SimulationParams): {
  lots: TaxLot[],
  yearlyData: AccumulationData[]
} {
  const { initialDeposit, monthlyDeposit, yearsOfDeposits, annualReturn, annualInflation, taxRate } = params;
  const mReturn = getMonthlyRate(annualReturn);
  const mInflation = getMonthlyRate(annualInflation);
  const totalMonths = yearsOfDeposits * 12;

  let lots: TaxLot[] = [];
  if (initialDeposit > 0) {
    lots.push({ principal: initialDeposit, monthsSinceDeposit: 0, depositMonthIndex: 0 });
  }

  const yearlyData: AccumulationData[] = [];

  // Year 0
  const state0 = calculatePortfolioState(lots, mReturn, mInflation, taxRate, 0);
  yearlyData.push({ month: 0, year: 0, ...state0 });

  for (let m = 1; m <= totalMonths; m++) {
    // Age existing lots
    for (let i = 0; i < lots.length; i++) {
      lots[i].monthsSinceDeposit++;
    }

    // Add new deposit at the end of the month
    if (monthlyDeposit > 0) {
      lots.push({ principal: monthlyDeposit, monthsSinceDeposit: 0, depositMonthIndex: m });
    }

    // Record yearly state
    if (m % 12 === 0) {
      const state = calculatePortfolioState(lots, mReturn, mInflation, taxRate, 0);
      yearlyData.push({
        month: m,
        year: m / 12,
        ...state
      });
    }
  }

  // If no years, year 0 is already computed
  if (totalMonths === 0) {
    // Just return what we have (year 0)
  }

  return { lots, yearlyData };
}

// Helper to sell from a specific lot. Returns detailed info about the sale
function sellFromLot(
  lot: TaxLot,
  targetNet: number,
  monthsGrowth: number,
  mReturn: number,
  mInflation: number,
  taxRate: number
): { netYield: number; remainingLot: TaxLot | null; details: any } {
  const nominalVal = lot.principal * Math.pow(1 + mReturn, monthsGrowth);
  const adjustedVal = lot.principal * Math.pow(1 + mInflation, monthsGrowth);

  const r = adjustedVal / nominalVal; // ratio of adjusted principal to nominal value for THIS formula (Israeli real tax)

  // Tax(X) = max(0, X - X*r) * taxRate = X * max(0, 1 - r) * taxRate
  // Net(X) = X - Tax(X) = X * (1 - max(0, 1 - r) * taxRate)
  const taxFactor = max0(1 - r) * taxRate;
  const netFactor = 1 - taxFactor;

  const requiredGross = targetNet / netFactor;

  let fractionSold = 0;
  let remainingLot: TaxLot | null = null;
  let actualNet = 0;

  if (requiredGross >= nominalVal) {
    // Sell entire lot
    fractionSold = 1;
    actualNet = nominalVal * netFactor;
    remainingLot = null;
  } else {
    // Partial sell
    fractionSold = requiredGross / nominalVal;
    actualNet = targetNet;
    remainingLot = { principal: lot.principal * (1 - fractionSold), monthsSinceDeposit: lot.monthsSinceDeposit, depositMonthIndex: lot.depositMonthIndex };
  }

  const principalSold = lot.principal * fractionSold;
  const nominalValueSold = nominalVal * fractionSold;
  const adjustedPrincipalSold = adjustedVal * fractionSold;

  // Real tax calculation precisely on the fraction sold
  const realProfitSold = Math.max(0, nominalValueSold - adjustedPrincipalSold);
  const taxPaid = realProfitSold * taxRate;
  const nominalProfitSold = Math.max(0, nominalValueSold - principalSold);
  const nominalTaxPaid = nominalProfitSold * taxRate;

  return {
    netYield: actualNet,
    remainingLot,
    details: {
      depositMonthIndex: lot.depositMonthIndex,
      originalPrincipal: lot.principal,
      monthsSinceDeposit: lot.monthsSinceDeposit,
      totalMonthsAged: monthsGrowth,
      fractionSold,
      principalSold,
      nominalValueSold,
      adjustedPrincipalSold,
      realProfitSold,
      taxPaid, // this is real tax
      nominalProfitSold,
      nominalTaxPaid,
      netYield: actualNet,
      preSaleNominalValue: nominalVal
    }
  };
}

function max0(v: number) {
  return v > 0 ? v : 0;
}

export function simulateWithdrawal(params: SimulationParams, startLots: TaxLot[]): WithdrawalData[] {
  const mReturn = getMonthlyRate(params.annualReturn);
  const mInflation = getMonthlyRate(params.annualInflation);
  const totalMonths = params.withdrawalYears * 12;

  // Clone lots for deep copy
  let fifoLots = startLots.map(l => ({ ...l }));
  let lifoLots = startLots.map(l => ({ ...l }));

  let currentTargetNet = params.monthlyWithdrawal;
  const withdrawalData: WithdrawalData[] = [];

  // Add the year 0 of retirement (which is exactly the end of accumulation)
  withdrawalData.push({
    month: params.yearsOfDeposits * 12,
    year: params.yearsOfDeposits,
    fifoState: calculatePortfolioState(fifoLots, mReturn, mInflation, params.taxRate, 0),
    lifoState: calculatePortfolioState(lifoLots, mReturn, mInflation, params.taxRate, 0),
    fifoYearlySales: [],
    lifoYearlySales: []
  });

  let currentYearFifoSales: any[] = [];
  let currentYearLifoSales: any[] = [];

  for (let m = 1; m <= totalMonths; m++) {
    // 1. Inflate withdrawal target if needed
    // Inflation applies relative to the first month of retirement.
    // We adjust it yearly or monthly. Let's do monthly smoothly for precision.
    if (params.withdrawalInflationAdjusted && m > 1) {
       currentTargetNet *= (1 + mInflation);
    }

    // Process FIFO
    let fifoNetGathered = 0;
    while (fifoNetGathered < currentTargetNet - 0.001 && fifoLots.length > 0) {
       const oldest = fifoLots[0];
       const result = sellFromLot(oldest, currentTargetNet - fifoNetGathered, oldest.monthsSinceDeposit + m, mReturn, mInflation, params.taxRate);
       fifoNetGathered += result.netYield;
       currentYearFifoSales.push(result.details);
       if (!result.remainingLot) {
         fifoLots.shift(); // remove 0th
       } else {
         fifoLots[0] = result.remainingLot; // update 0th
       }
    }

    // Process LIFO
    let lifoNetGathered = 0;
    while (lifoNetGathered < currentTargetNet - 0.001 && lifoLots.length > 0) {
       const newest = lifoLots[lifoLots.length - 1];
       const result = sellFromLot(newest, currentTargetNet - lifoNetGathered, newest.monthsSinceDeposit + m, mReturn, mInflation, params.taxRate);
       lifoNetGathered += result.netYield;
       currentYearLifoSales.push(result.details);
       if (!result.remainingLot) {
         lifoLots.pop(); // remove last
       } else {
         lifoLots[lifoLots.length - 1] = result.remainingLot; // update last
       }
    }

    // Record Data Yearly
    if (m % 12 === 0) {
      withdrawalData.push({
        month: params.yearsOfDeposits * 12 + m,
        year: params.yearsOfDeposits + m / 12,
        fifoState: calculatePortfolioState(fifoLots, mReturn, mInflation, params.taxRate, m),
        lifoState: calculatePortfolioState(lifoLots, mReturn, mInflation, params.taxRate, m),
        fifoYearlySales: aggregateSales(currentYearFifoSales),
        lifoYearlySales: aggregateSales(currentYearLifoSales)
      });
      currentYearFifoSales = [];
      currentYearLifoSales = [];
    }
  }

  return withdrawalData;
}

function aggregateSales(sales: any[]) {
  const map = new Map<number, any>();
  for (const s of sales) {
    if (!map.has(s.depositMonthIndex)) {
      map.set(s.depositMonthIndex, {
        ...s,
        initialPrincipalOfYear: s.originalPrincipal,
        initialNominalValueOfYear: s.preSaleNominalValue
      });
    } else {
      const existing = map.get(s.depositMonthIndex);
      existing.principalSold += s.principalSold;
      existing.nominalValueSold += s.nominalValueSold;
      existing.adjustedPrincipalSold += s.adjustedPrincipalSold;
      existing.realProfitSold += s.realProfitSold;
      existing.taxPaid += s.taxPaid;
      existing.nominalProfitSold += s.nominalProfitSold;
      existing.nominalTaxPaid += s.nominalTaxPaid;
      existing.netYield += s.netYield;
    }
  }

  const result = Array.from(map.values());
  for (const s of result) {
    s.fractionSold = s.principalSold / s.initialPrincipalOfYear;
    // ensure capping at 1 due to minor floats
    if (s.fractionSold > 1) s.fractionSold = 1;
  }
  return result;
}
