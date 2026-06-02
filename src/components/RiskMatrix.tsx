import React, { useState } from 'react';
import { Risk } from '../types';
import { AlertTriangle, Plus, ShieldCheck, Trash2 } from 'lucide-react';

interface RiskMatrixProps {
  risks: Risk[];
  onAddRisk: (risk: Omit<Risk, 'id' | 'num'>) => void;
  onDeleteRisk: (id: string) => void;
}

export default function RiskMatrix({ risks, onAddRisk, onDeleteRisk }: RiskMatrixProps) {
  const [selectedRisk, setSelectedRisk] = useState<Risk | null>(risks[0] || null);
  const [isAdding, setIsAdding] = useState(false);

  // Form State
  const [newRiskText, setNewRiskText] = useState('');
  const [newProb, setNewProb] = useState<'Faible' | 'Moyenne' | 'Élevée'>('Moyenne');
  const [newImpact, setNewImpact] = useState<'Faible' | 'Moyenne' | 'Élevée'>('Moyenne');
  const [newMitigation, setNewMitigation] = useState('');

  // Criticality calculation based on matrix
  const calculateCriticality = (prob: string, imp: string): 'Faible' | 'Moyenne' | 'Élevée' | 'Critique' => {
    if (prob === 'Élevée' && imp === 'Élevée') return 'Critique';
    if (prob === 'Élevée' || imp === 'Élevée') {
      if (prob === 'Faible' || imp === 'Faible') return 'Moyenne';
      return 'Élevée';
    }
    if (prob === 'Moyenne' && imp === 'Moyenne') return 'Moyenne';
    return 'Faible';
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRiskText.trim() || !newMitigation.trim()) return;

    onAddRisk({
      risk: newRiskText,
      probability: newProb,
      impact: newImpact,
      criticality: calculateCriticality(newProb, newImpact),
      mitigation: newMitigation
    });

    // Reset Form
    setNewRiskText('');
    setNewMitigation('');
    setNewProb('Moyenne');
    setNewImpact('Moyenne');
    setIsAdding(false);
  };

  // Get color code based on criticality level
  const getCriticalityColor = (level: string) => {
    switch (level) {
      case 'Critique':
        return 'bg-red-500 text-white dark:bg-red-900/40 dark:text-red-400 border-red-200 dark:border-red-800';
      case 'Élevée':
        return 'bg-amber-500 text-white dark:bg-amber-900/40 dark:text-amber-400 border-amber-200 dark:border-amber-800';
      case 'Moyenne':
        return 'bg-yellow-400 text-zinc-900 dark:bg-yellow-950/20 dark:text-yellow-400 border-yellow-200 dark:border-yellow-905';
      default:
        return 'bg-emerald-500 text-white dark:bg-emerald-900/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800';
    }
  };

  // Help organize position inside 2D matrix
  const getRiskCoordinate = (prob: string, imp: string) => {
    // Probability acts on Y-axis (High is top), Impact acts on X-axis (High is right)
    let y = 0; // 0=Faible, 1=Moyenne, 2=Élevée
    let x = 0; // 0=Faible, 1=Moyenne, 2=Élevée

    if (prob === 'Moyenne') y = 1;
    if (prob === 'Élevée') y = 2;

    if (imp === 'Moyenne') x = 1;
    if (imp === 'Élevée') x = 2;

    return { x, y };
  };

  // Create matrix grid buckets
  const probLevels: ('Élevée' | 'Moyenne' | 'Faible')[] = ['Élevée', 'Moyenne', 'Faible'];
  const impLevels: ('Faible' | 'Moyenne' | 'Élevée')[] = ['Faible', 'Moyenne', 'Élevée'];

  // Identify background colour for 2D cell based on x and y
  const getCellBgColor = (probName: string, impName: string) => {
    const crit = calculateCriticality(probName, impName);
    if (crit === 'Critique') return 'bg-red-50 dark:bg-red-950/10 hover:bg-red-100/70 dark:hover:bg-red-950/20 transition-colors';
    if (crit === 'Élevée') return 'bg-amber-50 dark:bg-amber-950/10 hover:bg-amber-100/70 dark:hover:bg-amber-950/20 transition-colors';
    if (crit === 'Moyenne') return 'bg-yellow-50/50 dark:bg-yellow-950/5 hover:bg-yellow-100/40 dark:hover:bg-yellow-950/10 transition-colors';
    return 'bg-emerald-50/30 dark:bg-emerald-950/5 hover:bg-emerald-100/30 dark:hover:bg-emerald-950/10 transition-colors';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Visual coordinates Matrix - 7 columns on large screens */}
      <div className="lg:col-span-7 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 flex flex-col justify-between shadow-sm">
        <div>
          <h3 className="text-lg font-medium font-display text-zinc-900 dark:text-zinc-50 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Cartographie matricielle des Risques
            </span>
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="text-xs flex items-center gap-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 py-1.5 px-3 rounded-lg text-zinc-700 dark:text-zinc-200 transition-colors font-medium"
            >
              <Plus className="w-4 h-4" />
              Signaler un risque
            </button>
          </h3>
          <p className="text-xs text-zinc-500 mt-1 dark:text-zinc-400">
            Positionnement en 2D (Probabilité en ordonnées, Impact en abscisses) pour prioriser les plans de mitigation.
          </p>
        </div>

        {/* Matrix Grid Canvas */}
        <div className="my-8 flex flex-col items-center">
          <div className="relative w-full max-w-[420px] aspect-square flex flex-col justify-between p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50/50 dark:bg-zinc-950/20 font-sans">
            
            {/* Y axis text label */}
            <div className="absolute -left-10 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] uppercase tracking-widest text-zinc-400 font-bold font-mono">
              Probabilité (Y)
            </div>

            {/* X axis text label */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-widest text-zinc-400 font-bold font-mono">
              Impact (X)
            </div>

            {/* Matrix rows (Probability from High to Low) */}
            <div className="flex-1 grid grid-rows-3 gap-1">
              {probLevels.map(prob => (
                <div key={prob} className="grid grid-cols-12 gap-1">
                  
                  {/* Row Label */}
                  <div className="col-span-2 flex items-center justify-end pr-2 text-[10px] font-bold text-zinc-500 uppercase tracking-tight">
                    {prob}
                  </div>

                  {/* Columns (Impact from Low to High) */}
                  <div className="col-span-10 grid grid-cols-3 gap-1">
                    {impLevels.map(imp => {
                      // Get all risks at this coordinate
                      const cellRisks = risks.filter(
                        r => r.probability === prob && r.impact === imp
                      );

                      return (
                        <div
                          key={imp}
                          className={`rounded-lg border border-dashed border-zinc-200 dark:border-zinc-800 flex flex-wrap gap-1.5 items-center justify-center p-2 relative ${getCellBgColor(prob, imp)}`}
                        >
                          {cellRisks.map(r => (
                            <button
                              key={r.id}
                              onClick={() => setSelectedRisk(r)}
                              className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-bold shadow-md transform hover:scale-110 active:scale-95 transition-all outline-none border-2 ${
                                selectedRisk?.id === r.id
                                  ? 'ring-2 ring-zinc-500 ring-offset-2 dark:ring-offset-zinc-900 border-white'
                                  : 'border-zinc-100 dark:border-zinc-800'
                              } ${getCriticalityColor(r.criticality)}`}
                              title={r.risk}
                            >
                              #{r.num}
                            </button>
                          ))}
                        </div>
                      );
                    })}
                  </div>

                </div>
              ))}
            </div>

            {/* Footer markers for Impact Column names */}
            <div className="grid grid-cols-12 mt-1">
              <div className="col-span-2" />
              <div className="col-span-10 grid grid-cols-3 text-center text-[10px] font-semibold text-zinc-500 uppercase tracking-tight">
                <div>Faible</div>
                <div>Moyenne</div>
                <div>Élevée</div>
              </div>
            </div>

          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 text-[10px] font-mono text-zinc-400">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-red-500 rounded-full" />
            <span>Critique (Rouge)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-amber-500 rounded-full" />
            <span>Élevée (Orange)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-yellow-400 rounded-full" />
            <span>Moyenne (Jaune)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
            <span>Faible (Vert)</span>
          </div>
        </div>
      </div>

      {/* Selected Risk / Form details right side - 5 columns */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {isAdding ? (
          /* Form block */
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 shadow-sm flex-1">
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-4 font-display flex items-center justify-between">
              <span>Signaler un nouveau risque</span>
              <button
                onClick={() => setIsAdding(false)}
                className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                Annuler
              </button>
            </h4>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                  Description du Risque
                </label>
                <input
                  type="text"
                  required
                  value={newRiskText}
                  onChange={e => setNewRiskText(e.target.value)}
                  placeholder="Ex: Tempête tropicale affectant les panneaux solaires à Douala"
                  className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 shadow-sm outline-none focus:border-zinc-500 font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                    Probabilité
                  </label>
                  <select
                    value={newProb}
                    onChange={e => setNewProb(e.target.value as any)}
                    className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none shadow-sm focus:border-zinc-500 font-sans"
                  >
                    <option value="Faible" className="bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100">Faible</option>
                    <option value="Moyenne" className="bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100">Moyenne</option>
                    <option value="Élevée" className="bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100">Élevée</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                    Impact attendu
                  </label>
                  <select
                    value={newImpact}
                    onChange={e => setNewImpact(e.target.value as any)}
                    className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none shadow-sm focus:border-zinc-500 font-sans"
                  >
                    <option value="Faible" className="bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100">Faible</option>
                    <option value="Moyenne" className="bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100">Moyenne</option>
                    <option value="Élevée" className="bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100">Élevée</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1.5">
                  Plan de Mitigation (Contremesures)
                </label>
                <textarea
                  required
                  rows={3}
                  value={newMitigation}
                  onChange={e => setNewMitigation(e.target.value)}
                  placeholder="Quelles mesures de prévention devrons-nous prendre pour limiter ou anéantir ce risque ?"
                  className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 shadow-sm outline-none focus:border-zinc-500 font-sans resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-50 text-white dark:text-zinc-900 py-2.5 rounded-lg text-xs font-medium transition-colors font-sans"
              >
                Intégrer à la cartographie
              </button>
            </form>
          </div>
        ) : selectedRisk ? (
          /* Risk Details Card */
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 shadow-sm flex flex-col justify-between flex-1">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-2xl font-black text-zinc-300 dark:text-zinc-700 font-mono">
                  RISQUE #{selectedRisk.num}
                </span>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getCriticalityColor(
                      selectedRisk.criticality
                    )}`}
                  >
                    CRITICITÉ: {selectedRisk.criticality}
                  </span>
                  
                  {/* Delete Option if custom */}
                  {selectedRisk.num > 6 && (
                    <button
                      onClick={() => {
                        onDeleteRisk(selectedRisk.id);
                        setSelectedRisk(risks[0] || null);
                      }}
                      className="p-1 px-1.5 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                      title="Supprimer ce risque"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <h4 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 leading-snug mb-4 font-display">
                {selectedRisk.risk}
              </h4>

              <div className="grid grid-cols-2 gap-2 p-3 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl mb-4 text-xs">
                <div>
                  <span className="text-[10px] text-zinc-400 uppercase font-mono block">Probabilité</span>
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">{selectedRisk.probability}</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 uppercase font-mono block">Impact sur l'entreprise</span>
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">{selectedRisk.impact}</span>
                </div>
              </div>

              {/* Mitigation action block */}
              <div className="mt-4">
                <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold block mb-1.5 flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  Plan de mitigation (Atténuation)
                </span>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-sans bg-emerald-50/15 border border-emerald-100/10 p-3 rounded-lg">
                  {selectedRisk.mitigation}
                </p>
              </div>
            </div>

            {/* General quick checklist helper */}
            <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-[10px] text-zinc-400 font-sans leading-relaxed">
              * Cliquez sur un jeton numéroté dans la grille de gauche pour examiner ses mesures de prévention alternatives ou modifier ses métriques.
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 shadow-sm flex items-center justify-center flex-1 text-xs text-zinc-400">
            Sélectionnez un risque pour examiner ses détails.
          </div>
        )}

        {/* Grid summary text listing */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-4 shadow-sm max-h-[220px] overflow-y-auto">
          <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold block mb-2 px-1">
            Risques répertoriés ({risks.length})
          </span>
          <div className="space-y-1.5">
            {risks.map(r => (
              <button
                key={r.id}
                onClick={() => setSelectedRisk(r)}
                className={`w-full text-left text-xs p-2 rounded-lg transition-colors flex items-center justify-between font-sans ${
                  selectedRisk?.id === r.id
                    ? 'bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-medium'
                    : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50/40 hover:text-zinc-800 dark:hover:bg-zinc-800/20'
                }`}
              >
                <span className="truncate max-w-[220px]">
                  #{r.num}. {r.risk}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                    r.criticality === 'Critique'
                      ? 'bg-red-100 text-red-700'
                      : r.criticality === 'Élevée'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-zinc-150 text-zinc-650'
                  }`}
                >
                  {r.criticality}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
