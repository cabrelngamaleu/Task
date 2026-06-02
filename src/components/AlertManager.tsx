import React, { useState } from 'react';
import { AlertNotification, NotificationRule } from '../types';
import { Bell, Plus, Trash2, PowerOff, ShieldAlert, Cpu, CloudLightning, Eye, Check } from 'lucide-react';

interface AlertManagerProps {
  notifications: AlertNotification[];
  rules: NotificationRule[];
  onAddRule: (r: Omit<NotificationRule, 'id'>) => void;
  onDeleteRule: (id: string) => void;
  onToggleRule: (id: string) => void;
  onTriggerAlert: (msg: string, type: 'info' | 'success' | 'warning' | 'critical') => void;
  onClearHistory: () => void;
  onMarkAllAsRead: () => void;
}

export default function AlertManager({
  notifications,
  rules,
  onAddRule,
  onDeleteRule,
  onToggleRule,
  onTriggerAlert,
  onClearHistory,
  onMarkAllAsRead
}: AlertManagerProps) {
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleMetric, setNewRuleMetric] = useState<'PROJECT_STATUS' | 'KPI_ALERT' | 'BUDGET_OVERRUN'>('KPI_ALERT');
  const [newRuleCondition, setNewRuleCondition] = useState('inférieur à 95%');

  const handleAddRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;

    onAddRule({
      name: newRuleName,
      metricType: newRuleMetric,
      condition: newRuleCondition,
      active: true
    });

    setNewRuleName('');
    setNewRuleCondition('inférieur à 95%');
    onTriggerAlert(`Nouvelle règle d'alerte ajoutée : "${newRuleName}"`, 'success');
  };

  // Simulates concrete critical emergencies of MaMa Holding
  const handleSimulateEmergency = (type: 'surtension' | 'vpn' | 'foudre' | 'budget') => {
    let msg = '';
    let alertType: 'warning' | 'critical' = 'warning';

    if (type === 'surtension') {
      msg = "[CRITIQUE] Surtension électrique détectée sur l’armoire de secours à Santa Barbara. Activation immédiate du parafoudre.";
      alertType = 'critical';
    } else if (type === 'vpn') {
      msg = "[ALERTE] Tunnel de communication VPN Zamengoué <-> Etoudi momentanément déconnecté. Basculement sur liaison de secours 4G.";
      alertType = 'warning';
    } else if (type === 'foudre') {
      msg = "[CRITIQUE] Foudre détectée à proximité des panneaux solaires de Zamengoué. Ondulations de tension hors tolérance.";
      alertType = 'critical';
    } else {
      msg = "[ALERTE] Dépassement critique du budget sur la réinstallation de Sage Paie. Ajustement stratégique requis.";
      alertType = 'warning';
    }

    onTriggerAlert(msg, alertType);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Simulation triggers & Custom rules setting - left 7 columns */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Real-time emergency Simulator Panel */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 shadow-sm">
          <h3 className="text-md sm:text-lg font-medium font-display text-zinc-900 dark:text-zinc-50 flex items-center gap-2 mb-2">
            <Cpu className="w-5 h-5 text-red-600 animate-pulse" />
            Simulateur d'Alertes Push en Temps Réel
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Déclenchez instantanément une anomalie technique ou opérationnelle critique pour tester le comportement de notification de la cellule de crise.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            
            {/* Surge emergency trigger */}
            <button
              onClick={() => handleSimulateEmergency('surtension')}
              className="flex items-center gap-3 p-3.5 rounded-xl border border-red-150 bg-red-50/10 hover:bg-red-50/40 dark:border-red-900/20 dark:hover:bg-red-955/20 text-left outline-none transition-all hover:scale-[1.01]"
            >
              <div className="p-2 bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 rounded-lg shrink-0">
                <PowerOff className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block leading-tight">
                  Surtension Santa Barbara
                </span>
                <span className="text-[10px] text-zinc-405 block mt-0.5">
                  Simuler choc élec / secours
                </span>
              </div>
            </button>

            {/* VPN breakdown trigger */}
            <button
              onClick={() => handleSimulateEmergency('vpn')}
              className="flex items-center gap-3 p-3.5 rounded-xl border border-amber-150 bg-amber-50/10 hover:bg-amber-50/40 dark:border-amber-900/20 dark:hover:bg-amber-955/20 text-left outline-none transition-all hover:scale-[1.01]"
            >
              <div className="p-2 bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 rounded-lg shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block leading-tight">
                  Panne VPN Zamengoué
                </span>
                <span className="text-[10px] text-zinc-405 block mt-0.5">
                  Tunnel de synchro Sage out
                </span>
              </div>
            </button>

            {/* Lightning block trigger */}
            <button
              onClick={() => handleSimulateEmergency('foudre')}
              className="flex items-center gap-3 p-3.5 rounded-xl border border-red-155 bg-red-50/10 hover:bg-red-50/40 dark:border-red-900/20 dark:hover:bg-red-955/20 text-left outline-none transition-all hover:scale-[1.01]"
            >
              <div className="p-2 bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 rounded-lg shrink-0">
                <CloudLightning className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block leading-tight">
                  Foudre Solaire Zamengoué
                </span>
                <span className="text-[10px] text-zinc-405 block mt-0.5">
                  Alerte parafoudre actif
                </span>
              </div>
            </button>

            {/* Budget overrun trigger */}
            <button
              onClick={() => handleSimulateEmergency('budget')}
              className="flex items-center gap-3 p-3.5 rounded-xl border border-zinc-200 hover:bg-zinc-55 text-left outline-none transition-all dark:border-zinc-800 dark:hover:bg-zinc-850/25 hover:scale-[1.01]"
            >
              <div className="p-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg shrink-0">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 block leading-tight">
                  Alerte Dépassement Budget
                </span>
                <span className="text-[10px] text-zinc-405 block mt-0.5">
                  Overrun par rapport au préconisé
                </span>
              </div>
            </button>

          </div>
        </div>

        {/* Custom triggers list & Setup rule Form */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 shadow-sm">
          <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-4 font-display">
            Configurer des directives d’alertes automatisées
          </h4>

          <form onSubmit={handleAddRuleSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end pb-6 border-b border-zinc-100 dark:border-zinc-800">
            <div className="sm:col-span-2">
              <label className="block text-[9px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                Nom de la surveillance
              </label>
              <input
                type="text"
                required
                value={newRuleName}
                onChange={e => setNewRuleName(e.target.value)}
                placeholder="Ex: Taux de disponibilité critique"
                className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-450"
              />
            </div>

            <div>
              <label className="block text-[9px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                Donnée observée
              </label>
              <select
                value={newRuleMetric}
                onChange={e => setNewRuleMetric(e.target.value as any)}
                className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-850 dark:text-zinc-100"
              >
                <option value="KPI_ALERT">Indicateur (KPI)</option>
                <option value="PROJECT_STATUS">Retard Projet</option>
                <option value="BUDGET_OVERRUN">Dépassement Budget</option>
              </select>
            </div>

            <button
              type="submit"
              className="bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-50 text-white dark:text-zinc-900 text-xs py-3 rounded-lg font-semibold"
            >
              Ajouter
            </button>
          </form>

          {/* Active lists */}
          <div className="mt-4">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-3 font-mono">
              Règles actives configurées ({rules.length})
            </span>

            <div className="space-y-2">
              {rules.map(r => (
                <div
                  key={r.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-zinc-50 dark:border-zinc-800/80 bg-zinc-50/40 dark:bg-zinc-900/40 text-xs"
                >
                  <div>
                    <div className="font-bold text-zinc-800 dark:text-zinc-200">{r.name}</div>
                    <div className="text-[10px] text-zinc-405 mt-0.5">
                      Type: <code className="bg-zinc-100 dark:bg-zinc-800 font-mono text-[9px] px-1 rounded">{r.metricType}</code> | Déclencher si {r.condition || 'seuil franchi'}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Toggle */}
                    <button
                      onClick={() => onToggleRule(r.id)}
                      className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                        r.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-zinc-200 text-zinc-500'
                      }`}
                    >
                      {r.active ? 'Active' : 'Inhibée'}
                    </button>

                    {/* Delete */}
                    {rules.length > 2 && (
                      <button
                        onClick={() => onDeleteRule(r.id)}
                        className="p-1 rounded text-zinc-400 hover:text-red-500 transition-colors"
                        title="Supprimer cette surveillance"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Historic alerts notification feeds - right 5 columns */}
      <div className="lg:col-span-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 flex flex-col justify-between shadow-sm min-h-[460px]">
        
        <div>
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-2 font-display">
              <Bell className="w-4 h-5 text-zinc-600" />
              Historique des alertes ({notifications.length})
            </h3>
            
            <div className="flex items-center gap-2">
              <button
                onClick={onMarkAllAsRead}
                className="text-[10px] text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 flex items-center gap-0.5"
                title="Marquer comme lu"
              >
                <Check className="w-3.5 h-3.5" />
                Tout lu
              </button>
              <button
                onClick={onClearHistory}
                className="text-[10px] text-zinc-400 hover:text-red-500"
              >
                Effacer
              </button>
            </div>
          </div>

          {/* List feed */}
          <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
            {notifications.length === 0 ? (
              <div className="text-center py-16 text-zinc-400 text-xs flex flex-col items-center justify-center gap-2">
                <span className="p-3 rounded-full bg-zinc-50 dark:bg-zinc-800 text-zinc-300">
                  <Bell className="w-6 h-6" />
                </span>
                <span>Aucune alerte push signalée à bord.</span>
              </div>
            ) : (
              notifications.map(n => (
                <div
                  key={n.id}
                  className={`p-3 rounded-xl border text-xs relative transition-all ${
                    n.read
                      ? 'bg-zinc-50/20 border-zinc-100/50 dark:border-zinc-850/20 opacity-70'
                      : 'bg-zinc-50 border-zinc-100 dark:border-zinc-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-mono font-medium text-zinc-400">
                      {n.timestamp}
                    </span>

                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        n.type === 'critical'
                          ? 'bg-red-500 animate-ping'
                          : n.type === 'warning'
                          ? 'bg-amber-500'
                          : 'bg-sky-500'
                      }`}
                    />
                  </div>

                  <p className="text-[11px] leading-snug text-zinc-700 dark:text-zinc-300">
                    {n.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Info footer */}
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 text-[10px] text-zinc-400 font-sans mt-4 leading-normal">
          * Les alertes critiques font retentir un indicateur de couleur de crise en temps réel. Toutes les modifications offline s'aligneront en file d'attente.
        </div>

      </div>

    </div>
  );
}
