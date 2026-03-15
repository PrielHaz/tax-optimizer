export const he = {
  title: "סימולטור אופטימיזציית מס ופרישה",
  intro: {
    title: "מה זה FIFO ו-LIFO?",
    fifoDesc: "FIFO (First In, First Out) - מוכרים קודם את המניות שקנינו ראשונות (הוותיקות ביותר). אלו בדרך כלל צברו את הרווח הגבוה ביותר, ולכן נשלם עליהן יותר מס במעמד המכירה.",
    lifoDesc: "LIFO (Last In, First Out) - מוכרים קודם את המניות שקנינו אחרונות (החדשות ביותר). אלו צברו הכי מעט רווח, ולכן נשלם עליהן פחות מס עכשיו (ודוחים את תשלום המס הגבוה לעתיד)."
  },
  assumptionsTitle: "הערות להרצת הסימולציה",
  assumptions: [
    "התשואה השנתית מתפלגת באופן אחיד חודשית.",
    "מס משולם רק בעת משיכה (אסטרטגיית 'קנה והחזק').",
    "חישוב מס ריאלי מתבצע על פי הנהוג בישראל - מס מחושב רק על הרווח שמעל לאינפלציה (קרן צמודה).",
    "התיק ממשיך לצבור תשואה גם לאחר תחילת הפרישה על הכסף שעוד לא נמשך.",
    "הנתונים בטבלה תואמים לחלוטין לחישובי 'המשקיע העצלן' (lazyinvestor.co.il/realtax).",
    "שנת '0' בטבלה מציגה את השווי רגע לאחר ההפקדה הראשונית, ומשמשת נקודת התחלה נקיה."
  ],
  inputs: {
    initialDeposit: "הפקדה ראשונית",
    monthlyDeposit: "הפקדה חודשית",
    yearsOfDeposits: "שנות הפקדה (צבירה)",
    annualReturn: "תשואה שנתית ממוצעת (%)",
    annualInflation: "אינפלציה שנתית ממוצעת (%)",
    taxRate: "שיעור מס (למשל 25% בישראל נכון ל-2026)",
    retirementSettings: "הגדרות פרישה ומשיכה",
    monthlyWithdrawal: "משיכה חודשית רצויה (נטו)",
    withdrawalYears: "שנות מחיה בפרישה לסימולציה"
  },
  chart: {
    title: "צבירה ודעיכת תיק",
    subtitle: "השוואת משיכה לפי FIFO מול LIFO תחת מיסוי נומינלי (ללא מיסוי ריאלי)",
    principal: "קרן נומינלית (הפקדות)",
    profit: "רווח ללא קרן",
    totalValue: "שווי תיק נומינאלי",
    fifoSuffix: " (FIFO)",
    lifoSuffix: " (LIFO)",
    accumulationPhase: "שלב צבירה",
    withdrawalPhase: "שלב משיכה (פרישה)"
  },
  table: {
    title: "טבלת צבירה שנתית עד שנת הפרישה (לו היינו מוכרים את כל התיק בסוף השנה)",
    year: "שנה",
    principal: "קרן הפקדות",
    adjustedPrincipal: "קרן מתואמת (הפקדות כולל אינפלציה)",
    profit: "רווח נומינלי (שווי תיק פחות קרן)",
    totalValue: "שווי תיק נומינאלי (קרן + רווח ברוטו)",
    nominalTax: "מס נומינאלי",
    netNominal: "שווי תיק נומינאלי נטו (מכירה ללא מס ריאלי)",
    realProfit: "רווח ריאלי (בסיס למס)",
    realTax: "מס ריאלי (מותאם)",
    netReal: "שווי התיק נטו (מכירה עם מס ריאלי)",
    taxSaved: "חיסכון במס (שווי תיק נטו עם מס ריאלי פחות נטו ללא ריאלי)",
  },
  withdrawalTable: {
    title: "טבלת דעיכה שנתית - שלב פרישה",
    nominalAssumption: "(הערה: טבלה זו והחישובים בה מבוססים על הנחת מיסוי נומינלי(כיוון שההבדל בינו לבין ריאלי לא מאוד גדול) לצורך השוואת FIFO מול LIFO בלבד)",
    retYear: "שנת פרישה",
    totalYear: "שנה כוללת",
    principal: "קרן נומינלית (נשארת בתיק)",
    profit: "רווח נומינלי (נשאר בתיק)",
    totalValue: "שווי תיק נומינאלי (ברוטו)",
    netValue: "שווי אם מוכרים הכל (נטו נומינלי)",
    expandDetails: "הצג פירוט שכבות שנמכרו בשנה זו"
  }
};

export const en = {
  title: "Tax Optimization & Retirement Simulator",
  intro: {
    title: "What are FIFO & LIFO?",
    fifoDesc: "FIFO (First In, First Out) - We sell the oldest lots first. These usually have the largest accumulated gains, leading to higher tax payments upfront.",
    lifoDesc: "LIFO (Last In, First Out) - We sell the newest lots first. These have the least accumulated gains, leading to lower tax payments upfront, deferring the bulk of the tax burden to the future."
  },
  assumptionsTitle: "Simulation Notes",
  assumptions: [
    "Annual return is distributed evenly per month.",
    "Tax is paid only upon withdrawal ('Buy and Hold' simulation).",
    "Real tax calculation is based on Israeli law - tax is calculated only on the profit exceeding inflation (adjusted principal).",
    "The portfolio continues to accumulate returns during retirement for unwithdrawn funds.",
    "The data table results completely match the 'Lazy Investor' calculator (lazyinvestor.co.il/realtax).",
    "Year '0' represents the exact moment after the initial deposit, providing a clean baseline."
  ],
  inputs: {
    initialDeposit: "Initial Deposit",
    monthlyDeposit: "Monthly Deposit",
    yearsOfDeposits: "Years of Deposits (Accumulation)",
    annualReturn: "Average Annual Return (%)",
    annualInflation: "Average Annual Inflation (%)",
    taxRate: "Tax Rate (e.g. 25% in Israel as of 2026)",
    retirementSettings: "Retirement & Withdrawal Settings",
    monthlyWithdrawal: "Desired Monthly Withdrawal (Net)",
    withdrawalYears: "Years in Retirement to Simulate"
  },
  chart: {
    title: "Portfolio Accumulation and Depletion",
    subtitle: "Comparing FIFO vs LIFO under Nominal Tax Assumption",
    principal: "Principal (Deposits)",
    profit: "Profit",
    totalValue: "Nominal Portfolio Value",
    fifoSuffix: " (FIFO)",
    lifoSuffix: " (LIFO)",
    accumulationPhase: "Accumulation Phase",
    withdrawalPhase: "Withdrawal Phase"
  },
  table: {
    title: "Yearly Accumulation Table (If full portfolio liquidated at year end)",
    year: "Year",
    principal: "Principal",
    adjustedPrincipal: "Adjusted Principal",
    profit: "Nominal Profit",
    totalValue: "Total Value",
    nominalTax: "Nominal Tax",
    netNominal: "Net Portfolio (Nominal Tax)",
    realProfit: "Real Profit (Tax Basis)",
    realTax: "Real (Adjusted) Tax",
    netReal: "Net Portfolio (Real Tax)",
    taxSaved: "Tax Saved (Net Real - Net Nominal)",
  },
  withdrawalTable: {
    title: "Yearly Depletion Table - Retirement Phase",
    nominalAssumption: "(Note: This table and its calculations are based on a nominal tax assumption to compare FIFO vs LIFO)",
    retYear: "Retirement Year",
    totalYear: "Total Year",
    principal: "Principal (Remaining)",
    profit: "Profit (Remaining)",
    totalValue: "Total Value (Gross)",
    netValue: "Net Value (If fully liquidated with nominal tax)",
    expandDetails: "Show details of lots sold this year"
  }
};

export type Locale = typeof he;
