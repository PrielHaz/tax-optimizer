import React, { useState, useMemo } from 'react';
import { simulateAccumulation, simulateWithdrawal, SimulationParams } from './lib/calculator';
import { he, en } from './locales';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Settings, RefreshCcw, Info, Globe, ChevronDown, ChevronUp } from 'lucide-react';

const renderLegendLine = (color: string, dashArray?: string) => (
  <svg width="40" height="10" className="inline-block mx-2 shrink-0">
    <line x1="0" y1="5" x2="40" y2="5" stroke={color} strokeWidth="3" strokeDasharray={dashArray && dashArray !== '0' ? dashArray : 'none'} />
  </svg>
);

const CustomLegend = (props: any) => {
  const { payload, t } = props;
  if (!payload) return null;

  // Filter keys assuming standard layout: Accumulation (3), then Post-Retirement
  const accumTexts = payload.filter((item: any) => !item.value.includes('LIFO') && !item.value.includes('FIFO'));
  const retireTexts = payload.filter((item: any) => item.value.includes('LIFO') || item.value.includes('FIFO'));

  return (
    <div className="flex flex-col md:flex-row justify-between w-full text-sm mt-8 px-8 pt-4 border-t gap-8" dir="ltr">
      {/* Accumulation lines aligned to start (Left side of chart) */}
      <div className="space-y-2 flex-1 relative">
        <h4 className="font-bold text-gray-700 mb-3 border-b pb-1 text-left">{t.chart.accumulationPhase}</h4>
        <div className="flex flex-col space-y-2">
          {accumTexts.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center text-left">
              {renderLegendLine(entry.color, entry.payload.strokeDasharray)}
              <span style={{ color: entry.color }} className="font-medium whitespace-normal" dir={t.table.year === 'שנה' ? 'rtl' : 'ltr'}>{entry.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Separator for desktop */}
      <div className="hidden md:block w-px bg-gray-300"></div>

      {/* Post-Retirement lines (Right side of chart) */}
      <div className="space-y-2 flex-[2] flex flex-col items-start md:items-end">
        <h4 className="font-bold text-gray-700 mb-3 border-b pb-1 text-right w-full">{t.chart.withdrawalPhase}</h4>
        <div className="flex flex-col space-y-2 w-full">
          {retireTexts.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center md:justify-end text-right">
              <span style={{ color: entry.color }} className="font-medium whitespace-normal" dir={t.table.year === 'שנה' ? 'rtl' : 'ltr'}>{entry.value}</span>
              {renderLegendLine(entry.color, entry.payload.strokeDasharray)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
function App() {
  const [lang, setLang] = useState<'he' | 'en'>('he');
  const t = lang === 'he' ? he : en;
  const isRtl = lang === 'he';

  const [expandedYears, setExpandedYears] = useState<Record<number, boolean>>({});
  const toggleYear = (year: number) => setExpandedYears(prev => ({ ...prev, [year]: !prev[year] }));

  const [params, setParams] = useState<SimulationParams>({
    initialDeposit: 100000,
    monthlyDeposit: 1000,
    yearsOfDeposits: 30,
    annualReturn: 0.09,
    annualInflation: 0.03,
    taxRate: 0.25,
    monthlyWithdrawal: 12000,
    withdrawalYears: 30,
    withdrawalInflationAdjusted: false
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setParams(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : Number(value)
    }));
  };

  const { chartData, tableData, withdrawalTableData, fifoChartData, lifoChartData } = useMemo(() => {
    const { lots, yearlyData } = simulateAccumulation(params);
    const withdrawalDataRaw = simulateWithdrawal(params, lots);

    const fullChartData = [];
    const fifoChartDataRaw = [];
    const lifoChartDataRaw = [];

    // Map Accumulation
    for (const d of yearlyData) {
      fullChartData.push({
        year: d.year,
        phase: t.chart.accumulationPhase,
        [t.chart.totalValue]: d.totalValue,
        [t.chart.principal]: d.totalPrincipal,
        [t.chart.profit]: d.totalProfit,
      });
    }

    // Map Withdrawal
    for (const d of withdrawalDataRaw) {
      fullChartData.push({
        year: d.year,
        phase: t.chart.withdrawalPhase,
        // LIFO Lines
        [t.chart.totalValue + t.chart.lifoSuffix]: d.lifoState.totalValue,
        [t.chart.principal + t.chart.lifoSuffix]: d.lifoState.totalPrincipal,
        [t.chart.profit + t.chart.lifoSuffix]: d.lifoState.totalProfit,
        // FIFO Lines
        [t.chart.totalValue + t.chart.fifoSuffix]: d.fifoState.totalValue,
        [t.chart.principal + t.chart.fifoSuffix]: d.fifoState.totalPrincipal,
        [t.chart.profit + t.chart.fifoSuffix]: d.fifoState.totalProfit,
      });

      // Separate Charts for Withdrawal Phase
      fifoChartDataRaw.push({
        year: d.year,
        [t.chart.totalValue]: d.fifoState.totalValue,
        [t.chart.principal]: d.fifoState.totalPrincipal,
        [t.chart.profit]: d.fifoState.totalProfit,
      });

      lifoChartDataRaw.push({
        year: d.year,
        [t.chart.totalValue]: d.lifoState.totalValue,
        [t.chart.principal]: d.lifoState.totalPrincipal,
        [t.chart.profit]: d.lifoState.totalProfit,
      });
    }

    return { chartData: fullChartData, tableData: yearlyData, withdrawalTableData: withdrawalDataRaw, fifoChartData: fifoChartDataRaw, lifoChartData: lifoChartDataRaw };
  }, [params, t]);

  const curr = lang === 'he' ? '₪' : '$';

  const formatCurrency = (val: number | undefined) => {
    if (val === undefined) return '';
    return new Intl.NumberFormat(lang === 'he' ? 'he-IL' : 'en-US', {
      style: 'currency',
      currency: lang === 'he' ? 'ILS' : 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  React.useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang, isRtl]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <RefreshCcw className="text-blue-600" />
            {t.title}
          </h1>
          <button
            onClick={() => setLang(l => l === 'he' ? 'en' : 'he')}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium"
          >
            <Globe size={18} />
            {lang === 'he' ? 'English' : 'עברית'}
          </button>
        </div>

        {/* Assumptions */}
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex gap-3 text-blue-800 text-sm">
          <Info className="shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="font-bold mb-1">{t.assumptionsTitle}</h3>
            <ul className="list-disc list-inside space-y-1">
              {t.assumptions.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* FIFO/LIFO Explanation */}
        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl text-indigo-900 text-sm">
          <h3 className="font-bold mb-2 text-indigo-800">{t.intro.title}</h3>
          <ul className="space-y-2">
            <li><span className="font-bold">FIFO</span>: {t.intro.fifoDesc}</li>
            <li><span className="font-bold">LIFO</span>: {t.intro.lifoDesc}</li>
          </ul>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls Sidebar */}
          <div className="bg-white p-6 rounded-xl shadow-sm space-y-6 self-start">
            <div className="flex items-center gap-2 border-b pb-2">
              <Settings size={20} className="text-gray-500" />
              <h2 className="font-semibold text-lg">{t.inputs.yearsOfDeposits} & {t.inputs.annualReturn}</h2>
            </div>

            <div className="space-y-4">
              <label className="block text-sm">
                <span className="text-gray-700">{t.inputs.initialDeposit} ({curr})</span>
                <input type="number" name="initialDeposit" value={params.initialDeposit} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2 border" />
              </label>

              <label className="block text-sm">
                <span className="text-gray-700">{t.inputs.monthlyDeposit} ({curr})</span>
                <input type="number" name="monthlyDeposit" value={params.monthlyDeposit} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2 border" />
              </label>

              <label className="block text-sm">
                <span className="text-gray-700">{t.inputs.yearsOfDeposits}</span>
                <input type="number" name="yearsOfDeposits" value={params.yearsOfDeposits} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2 border" />
              </label>

              <div className="grid grid-cols-2 gap-4 mt-4">
                <label className="block text-sm">
                  <span className="text-gray-700">{t.inputs.annualReturn}</span>
                  <input type="number" step="0.01" name="annualReturn" value={params.annualReturn} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2 border" />
                </label>
                <label className="block text-sm">
                  <span className="text-gray-700">{t.inputs.annualInflation}</span>
                  <input type="number" step="0.01" name="annualInflation" value={params.annualInflation} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2 border" />
                </label>
              </div>
              <label className="block text-sm mt-4">
                <span className="text-gray-700">{t.inputs.taxRate}</span>
                <input type="number" step="0.01" name="taxRate" value={params.taxRate} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2 border" />
              </label>
            </div>

            <div className="flex items-center gap-2 border-b pb-2 pt-4">
              <RefreshCcw size={20} className="text-gray-500" />
              <h2 className="font-semibold text-lg">{t.inputs.retirementSettings}</h2>
            </div>

            <div className="space-y-4">
              <label className="block text-sm">
                <span className="text-gray-700">{t.inputs.monthlyWithdrawal} ({curr})</span>
                <input type="number" name="monthlyWithdrawal" value={params.monthlyWithdrawal} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2 border" />
              </label>

              <label className="block text-sm">
                <span className="text-gray-700">{t.inputs.withdrawalYears}</span>
                <input type="number" name="withdrawalYears" value={params.withdrawalYears} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 bg-gray-50 p-2 border" />
              </label>
            </div>
          </div>

          {/* Main Visualizations */}
          <div className="lg:col-span-2 space-y-6">

            {/* Chart Area */}
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <h2 className="text-xl font-bold mb-2 text-center">{t.chart.title}</h2>
              <p className="text-sm font-semibold text-red-600 mb-6 text-center">
                {t.chart.subtitle}
              </p>
              <div className="h-[500px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.5} />
                    <XAxis dataKey="year" tick={{ fill: '#6b7280' }} />
                    <YAxis tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M${curr}`} width={80} tick={{ fill: '#6b7280' }} />
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      labelFormatter={(label) => `${t.table.year} ${label}`}
                      contentStyle={{ direction: isRtl ? 'rtl' : 'ltr', fontFamily: 'inherit' }}
                    />
                    <Legend content={<CustomLegend t={t} />} />

                    <ReferenceLine x={params.yearsOfDeposits} stroke="red" strokeDasharray="3 3" />

                    {/* Area labels to mark phases clearly */}
                    <ReferenceLine x={Math.max(0, params.yearsOfDeposits / 2)} stroke="none" label={{ position: 'top', value: t.chart.accumulationPhase, fill: '#374151', fontSize: 16, fontWeight: 'bold' }} />
                    <ReferenceLine x={params.yearsOfDeposits + (params.withdrawalYears / 2)} stroke="none" label={{ position: 'top', value: t.chart.withdrawalPhase, fill: '#374151', fontSize: 16, fontWeight: 'bold' }} />

                    {/* Accumulation Phase Lines */}
                    <Line type="monotone" dataKey={t.chart.totalValue} stroke="#10b981" strokeWidth={4} dot={false} strokeDasharray="3 3"/>
                    <Line type="monotone" dataKey={t.chart.profit} stroke="#8b5cf6" strokeWidth={3} dot={false} strokeDasharray="3 3"/>
                    <Line type="monotone" dataKey={t.chart.principal} stroke="#f59e0b" strokeWidth={3} dot={false} strokeDasharray="3 3"/>

                    {/* Withdrawal Phase Lines - LIFO */}
                    <Line type="monotone" dataKey={t.chart.totalValue + t.chart.lifoSuffix} stroke="#10b981" strokeWidth={3} strokeDasharray="10 5" dot={false} />
                    <Line type="monotone" dataKey={t.chart.profit + t.chart.lifoSuffix} stroke="#8b5cf6" strokeWidth={2} strokeDasharray="10 5" dot={false} />
                    <Line type="monotone" dataKey={t.chart.principal + t.chart.lifoSuffix} stroke="#f59e0b" strokeWidth={2} strokeDasharray="10 5" dot={false} />

                    {/* Withdrawal Phase Lines - FIFO */}
                    <Line type="monotone" dataKey={t.chart.totalValue + t.chart.fifoSuffix} stroke="#10b981" strokeWidth={3} dot={false} />
                    <Line type="monotone" dataKey={t.chart.profit + t.chart.fifoSuffix} stroke="#8b5cf6" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey={t.chart.principal + t.chart.fifoSuffix} stroke="#f59e0b" strokeWidth={2} dot={false} />

                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Split Phase 2 Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div className="bg-white p-4 rounded-xl shadow-sm border">
                <h3 className="text-lg font-bold mb-4 text-center">FIFO - {t.chart.withdrawalPhase}</h3>
                <div className="h-[300px] w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={fifoChartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.5} />
                      <XAxis dataKey="year" tick={{ fill: '#6b7280' }} />
                      <YAxis tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M${curr}`} width={60} tick={{ fill: '#6b7280' }} />
                      <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      <Legend
                        content={(props: any) => {
                          const { payload } = props;
                          if (!payload) return null;
                          return (
                            <div className="flex flex-col gap-2 w-full mt-4 items-start pl-4" dir={isRtl ? 'rtl' : 'ltr'}>
                              {payload.map((entry: any, index: number) => (
                                <div key={`item-${index}`} className="flex items-center">
                                  {renderLegendLine(entry.color, entry.payload.strokeDasharray)}
                                  <span style={{ color: entry.color }} className="font-medium">{entry.value}</span>
                                </div>
                              ))}
                            </div>
                          );
                        }}
                      />
                        <Line type="monotone" dataKey={t.chart.totalValue} stroke="#10b981" strokeWidth={3} strokeDasharray="3 3" dot={false} />
                        <Line type="monotone" dataKey={t.chart.profit} stroke="#8b5cf6" strokeWidth={2} strokeDasharray="3 3" dot={false} />
                        <Line type="monotone" dataKey={t.chart.principal} stroke="#f59e0b" strokeWidth={2} strokeDasharray="3 3" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-sm border">
                <h3 className="text-lg font-bold mb-4 text-center">LIFO - {t.chart.withdrawalPhase}</h3>
                <div className="h-[300px] w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lifoChartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.5} />
                      <XAxis dataKey="year" tick={{ fill: '#6b7280' }} />
                      <YAxis tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M${curr}`} width={60} tick={{ fill: '#6b7280' }} />
                      <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      <Legend
                        content={(props: any) => {
                          const { payload } = props;
                          if (!payload) return null;
                          return (
                            <div className="flex flex-col gap-2 w-full mt-4 items-start pl-4" dir={isRtl ? 'rtl' : 'ltr'}>
                              {payload.map((entry: any, index: number) => (
                                <div key={`item-${index}`} className="flex items-center">
                                  {renderLegendLine(entry.color, entry.payload.strokeDasharray)}
                                  <span style={{ color: entry.color }} className="font-medium">{entry.value}</span>
                                </div>
                              ))}
                            </div>
                          );
                        }}
                      />
                      <Line type="monotone" dataKey={t.chart.totalValue} stroke="#10b981" strokeWidth={3} strokeDasharray="10 5" dot={false} />
                      <Line type="monotone" dataKey={t.chart.profit} stroke="#8b5cf6" strokeWidth={2} strokeDasharray="10 5" dot={false} />
                      <Line type="monotone" dataKey={t.chart.principal} stroke="#f59e0b" strokeWidth={2} strokeDasharray="10 5" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Yearly Table */}
            <div className="bg-white p-6 rounded-xl shadow-sm overflow-x-auto">
              <h2 className="text-xl font-bold mb-4">{t.table.title}</h2>
              <table className="w-full text-sm text-left rtl:text-right">
                <thead className="bg-gray-50 text-gray-700 uppercase">
                  <tr>
                    <th className="px-4 py-3">{t.table.year}</th>
                    <th className="px-4 py-3">{t.table.principal}</th>
                    <th className="px-4 py-3">{t.table.adjustedPrincipal}</th>
                    <th className="px-4 py-3">{t.table.profit}</th>
                    <th className="px-4 py-3 text-purple-700">{t.table.realProfit}</th>
                    <th className="px-4 py-3">{t.table.totalValue}</th>
                    <th className="px-4 py-3">{t.table.nominalTax}</th>
                    <th className="px-4 py-3">{t.table.netNominal}</th>
                    <th className="px-4 py-3 text-green-700">{t.table.realTax}</th>
                    <th className="px-4 py-3 font-bold text-gray-800">{t.table.netReal}</th>
                    <th className="px-4 py-3 text-blue-700">{t.table.taxSaved}</th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((row) => {
                    const saved = row.nominalTaxIfSoldAll - row.realTaxIfSoldAll;
                    return (
                      <tr key={row.year} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-2 font-medium">{row.year}</td>
                        <td className="px-4 py-2 text-gray-600">{formatCurrency(row.totalPrincipal)}</td>
                        <td className="px-4 py-2 text-gray-600">{formatCurrency(row.totalAdjustedPrincipal)}</td>
                        <td className="px-4 py-2 text-blue-600">{formatCurrency(row.totalProfit)}</td>
                        <td className="px-4 py-2 font-semibold text-purple-700 bg-purple-50/30">{formatCurrency(row.realProfit)}</td>
                        <td className="px-4 py-2 font-semibold">{formatCurrency(row.totalValue)}</td>
                        <td className="px-4 py-2">{formatCurrency(row.nominalTaxIfSoldAll)}</td>
                        <td className="px-4 py-2 font-medium bg-gray-50/50">{formatCurrency(row.totalValue - row.nominalTaxIfSoldAll)}</td>
                        <td className="px-4 py-2 font-semibold text-green-700 bg-green-50/30">{formatCurrency(row.realTaxIfSoldAll)}</td>
                        <td className="px-4 py-2 font-bold text-gray-800 bg-green-50">{formatCurrency(row.totalValue - row.realTaxIfSoldAll)}</td>
                        <td className="px-4 py-2 font-semibold text-blue-700 bg-blue-50/30">
                          {formatCurrency(saved)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Withdrawal Table */}
            <div className="bg-white p-6 rounded-xl shadow-sm overflow-x-auto">
              <h2 className="text-xl font-bold mb-1">{t.withdrawalTable.title}</h2>
              <p className="text-sm font-semibold text-gray-600 mb-4">{t.withdrawalTable.nominalAssumption}</p>
              <table className="w-full text-sm text-center border-collapse">
                <thead className="bg-gray-50 text-gray-700">
                  <tr>
                    <th rowSpan={2} className="px-2 py-2 border w-8"></th>
                    <th rowSpan={2} className="px-2 py-2 border">{t.withdrawalTable.retYear}</th>
                    <th rowSpan={2} className="px-2 py-2 border">{t.withdrawalTable.totalYear}</th>
                    <th colSpan={4} className="px-2 py-2 border-b border-l border-r font-bold bg-green-50">LIFO</th>
                    <th colSpan={4} className="px-2 py-2 border-b border-l border-r font-bold bg-blue-50">FIFO</th>
                  </tr>
                  <tr>
                    <th className="px-2 py-1 border text-xs bg-green-50/50">{t.withdrawalTable.principal}</th>
                    <th className="px-2 py-1 border text-xs bg-green-50/50">{t.withdrawalTable.profit}</th>
                    <th className="px-2 py-1 border text-xs bg-green-50/50">{t.withdrawalTable.totalValue}</th>
                    <th className="px-2 py-1 border text-xs bg-green-100">{t.withdrawalTable.netValue}</th>

                    <th className="px-2 py-1 border text-xs bg-blue-50/50">{t.withdrawalTable.principal}</th>
                    <th className="px-2 py-1 border text-xs bg-blue-50/50">{t.withdrawalTable.profit}</th>
                    <th className="px-2 py-1 border text-xs bg-blue-50/50">{t.withdrawalTable.totalValue}</th>
                    <th className="px-2 py-1 border text-xs bg-blue-100">{t.withdrawalTable.netValue}</th>
                  </tr>
                </thead>
                <tbody>
                  {withdrawalTableData.map((row, idx) => {
                    const retYear = idx;
                    const fifoNetNominal = row.fifoState.totalValue - row.fifoState.nominalTaxIfSoldAll;
                    const lifoNetNominal = row.lifoState.totalValue - row.lifoState.nominalTaxIfSoldAll;
                    const isExpanded = expandedYears[row.year];
                    return (
                      <React.Fragment key={row.year}>
                        <tr className="border-b hover:bg-gray-50 transition-colors">
                          <td className="px-2 py-2 border text-center cursor-pointer" onClick={() => toggleYear(row.year)}>
                            {retYear > 0 ? (
                              <button className="p-1 rounded-full hover:bg-gray-200" title={t.withdrawalTable.expandDetails}>
                                {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                              </button>
                            ) : null}
                          </td>
                          <td className="px-2 py-2 border font-medium">{retYear}</td>
                          <td className="px-2 py-2 border font-medium text-gray-500">{row.year}</td>

                          {/* LIFO Cells */}
                          <td className="px-2 py-2 border border-l-2">{formatCurrency(row.lifoState.totalPrincipal)}</td>
                          <td className="px-2 py-2 border text-blue-600">{formatCurrency(row.lifoState.totalProfit)}</td>
                          <td className="px-2 py-2 border">{formatCurrency(row.lifoState.totalValue)}</td>
                          <td className="px-2 py-2 border font-bold text-teal-700 bg-green-50/30">{formatCurrency(lifoNetNominal)}</td>

                          {/* FIFO Cells */}
                          <td className="px-2 py-2 border border-l-2">{formatCurrency(row.fifoState.totalPrincipal)}</td>
                          <td className="px-2 py-2 border text-blue-600">{formatCurrency(row.fifoState.totalProfit)}</td>
                          <td className="px-2 py-2 border">{formatCurrency(row.fifoState.totalValue)}</td>
                          <td className="px-2 py-2 border font-bold text-indigo-700 bg-blue-50/30">{formatCurrency(fifoNetNominal)}</td>
                        </tr>
                        {isExpanded && retYear > 0 && (
                          <tr className="bg-gray-50 text-right" dir={isRtl ? 'rtl' : 'ltr'}>
                            <td colSpan={11} className="p-0 border">
                              <div className="flex flex-col md:flex-row p-6 gap-6 justify-between w-full shadow-inner bg-gray-100">
                                <div className="flex-1 bg-white p-5 rounded-lg shadow-sm border border-green-200">
                                  <h4 className="font-bold text-green-800 mb-3 border-b-2 border-green-100 pb-2 text-lg">פירוט עסקאות מצטברות לשנה זו (LIFO):</h4>
                                  {row.lifoYearlySales?.length > 0 ? (
                                    <>
                                    <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                                      {row.lifoYearlySales.map((sale: any, sIdx: number) => {
                                        const isInitial = sale.depositMonthIndex === 0;
                                        const depYear = isInitial ? 0 : Math.floor((sale.depositMonthIndex - 1) / 12) + 1;
                                        const depMonth = isInitial ? 0 : ((sale.depositMonthIndex - 1) % 12) + 1;
                                        const depositText = isInitial ? "שנת 0 (הפקדה ראשונית)" : `שנת צבירה ${depYear}, חודש ${depMonth}`;
                                        return (
                                        <div key={sIdx} className="text-gray-800 text-sm bg-gray-50/80 p-4 rounded-xl border border-gray-200">
                                          <div className="font-semibold mb-1">
                                            נמכרו <span className="text-black">{(sale.fractionSold * 100).toFixed(1)}%</span> משכבה שנקנתה ב-<span className="text-black underline decoration-green-300">{depositText}</span>.
                                          </div>
                                          <div className="text-xs text-gray-500 mb-2">
                                            (השכבה וותיקה בתיק כבר {Math.floor(sale.totalMonthsAged/12)} שנים ו-{sale.totalMonthsAged%12} חודשים)
                                            <br/>
                                            שווי השכבה לפני מכירות השנה: <b>{formatCurrency(sale.initialNominalValueOfYear)}</b> (מתוכם קרן: {formatCurrency(sale.initialPrincipalOfYear)})
                                          </div>
                                          <div className="grid grid-cols-2 gap-2 mt-2">
                                            <div>קרן נמכרת: <span className="text-red-700 font-semibold">{formatCurrency(sale.principalSold)}</span></div>
                                            <div>רווח נומינלי: <span className="text-blue-700 font-semibold">{formatCurrency(sale.nominalProfitSold)}</span></div>
                                          </div>
                                          <div className="mt-3 pt-3 border-t border-gray-300 flex flex-wrap justify-between gap-2">
                                            <span className="bg-green-100 px-2 py-1 rounded text-green-900 font-bold" title="סך הכל נמשך נטו משכבה זו במהלך השנה">משיכה נטו מהשכבה לשנה זו: {formatCurrency(sale.netYield)}</span>
                                            <span className="bg-purple-100 px-2 py-1 rounded text-purple-900 font-bold">מס ריאלי(נומינלי): {formatCurrency(sale.nominalTaxPaid)}</span>
                                          </div>
                                        </div>
                                      )})}
                                    </div>
                                    <div className="mt-4 pt-4 border-t-2 border-green-200">
                                      {(() => {
                                        const sumNet = row.lifoYearlySales.reduce((acc: number, s: any) => acc + s.netYield, 0);
                                        const monthlyAvg = sumNet / 12;
                                        // Due to inflation adjustment the required target might be higher than params.monthlyWithdrawal,
                                        // but we show what they asked for comparison.
                                        const isEnough = monthlyAvg >= (params.monthlyWithdrawal - 0.01);
                                        return (
                                          <div className="text-sm bg-green-50 p-3 rounded-lg border border-green-100">
                                            <div className="font-bold text-gray-800">משיכה נטו סך הכל מכל השכבות: {formatCurrency(sumNet)}</div>
                                            <div className="text-gray-600 mt-1">נחלק ב-12 ונקבל ממוצע של: {formatCurrency(monthlyAvg)} בחודש</div>
                                            <div className={`mt-2 font-bold ${isEnough ? 'text-green-700' : 'text-red-600'}`}>
                                              {isEnough ? '✓ עומד' : '✗ לא עומד'} ביעד שהפורש דרש בחודש ({formatCurrency(params.monthlyWithdrawal)})
                                            </div>
                                          </div>
                                        );
                                      })()}
                                    </div>
                                    </>
                                  ) : <span className="text-gray-500 italic">לא נמכר כלום בשנה זו.</span>}
                                </div>
                                <div className="flex-1 bg-white p-5 rounded-lg shadow-sm border border-blue-200">
                                  <h4 className="font-bold text-blue-800 mb-3 border-b-2 border-blue-100 pb-2 text-lg">פירוט עסקאות מצטברות לשנה זו (FIFO):</h4>
                                  {row.fifoYearlySales?.length > 0 ? (
                                    <>
                                    <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                                      {row.fifoYearlySales.map((sale: any, sIdx: number) => {
                                        const isInitial = sale.depositMonthIndex === 0;
                                        const depYear = isInitial ? 0 : Math.floor((sale.depositMonthIndex - 1) / 12) + 1;
                                        const depMonth = isInitial ? 0 : ((sale.depositMonthIndex - 1) % 12) + 1;
                                        const depositText = isInitial ? "שנת 0 (הפקדה ראשונית)" : `שנת צבירה ${depYear}, חודש ${depMonth}`;
                                        return (
                                        <div key={sIdx} className="text-gray-800 text-sm bg-gray-50/80 p-4 rounded-xl border border-gray-200">
                                          <div className="font-semibold mb-1">
                                            נמכרו <span className="text-black">{(sale.fractionSold * 100).toFixed(1)}%</span> משכבה שנקנתה ב-<span className="text-black underline decoration-blue-300">{depositText}</span>.
                                          </div>
                                          <div className="text-xs text-gray-500 mb-2">
                                            (השכבה וותיקה בתיק כבר {Math.floor(sale.totalMonthsAged/12)} שנים ו-{sale.totalMonthsAged%12} חודשים)
                                            <br/>
                                            שווי השכבה לפני מכירות השנה: <b>{formatCurrency(sale.initialNominalValueOfYear)}</b> (מתוכם קרן: {formatCurrency(sale.initialPrincipalOfYear)})
                                          </div>
                                          <div className="grid grid-cols-2 gap-2 mt-2">
                                            <div>קרן נמכרת: <span className="text-red-700 font-semibold">{formatCurrency(sale.principalSold)}</span></div>
                                            <div>רווח נומינלי: <span className="text-blue-700 font-semibold">{formatCurrency(sale.nominalProfitSold)}</span></div>
                                          </div>
                                          <div className="mt-3 pt-3 border-t border-gray-300 flex flex-wrap justify-between gap-2">
                                            <span className="bg-green-100 px-2 py-1 rounded text-green-900 font-bold" title="סך הכל נמשך נטו משכבה זו במהלך השנה">משיכה נטו מהשכבה לשנה זו: {formatCurrency(sale.netYield)}</span>
                                            <span className="bg-purple-100 px-2 py-1 rounded text-purple-900 font-bold">מס ריאלי(נומינלי): {formatCurrency(sale.nominalTaxPaid)}</span>
                                          </div>
                                        </div>
                                      )})}
                                    </div>
                                    <div className="mt-4 pt-4 border-t-2 border-blue-200">
                                      {(() => {
                                        const sumNet = row.fifoYearlySales.reduce((acc: number, s: any) => acc + s.netYield, 0);
                                        const monthlyAvg = sumNet / 12;
                                        // Due to inflation adjustment the required target might be higher than params.monthlyWithdrawal,
                                        // but we show what they asked for comparison.
                                        const isEnough = monthlyAvg >= (params.monthlyWithdrawal - 0.01);
                                        return (
                                          <div className="text-sm bg-blue-50 p-3 rounded-lg border border-blue-100">
                                            <div className="font-bold text-gray-800">משיכה נטו סך הכל מכל השכבות: {formatCurrency(sumNet)}</div>
                                            <div className="text-gray-600 mt-1">נחלק ב-12 ונקבל ממוצע של: {formatCurrency(monthlyAvg)} בחודש</div>
                                            <div className={`mt-2 font-bold ${isEnough ? 'text-green-700' : 'text-red-600'}`}>
                                              {isEnough ? '✓ עומד' : '✗ לא עומד'} ביעד שהפורש דרש בחודש ({formatCurrency(params.monthlyWithdrawal)})
                                            </div>
                                          </div>
                                        );
                                      })()}
                                    </div>
                                    </>
                                  ) : <span className="text-gray-500 italic">לא נמכר כלום בשנה זו.</span>}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
