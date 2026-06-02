import React, { useState } from 'react';
import { Project } from '../types';
import { Coins, Download, FileSpreadsheet, TrendingUp, AlertCircle } from 'lucide-react';

interface BudgetEstimatorProps {
  projects: Project[];
  actualExpenses: Record<string, number>;
  onUpdateExpense: (projectId: string, amount: number) => void;
  triggerToast: (msg: string, type: 'info' | 'success' | 'warning' | 'critical') => void;
}

export default function BudgetEstimator({
  projects,
  actualExpenses,
  onUpdateExpense,
  triggerToast
}: BudgetEstimatorProps) {
  const [poleFilter, setPoleFilter] = useState<'ALL' | 'IT' | 'TECH'>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  // Extract financial objects based on PDF rows
  const budgetProjects = projects.filter(p => p.budgetMax > 0);

  // Totals calculating
  const totalMin = budgetProjects.reduce((sum, p) => sum + p.budgetMin, 0);
  const totalMax = budgetProjects.reduce((sum, p) => sum + p.budgetMax, 0);
  const totalActual = projects.reduce((sum, p) => sum + (actualExpenses[p.id] || 0), 0);

  const filteredBudgetProjects = budgetProjects.filter(p => {
    return poleFilter === 'ALL' || p.pole === poleFilter;
  });

  const handleEditStart = (pId: string, currentVal: number) => {
    setEditingId(pId);
    setEditValue(currentVal.toString());
  };

  const handleEditSave = (pId: string, maxVal: number, projName: string) => {
    const num = parseFloat(editValue) || 0;
    if (num < 0) return;

    onUpdateExpense(pId, num);
    setEditingId(null);

    // Budget overshooting threshold triggers simulated instant real-time alert!
    if (num > maxVal) {
      triggerToast(
        `Dépassement Budgétaire : Le coût réel pour "${projName}" (${num.toLocaleString()} FCFA) outrepasse l'estimation max corrigée de (${maxVal.toLocaleString()} FCFA).`,
        'critical'
      );
    } else {
      triggerToast(`Budget actualisé avec succès pour "${projName}".`, 'success');
    }
  };

  // CSV/Excel Exporter
  const exportToExcel = () => {
    let csvContent = 'Pôle\tProjet\tBudget Minimum (FCFA)\tBudget Maximum (FCFA)\tDépense Réelle (FCFA)\tStatut\tResponsible\tÉchéance\n';
    
    projects.forEach(p => {
      const exp = actualExpenses[p.id] || 0;
      csvContent += `${p.pole}\t${p.name}\t${p.budgetMin}\t${p.budgetMax}\t${exp}\t${p.status}\t${p.responsible}\t${p.period}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'MAMA_HOLDING_Budget_Plan_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    triggerToast('Le budget a été exporté vers Excel au format CSV.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Financial Health Overview widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Min Budget Card */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-5 shadow-sm relative overflow-hidden">
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider font-bold block mb-1">
            Budget Minimum Estimé
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black font-mono text-zinc-800 dark:text-zinc-50">
              {totalMin.toLocaleString()}
            </span>
            <span className="text-xs text-zinc-500 font-mono">FCFA</span>
          </div>
          <p className="text-[10px] text-zinc-500 mt-2">
            Estimation basse cumulée avec devis pré-négociés
          </p>
          <div className="absolute right-3 bottom-3 opacity-10">
            <Coins className="w-12 h-12 text-zinc-500" />
          </div>
        </div>

        {/* Max Budget Card */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-5 shadow-sm relative overflow-hidden">
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider font-bold block mb-1">
            Budget Maximum Estimé
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black font-mono text-zinc-800 dark:text-zinc-50">
              {totalMax.toLocaleString()}
            </span>
            <span className="text-xs text-zinc-500 font-mono">FCFA</span>
          </div>
          <p className="text-[10px] text-zinc-500 mt-2">
            Enveloppe maximale admissible approuvée par la DG
          </p>
          <div className="absolute right-3 bottom-3 opacity-10">
            <Coins className="w-12 h-12 text-zinc-500" />
          </div>
        </div>

        {/* Actual Expenditure Card */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-5 shadow-sm relative overflow-hidden">
          <span className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider font-bold block mb-1">
            Total Frais Réels Engagés
          </span>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-xl sm:text-2xl font-black font-mono ${totalActual > totalMax ? 'text-red-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {totalActual.toLocaleString()}
            </span>
            <span className="text-xs text-zinc-500 font-mono">FCFA</span>
          </div>
          <div className="flex items-center gap-1.5 mt-2">
            <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div
                style={{ width: `${Math.min((totalActual / totalMax) * 100, 100)}%` }}
                className={`h-full rounded-full ${totalActual > totalMax ? 'bg-red-500' : 'bg-emerald-500'}`}
              />
            </div>
            <span className="text-[9px] text-zinc-400 font-mono shrink-0">
              {totalMax ? Math.round((totalActual / totalMax) * 100) : 0}%
            </span>
          </div>
          <div className="absolute right-3 bottom-3 opacity-10">
            <TrendingUp className="w-12 h-12 text-zinc-500" />
          </div>
        </div>
      </div>

      {/* Main Budget Sheet */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-md sm:text-lg font-medium font-display text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
              Suivi Analytique des Budgets d'Investissement 2026
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Consultez les bornes budgétaires préconisées et réglez les dépenses récurrentes réelles pour la comptabilité
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Pole selective */}
            <div className="flex items-center gap-1 bg-zinc-50 dark:bg-zinc-800 p-1 rounded-lg text-xs border border-zinc-100 dark:border-zinc-700">
              <button
                onClick={() => setPoleFilter('ALL')}
                className={`px-2 py-1 rounded ${
                  poleFilter === 'ALL'
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 font-medium'
                    : 'text-zinc-500'
                }`}
              >
                Tous
              </button>
              <button
                onClick={() => setPoleFilter('IT')}
                className={`px-2 py-1 rounded ${
                  poleFilter === 'IT'
                    ? 'bg-sky-500 text-white font-medium'
                    : 'text-zinc-500'
                }`}
              >
                Pôle IT
              </button>
              <button
                onClick={() => setPoleFilter('TECH')}
                className={`px-2 py-1 rounded ${
                  poleFilter === 'TECH'
                    ? 'bg-emerald-600 text-white font-medium'
                    : 'text-zinc-500'
                }`}
              >
                Pôle TECH
              </button>
            </div>

            {/* Export action */}
            <button
              onClick={exportToExcel}
              className="flex items-center gap-1.5 text-xs bg-emerald-50 dark:bg-emerald-950/20 hover:bg-emerald-100 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 px-3 py-2 rounded-lg transition-colors font-medium"
            >
              <Download className="w-4 h-4" />
              <span>Exporter XLS</span>
            </button>
          </div>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-sans text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-2">Projet</th>
                <th className="py-3 px-2">Pôle</th>
                <th className="py-3 px-2 text-right">Est. Min (FCFA)</th>
                <th className="py-3 px-2 text-right">Est. Max (FCFA)</th>
                <th className="py-3 px-2 text-right">Frais Réel (FCFA)</th>
                <th className="py-3 px-2 text-center">Écart réel/max</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800/40">
              {filteredBudgetProjects.map(p => {
                const actual = actualExpenses[p.id] || 0;
                const isOverrun = actual > p.budgetMax;
                const percentReached = p.budgetMax ? Math.round((actual / p.budgetMax) * 100) : 0;

                return (
                  <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/20 transition-colors">
                    <td className="py-3 px-2">
                      <div className="font-medium text-zinc-800 dark:text-zinc-100">{p.name}</div>
                      <div className="text-[10px] text-zinc-400 uppercase mt-0.5 max-w-[280px] truncate" title={p.comment}>
                        {p.comment || 'Sans commentaire particulier'}
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase font-mono ${p.pole === 'IT' ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/20 dark:text-sky-300' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300'}`}>
                        {p.pole}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-zinc-650 dark:text-zinc-400">
                      {p.budgetMin.toLocaleString()}
                    </td>
                    <td className="py-3 px-2 text-right font-mono text-zinc-800 dark:text-zinc-200">
                      {p.budgetMax.toLocaleString()}
                    </td>
                    <td className="py-3 px-2 text-right font-mono">
                      {editingId === p.id ? (
                        <div className="flex items-center justify-end gap-1">
                          <input
                            type="number"
                            value={editValue}
                            onChange={e => setEditValue(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleEditSave(p.id, p.budgetMax, p.name);
                            }}
                            className="w-24 p-1 text-right text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded"
                            autoFocus
                          />
                          <button
                            onClick={() => handleEditSave(p.id, p.budgetMax, p.name)}
                            className="bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-[10px] px-1.5 py-0.5 rounded"
                          >
                            OK
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleEditStart(p.id, actual)}
                          className={`hover:underline outline-none text-right font-medium cursor-pointer ${
                            isOverrun
                              ? 'text-red-500 font-bold'
                              : actual > 0
                              ? 'text-zinc-800 dark:text-zinc-100'
                              : 'text-zinc-400 italic'
                          }`}
                          title="Cliquez pour éditer"
                        >
                          {actual > 0 ? `${actual.toLocaleString()}` : '0 (cliquez)'}
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center justify-center gap-1.5">
                        {isOverrun ? (
                          <span className="flex items-center gap-0.5 text-red-500 font-black font-sans text-[10px] bg-red-50 dark:bg-red-950/20 px-1.5 py-0.5 rounded">
                            <AlertCircle className="w-3 h-3" />
                            +{Math.round(((actual - p.budgetMax) / p.budgetMax) * 100)}%
                          </span>
                        ) : percentReached > 0 ? (
                          <span className="text-zinc-500 dark:text-zinc-400 font-mono text-[10px]">
                            {percentReached}% utilisé
                          </span>
                        ) : (
                          <span className="text-zinc-400 text-[10px]">-</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
