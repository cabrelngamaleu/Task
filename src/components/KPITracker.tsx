import React, { useState } from 'react';
import { KPI, Pole, UserRole } from '../types';
import { AreaChart, Search, Edit2, CheckCircle2, AlertTriangle, AlertOctagon, HelpCircle, RefreshCw } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';

interface KPITrackerProps {
  kpis: KPI[];
  onUpdateKPI: (kpiId: string, value: number, status: 'green' | 'orange' | 'red') => void;
  triggerToast: (msg: string, type: 'info' | 'success' | 'warning' | 'critical') => void;
  onRefreshKPI?: (kpiId: string) => void;
  refreshingKpiId?: string | null;
  currentUser?: UserRole | null;
}

export default function KPITracker({ kpis, onUpdateKPI, triggerToast, onRefreshKPI, refreshingKpiId, currentUser }: KPITrackerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [poleFilter, setPoleFilter] = useState<'ALL' | 'IT' | 'TECH' | 'PILOTAGE'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'green' | 'orange' | 'red'>('ALL');
  
  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  
  // Historical chart selected KPI ID state
  const [selectedKpiId, setSelectedKpiId] = useState<string>('kpi-it-1');

  // Retrospective 6-months history generator
  const getKPIHistory = (k: KPI) => {
    const months = ['Janv', 'Févr', 'Mars', 'Avril', 'Mai', 'Juin'];
    let values = [k.currentValue, k.currentValue, k.currentValue, k.currentValue, k.currentValue, k.currentValue];
    
    switch (k.id) {
      case 'kpi-it-1': // availability
        values = [97.2, 98.1, 98.5, 97.9, 99.1, k.currentValue];
        break;
      case 'kpi-it-2': // MTTR
        values = [5.5, 4.8, 4.2, 4.0, 3.8, k.currentValue];
        break;
      case 'kpi-it-5': // TimeStamp Adoption
        values = [45.0, 55.2, 61.8, 68.0, 70.4, k.currentValue];
        break;
      case 'kpi-it-6': // Site progress
        values = [10.0, 20.0, 30.0, 35.0, 40.0, k.currentValue];
        break;
      case 'kpi-it-10': // Operational cameras
        values = [85.0, 88.4, 90.1, 91.5, 93.0, k.currentValue];
        break;
      case 'kpi-tech-1': // 35 KVA
        values = [5.0, 8.0, 12.0, 15.0, 18.0, k.currentValue];
        break;
      case 'kpi-tech-4': // Outages
        values = [6.5, 5.8, 5.2, 4.8, 4.5, k.currentValue];
        break;
      case 'kpi-pil-1': // Plan d'action global
        values = [5.0, 10.5, 15.0, 20.0, 25.0, k.currentValue];
        break;
      default:
        // Dynamic retrospective progression towards current value
        const step = (k.currentValue * 0.12) / 5;
        values = [
          Math.max(0, parseFloat((k.currentValue - 5 * step).toFixed(1))),
          Math.max(0, parseFloat((k.currentValue - 4 * step + Math.sin(1) * (step * 0.4)).toFixed(1))),
          Math.max(0, parseFloat((k.currentValue - 3 * step + Math.sin(2) * (step * 0.4)).toFixed(1))),
          Math.max(0, parseFloat((k.currentValue - 2 * step + Math.sin(3) * (step * 0.4)).toFixed(1))),
          Math.max(0, parseFloat((k.currentValue - 1 * step + Math.sin(4) * (step * 0.4)).toFixed(1))),
          k.currentValue
        ];
        break;
    }
    
    return months.map((month, i) => ({
      name: month,
      valeur: values[i]
    }));
  };

  // Process automatic status assessment based on KPI scales from Page 6
  const getAutoStatus = (kpiId: string, val: number): 'green' | 'orange' | 'red' => {
    switch (kpiId) {
      case 'kpi-it-1': // Availability: >= 99% Green, 90-98.9% Orange, <90% Red
        return val >= 99 ? 'green' : val >= 90 ? 'orange' : 'red';
      case 'kpi-it-2': // MTTR: <= 4h Green, 5-10h Orange, >10h Red
        return val <= 4 ? 'green' : val <= 10 ? 'orange' : 'red';
      case 'kpi-it-3': // Tickets clos vs ouverts: >= 90% Green, 75-89.9% Orange, <75% Red
        return val >= 90 ? 'green' : val >= 75 ? 'orange' : 'red';
      case 'kpi-it-4': // Backups: 100% Green, else Orange
        return val >= 100 ? 'green' : 'orange';
      case 'kpi-it-5': // TimeStamp Adoption: >= 90% Green, 70-89.9% Orange, <70% Red
        return val >= 90 ? 'green' : val >= 70 ? 'orange' : 'red';
      case 'kpi-it-6': // Site progress: 100% Green, 40-99% Orange, <40% Red
        return val >= 100 ? 'green' : val >= 40 ? 'orange' : 'red';
      case 'kpi-it-7': // SEO keywards: >= 5 Green, 3-4 Orange, <3 Red
        return val >= 5 ? 'green' : val >= 3 ? 'orange' : 'red';
      case 'kpi-it-8': // Sage sync: >= 99% Green, 95-98.9% Orange, <95% Red
        return val >= 99 ? 'green' : val >= 95 ? 'orange' : 'red';
      case 'kpi-it-10': // Caméras opérationnelles: >= 98% Green, 90-97.9% Orange, <90% Red
        return val >= 98 ? 'green' : val >= 90 ? 'orange' : 'red';
      
      // TECH group
      case 'kpi-tech-1': // Group 35 KVA availability: >= 99% Green, 95-98.9% Orange, <95% Red
        return val >= 99 ? 'green' : val >= 95 ? 'orange' : 'red';
      case 'kpi-tech-2': // First try startups: >= 98% Green, 90-97.9% Orange, <90% Red
        return val >= 98 ? 'green' : val >= 90 ? 'orange' : 'red';
      case 'kpi-tech-4': // Uncovered outage hours: <= 2h Green, <=5h Orange, >5h Red
        return val <= 2 ? 'green' : val <= 5 ? 'orange' : 'red';
      case 'kpi-tech-8': // Climatiseurs: >= 95% Green, 85-94.9% Orange, <85% Red
        return val >= 95 ? 'green' : val >= 85 ? 'orange' : 'red';
      case 'kpi-tech-10': // Solar camera authonomy: >= 72h Green, 48-71.9h Orange, <48h Red
        return val >= 72 ? 'green' : val >= 48 ? 'orange' : 'red';

      default:
        // default thresholds: >=90% is green, >=60% is orange, else red
        return val >= 90 ? 'green' : val >= 60 ? 'orange' : 'red';
    }
  };

  const handleEditClick = (k: KPI) => {
    const hasEditPermission = currentUser?.permissions?.canEditBudgetKPIs ?? (
      currentUser?.username === 'cabrel' || 
      currentUser?.username === 'gilles' || 
      currentUser?.role === 'Chef de Service Informatique' || 
      currentUser?.role === 'Administrateur Directeur Général'
    );

    if (!hasEditPermission) {
      triggerToast("Accès Refusé : Habilitations d’Écriture KPI insuffisantes. Rapprochez-vous d'un administrateur.", "critical");
      return;
    }

    setEditingId(k.id);
    setEditValue(k.currentValue.toString());
  };

  const handleEditConfirm = (kId: string, indicatorName: string) => {
    const num = parseFloat(editValue) || 0;
    const nextStatus = getAutoStatus(kId, num);
    
    onUpdateKPI(kId, num, nextStatus);
    setEditingId(null);

    if (nextStatus === 'red') {
      triggerToast(`Alerte Critique : L'indicateur "${indicatorName}" est passé en zone de danger (Seuil d'Alerte Rouge) avec une mesure de ${num}.`, 'critical');
    } else if (nextStatus === 'orange') {
      triggerToast(`Vigilance : L'indicateur "${indicatorName}" est retombé en zone orange d'avertissement.`, 'warning');
    } else {
      triggerToast(`Félicitations : L'indicateur "${indicatorName}" a rejoint la zone de conformité verte !`, 'success');
    }
  };

  const filteredKpis = kpis.filter(k => {
    const textMatch = k.indicator.toLowerCase().includes(searchQuery.toLowerCase()) ||
                     k.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                     k.responsible.toLowerCase().includes(searchQuery.toLowerCase());
    
    const poleMatch = poleFilter === 'ALL' || k.pole === poleFilter;
    const statusMatch = statusFilter === 'ALL' || k.status === statusFilter;

    return textMatch && poleMatch && statusMatch;
  });

  const selectedKpi = kpis.find(k => k.id === selectedKpiId) || kpis[0];

  const getStatusBadge = (status: 'green' | 'orange' | 'red') => {
    switch (status) {
      case 'green':
        return (
          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-900/30">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            CONFORME
          </span>
        );
      case 'orange':
        return (
          <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-100 dark:border-amber-900/30 font-display">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            VIGILANCE
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-100 dark:border-red-900/30 animate-pulse">
            <AlertOctagon className="w-3.5 h-3.5 shrink-0" />
            ALERTE
          </span>
        );
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 shadow-sm">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-medium font-display text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <AreaChart className="w-5 h-5 text-sky-600" />
            Indicateurs Clés de Performance (KPIs)
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Relevés opérationnels, formules de calculs de rendement et alertes de seuils critiques MAMA HOLDING 2026
          </p>
        </div>

        {/* Filters and Search box */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Text Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher un KPI..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 w-44 sm:w-52 text-xs border border-zinc-200 dark:border-zinc-700 p-2 text-zinc-805 dark:text-zinc-100 bg-transparent rounded-lg outline-none focus:border-zinc-400 font-sans"
            />
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          </div>

          {/* Department Filter */}
          <div className="flex items-center bg-zinc-50 dark:bg-zinc-800 p-1 rounded-lg text-xs border border-zinc-100 dark:border-zinc-700">
            <button
              onClick={() => setPoleFilter('ALL')}
              className={`px-2 py-1 rounded-md transition-colors ${
                poleFilter === 'ALL'
                  ? 'bg-white dark:bg-zinc-750 font-bold text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-500'
              }`}
            >
              Tous
            </button>
            <button
              onClick={() => setPoleFilter('IT')}
              className={`px-2 py-1 rounded-md transition-colors ${
                poleFilter === 'IT' ? 'bg-sky-500 text-white font-bold shadow-sm' : 'text-zinc-500'
              }`}
            >
              IT
            </button>
            <button
              onClick={() => setPoleFilter('TECH')}
              className={`px-2 py-1 rounded-md transition-colors ${
                poleFilter === 'TECH' ? 'bg-emerald-600 text-white font-bold shadow-sm' : 'text-zinc-500'
              }`}
            >
              TECH
            </button>
            <button
              onClick={() => setPoleFilter('PILOTAGE')}
              className={`px-2 py-1 rounded-md transition-colors ${
                poleFilter === 'PILOTAGE' ? 'bg-purple-600 text-white font-bold shadow-sm' : 'text-zinc-500'
              }`}
            >
              PILOTAGE
            </button>
          </div>

          {/* Alert Filter status */}
          <div className="flex items-center bg-zinc-50 dark:bg-zinc-800 p-1 rounded-lg text-xs border border-zinc-100 dark:border-zinc-700">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-2 py-1 rounded-md ${
                statusFilter === 'ALL' ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 font-bold' : 'text-zinc-500'
              }`}
            >
              Tous statuts
            </button>
            <button
              onClick={() => setStatusFilter('green')}
              className={`px-2 py-1 rounded-md text-emerald-600 ${
                statusFilter === 'green' ? 'bg-emerald-50 dark:bg-emerald-950/20 font-bold' : ''
              }`}
            >
              OK
            </button>
            <button
              onClick={() => setStatusFilter('orange')}
              className={`px-2 py-1 rounded-md text-amber-600 ${
                statusFilter === 'orange' ? 'bg-amber-50 dark:bg-amber-950/20 font-bold' : ''
              }`}
            >
              Vigilance
            </button>
            <button
              onClick={() => setStatusFilter('red')}
              className={`px-2 py-1 rounded-md text-red-600 ${
                statusFilter === 'red' ? 'bg-red-50 dark:bg-red-950/20 font-bold' : ''
              }`}
            >
              Alerte
            </button>
          </div>
        </div>
      </div>

      {/* Visual Trend Chart over 6 months */}
      {selectedKpi && (
        <div className="mb-8 p-5 bg-zinc-50/50 dark:bg-zinc-950/20 border border-zinc-100/50 dark:border-zinc-800/40 rounded-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
            <div>
              <span className="text-[10px] uppercase font-bold text-zinc-400 dark:text-zinc-500 tracking-wider font-mono">
                Visualisation des Tendances (6 derniers mois)
              </span>
              <h4 className="text-sm font-semibold text-zinc-805 dark:text-zinc-50 mt-0.5">
                {selectedKpi.indicator}
              </h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 italic">
                {selectedKpi.definition} — Responsable : <strong className="text-zinc-700 dark:text-zinc-300 font-medium">{selectedKpi.responsible}</strong>
              </p>
            </div>

            {/* Quick KPI Selector Dropdown */}
            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="kpi-select" className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Axe :
              </label>
              <select
                id="kpi-select"
                value={selectedKpi.id}
                onChange={e => setSelectedKpiId(e.target.value)}
                className="text-xs p-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-400 cursor-pointer"
              >
                {kpis.map(k => (
                  <option key={k.id} value={k.id} className="bg-white dark:bg-zinc-900 text-zinc-805 dark:text-zinc-100">
                    [{k.pole}] {k.indicator.length > 50 ? `${k.indicator.substring(0, 50)}...` : k.indicator}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick-access Switcher Pills for top critical KPIs */}
          <div className="flex flex-wrap items-center gap-1.5 mb-5 text-[10px]">
            <span className="text-zinc-400 dark:text-zinc-500 mr-1 font-mono uppercase font-bold tracking-wider">Accès rapide :</span>
            {[
              { id: 'kpi-it-1', label: 'Disponibilité Serveurs' },
              { id: 'kpi-it-5', label: 'Adoption TimeStamp' },
              { id: 'kpi-tech-1', label: 'Disponibilité 35 KVA' },
              { id: 'kpi-tech-4', label: 'Heures de Coupure' },
              { id: 'kpi-pil-1', label: 'Plan d\'action Global' }
            ].map(pill => {
              const active = selectedKpi.id === pill.id;
              return (
                <button
                  key={pill.id}
                  onClick={() => setSelectedKpiId(pill.id)}
                  className={`px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                    active
                      ? 'bg-sky-500/15 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300 border-sky-500/30 font-bold'
                      : 'border-zinc-200 dark:border-zinc-800 hover:bg-white/40 dark:hover:bg-zinc-800/25 text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* The Recharts Line Chart Container */}
          <div className="h-56 w-full font-mono text-[10px] select-none">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={getKPIHistory(selectedKpi)} margin={{ top: 15, right: 25, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" className="dark:hidden opacity-30" />
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" className="hidden dark:block opacity-20" />
                
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: '#71717a', fontSize: 10 }} 
                  axisLine={{ stroke: '#e4e4e7', strokeWidth: 1 }}
                  className="dark:stroke-zinc-800"
                />
                
                <YAxis 
                  tick={{ fill: '#71717a', fontSize: 10 }}
                  axisLine={{ stroke: '#e4e4e7', strokeWidth: 1 }}
                  className="dark:stroke-zinc-800"
                  domain={['auto', 'auto']}
                />
                   <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white/95 w-56 dark:bg-zinc-900/95 border border-zinc-200/50 dark:border-zinc-800/80 p-3.5 rounded-xl shadow-lg backdrop-blur-md text-xs font-sans">
                          <span className="font-bold block text-zinc-550 dark:text-zinc-400 mb-1.5">{label} 2026</span>
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-4 justify-between">
                              <span className="text-zinc-600 dark:text-zinc-300 font-medium">Relevé :</span>
                              <span className="font-extrabold font-mono text-zinc-900 dark:text-zinc-50 text-right">
                                {payload[0].value} {selectedKpi.unit}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 justify-between">
                              <span className="text-zinc-550 dark:text-zinc-400 font-medium">Objectif :</span>
                              <span className="font-bold font-mono text-zinc-500 dark:text-zinc-405 text-right">
                                {selectedKpi.target}
                              </span>
                            </div>
                            <div className="border-t border-zinc-100 dark:border-zinc-800/80 my-1 pt-1 space-y-1">
                              <div className="flex items-center gap-4 justify-between text-[11px]">
                                <span className="text-zinc-400 dark:text-zinc-500 font-medium">Responsable :</span>
                                <span className="font-semibold text-zinc-700 dark:text-zinc-300 text-right">
                                  {selectedKpi.responsible}
                                </span>
                              </div>
                              <div className="flex items-center gap-4 justify-between text-[11px]">
                                <span className="text-zinc-400 dark:text-zinc-500 font-medium">Dernier relevé :</span>
                                <span className="font-semibold text-zinc-500 dark:text-zinc-400 text-right font-mono">
                                  {selectedKpi.updatedAt || '02/06/2026 à 10:00'}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                
                {selectedKpi.targetValue !== undefined && !isNaN(selectedKpi.targetValue) && (
                  <ReferenceLine
                    y={selectedKpi.targetValue}
                    stroke="#f43f5e" 
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    label={{
                      value: `Cible (${selectedKpi.target})`,
                      position: 'top',
                      fill: '#f43f5e',
                      fontSize: 9,
                      fontWeight: 'bold',
                      className: 'font-mono'
                    }}
                  />
                )}

                <Line
                  type="monotone"
                  dataKey="valeur"
                  stroke={
                    selectedKpi.status === 'green'
                      ? '#10b981'
                      : selectedKpi.status === 'orange'
                      ? '#f59e0b'
                      : '#ef4444'
                  }
                  strokeWidth={2.5}
                  activeDot={{ r: 6, strokeWidth: 1 }}
                  dot={{ r: 4, strokeWidth: 1 }}
                  name={selectedKpi.indicator}
                  animationDuration={600}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Grid listing table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm font-sans">
          <thead>
            <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 font-semibold uppercase text-[10px] tracking-wider">
              <th className="py-3 px-3">Indicateur & Définition</th>
              <th className="py-3 px-3">Resp.</th>
              <th className="py-3 px-3">Fréq.</th>
              <th className="py-3 px-3 text-right">Cible</th>
              <th className="py-3 px-3 text-right">Valeur Actuelle</th>
              <th className="py-3 px-3 text-center">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-55 dark:divide-zinc-800/40">
            {filteredKpis.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-zinc-400 text-xs">
                  Aucun indicateur de performance (KPI) ne correspond à vos filtres.
                </td>
              </tr>
            ) : (
              filteredKpis.map(k => (
                <tr key={k.id} className="group hover:bg-zinc-50 dark:hover:bg-zinc-800/20 transition-colors">
                  <td className="py-3.5 px-3 max-w-[340px]">
                    <div className="flex items-start gap-1.5">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-zinc-400 mr-2">
                          {k.category}
                        </span>
                        <div className="font-semibold text-zinc-800 dark:text-zinc-100 mt-0.5 leading-snug">
                          {k.indicator}
                        </div>
                        <div className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-1 italic font-sans">
                          {k.definition}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-zinc-600 dark:text-zinc-300 font-medium">
                    {k.responsible}
                  </td>
                  <td className="py-3.5 px-3 text-zinc-450 dark:text-zinc-500 text-[11px] font-mono font-medium">
                    {k.frequency}
                  </td>
                  <td className="py-3.5 px-3 text-right font-bold text-zinc-750 dark:text-zinc-300 font-mono text-xs sm:text-sm">
                    {k.target}
                  </td>
                  <td className="py-3.5 px-3 text-right font-bold font-mono text-xs sm:text-sm pr-4">
                    {editingId === k.id ? (
                      <div className="flex items-center justify-end gap-1.5 md:gap-2">
                        <input
                          type="number"
                          step="0.1"
                          value={editValue}
                          onChange={e => setEditValue(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') handleEditConfirm(k.id, k.indicator);
                          }}
                          className="w-16 p-1 text-right text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded font-bold"
                          autoFocus
                        />
                        <button
                          onClick={() => handleEditConfirm(k.id, k.indicator)}
                          className="bg-zinc-900 border text-white dark:bg-zinc-100 dark:text-zinc-900 text-[9px] px-1.5 py-0.5 rounded uppercase"
                        >
                          OK
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end gap-1 text-right">
                        <span className={`text-zinc-900 dark:text-zinc-50 ${refreshingKpiId === k.id ? 'opacity-40 animate-pulse' : ''}`}>
                          {k.currentValue}
                        </span>
                        <span className="text-[10px] text-zinc-400 ml-0.5">{k.unit}</span>
                        <button
                          onClick={() => handleEditClick(k)}
                          className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity ml-1 shrink-0"
                          title="Saisir un relevé"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        {onRefreshKPI && (
                          <button
                            onClick={() => onRefreshKPI(k.id)}
                            disabled={refreshingKpiId === k.id}
                            className={`p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-sky-600 dark:hover:text-sky-400 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity ml-1 shrink-0 ${refreshingKpiId === k.id ? 'opacity-100 hover:text-sky-600 text-sky-500' : ''}`}
                            title="Actualiser les données IoT temps réel"
                          >
                            <RefreshCw className={`w-3 h-3 ${refreshingKpiId === k.id ? 'animate-spin text-sky-500' : ''}`} />
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    {getStatusBadge(k.status)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Guide Note bottom */}
      <div className="bg-zinc-50 dark:bg-zinc-800/20 p-4 rounded-xl text-[10px] text-zinc-500 flex items-start gap-2.5 leading-relaxed font-sans mt-4">
        <HelpCircle className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-zinc-750 dark:text-zinc-300 uppercase block mb-1">
            Fonctionnement des Relevés et Seuils :
          </span>
          Survolez une ligne et cliquez sur le chiffre de la colonne <strong>"Valeur Actuelle"</strong> pour enregistrer une nouvelle mesure. La formule de couleur s'adaptera instantanément pour correspondre à l'échelle officielle d'évaluation MAMA HOLDING (ex: le taux d'adoption TimeStamp ou le taux d'actualisation de la paie).
        </div>
      </div>

    </div>
  );
}
