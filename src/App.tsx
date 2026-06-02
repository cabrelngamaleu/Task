import React, { useState, useEffect } from 'react';
import { Project, KPI, Risk, UserRole, AlertNotification, NotificationRule, SyncItem, Intervention } from './types';
import { initialProjects, initialKPIs, initialRisks, teamUsers, initialInterventions } from './data/initialData';

// Component imports
import TwoFactorAuth from './components/TwoFactorAuth';
import GanttChart from './components/GanttChart';
import RiskMatrix from './components/RiskMatrix';
import BudgetEstimator from './components/BudgetEstimator';
import KPITracker from './components/KPITracker';
import ProjectList from './components/ProjectList';
import AlertManager from './components/AlertManager';
import ReportGenerator from './components/ReportGenerator';
import { GlobalCalendar } from './components/GlobalCalendar';
import GoogleWorkspace from './components/GoogleWorkspace';
import AdminHub, { getDefaultPermissionsForRole } from './components/AdminHub';

// Lucide icon imports
import {
  Compass,
  AreaChart,
  ClipboardList,
  Calendar,
  AlertTriangle,
  Coins,
  Cpu,
  ShieldCheck,
  Moon,
  Sun,
  CloudOff,
  Cloud,
  Bell,
  LogOut,
  Menu,
  X,
  FileText,
  User,
  HeartCrack,
  FolderOpen,
  RefreshCw
} from 'lucide-react';

export default function App() {
  // Session Authentication State
  const [currentUser, setCurrentUser] = useState<UserRole | null>(null);

  // Active Team Users list State
  const [usersList, setUsersList] = useState<UserRole[]>(() => {
    const cached = localStorage.getItem('mama_users_list');
    return cached ? JSON.parse(cached) : teamUsers;
  });

  // Core Data States (pre-loaded from localStorage if exists)
  const [projects, setProjects] = useState<Project[]>([]);
  const [kpis, setKPIs] = useState<KPI[]>([]);
  const [risks, setRisks] = useState<Risk[]>([]);
  const [actualExpenses, setActualExpenses] = useState<Record<string, number>>({});
  const [interventions, setInterventions] = useState<Intervention[]>([]);

  // Dynamic customization Dashboard Widget Toggles
  const [visibleWidgets, setVisibleWidgets] = useState({
    stats: true,
    kpiQuick: true,
    gantt: true,
    budget: true,
    risks: false, // hidden by default to let user toggle/customize it
    alertLogs: true
  });

  // Offline Mode & Synchro Queue States
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [syncQueue, setSyncQueue] = useState<SyncItem[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Background Automatic Synchronization logger / notifier
  const [syncStatusMsg, setSyncStatusMsg] = useState<string>("Prêt. Base de données synchronisée.");
  const [syncLogs, setSyncLogs] = useState<string[]>([]);
  const [lastSyncTime, setLastSyncTime] = useState<string>("N/A");
  const [isConsoleOpen, setIsConsoleOpen] = useState<boolean>(false);

  // Notifications Queue (Real-Time pushed)
  const [notifications, setNotifications] = useState<AlertNotification[]>([]);
  const [activeToasts, setActiveToasts] = useState<{ id: string; message: string; type: string }[]>([]);

  // Alert Rules State
  const [rules, setRules] = useState<NotificationRule[]>([
    { id: 'rule-1', name: 'Alerte Taux de Disponibilité des Serveurs < 99%', metricType: 'KPI_ALERT', condition: 'inférieur à 99%', active: true },
    { id: 'rule-2', name: 'Alerte Retard sur projet réhabilitation groupe 35 KVA', metricType: 'PROJECT_STATUS', condition: 'statut À démarrer mais critique', active: true }
  ]);

  // Tab View Routing
  // 'DASHBOARD' | 'PROJECTS' | 'KPIS' | 'REPORT' | 'BUDGET' | 'RISKS' | 'ALERTS' | 'GOOGLE_WS' | 'ADMIN'
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'PROJECTS' | 'KPIS' | 'REPORT' | 'BUDGET' | 'RISKS' | 'ALERTS' | 'GOOGLE_WS' | 'ADMIN'>('DASHBOARD');

  // Dark or Light visual preference state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Load state or fallback on start
  useEffect(() => {
    // Read cached stores
    const cachedProjects = localStorage.getItem('mama_projects');
    const cachedKpis = localStorage.getItem('mama_kpis');
    const cachedRisks = localStorage.getItem('mama_risks');
    const cachedExpenses = localStorage.getItem('mama_expenses');
    const cachedUser = localStorage.getItem('mama_current_user');
    const cachedDarkMode = localStorage.getItem('mama_dark_mode');
    const cachedNotifications = localStorage.getItem('mama_notifications');
    const cachedInterventions = localStorage.getItem('mama_interventions');

    if (cachedProjects) setProjects(JSON.parse(cachedProjects));
    else setProjects(initialProjects);

    if (cachedKpis) setKPIs(JSON.parse(cachedKpis));
    else setKPIs(initialKPIs);

    if (cachedRisks) setRisks(JSON.parse(cachedRisks));
    else setRisks(initialRisks);

    if (cachedExpenses) setActualExpenses(JSON.parse(cachedExpenses));
    else {
      // pre-populate actual expenses with project min values to look realistic
      const initialCosts: Record<string, number> = {};
      initialProjects.forEach(p => {
        initialCosts[p.id] = p.progress > 0 ? Math.round(p.budgetMin * (p.progress / 100)) : 0;
      });
      setActualExpenses(initialCosts);
    }

    const cachedUsers = localStorage.getItem('mama_users_list');
    if (cachedUsers) {
      setUsersList(JSON.parse(cachedUsers));
    } else {
      setUsersList(teamUsers);
    }

    if (cachedUser) {
      setCurrentUser(JSON.parse(cachedUser));
    }

    if (cachedDarkMode === 'true') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    if (cachedNotifications) setNotifications(JSON.parse(cachedNotifications));
    if (cachedInterventions) setInterventions(JSON.parse(cachedInterventions));
    else setInterventions(initialInterventions);

    const cachedSyncQueue = localStorage.getItem('mama_sync_queue');
    const cachedSyncLogs = localStorage.getItem('mama_sync_logs');
    const cachedLastSync = localStorage.getItem('mama_last_sync_time');

    if (cachedSyncQueue) setSyncQueue(JSON.parse(cachedSyncQueue));
    if (cachedSyncLogs) setSyncLogs(JSON.parse(cachedSyncLogs));
    if (cachedLastSync) setLastSyncTime(cachedLastSync);
  }, []);

  // Save states systematically to localStorage
  const saveProjects = (updated: Project[]) => {
    setProjects(updated);
    localStorage.setItem('mama_projects', JSON.stringify(updated));
  };

  const saveKPIs = (updated: KPI[]) => {
    setKPIs(updated);
    localStorage.setItem('mama_kpis', JSON.stringify(updated));
  };

  const saveRisks = (updated: Risk[]) => {
    setRisks(updated);
    localStorage.setItem('mama_risks', JSON.stringify(updated));
  };

  const saveExpenses = (updated: Record<string, number>) => {
    setActualExpenses(updated);
    localStorage.setItem('mama_expenses', JSON.stringify(updated));
  };

  useEffect(() => {
    localStorage.setItem('mama_sync_queue', JSON.stringify(syncQueue));
  }, [syncQueue]);

  useEffect(() => {
    localStorage.setItem('mama_sync_logs', JSON.stringify(syncLogs));
  }, [syncLogs]);

  useEffect(() => {
    localStorage.setItem('mama_last_sync_time', lastSyncTime);
  }, [lastSyncTime]);

  // Toggle Dark theme Class
  const handleToggleDark = () => {
    const nextMode = !isDarkMode;
    setIsDarkMode(nextMode);
    localStorage.setItem('mama_dark_mode', String(nextMode));
    if (nextMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Login session confirm
  const handleLogin = (user: UserRole) => {
    setCurrentUser(user);
    localStorage.setItem('mama_current_user', JSON.stringify(user));
    triggerNotification(`Session sécurisée ouverte avec succès pour ${user.name} (Authentification 2FA validée).`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('mama_current_user');
  };

  const handleUpdateUsersList = (updated: UserRole[]) => {
    setUsersList(updated);
    localStorage.setItem('mama_users_list', JSON.stringify(updated));
    if (currentUser) {
      const updatedSelf = updated.find(u => u.username === currentUser.username);
      if (updatedSelf) {
        setCurrentUser(updatedSelf);
        localStorage.setItem('mama_current_user', JSON.stringify(updatedSelf));
      }
    }
  };

  // Real-Time styled local toaster alert trigger
  const triggerNotification = (msg: string, type: 'info' | 'success' | 'warning' | 'critical') => {
    const newId = Math.random().toString(36).substr(2, 9);
    
    // Add toast to active display queue
    setActiveToasts(prev => [...prev, { id: newId, message: msg, type }]);

    // Auto-remove toast from visor after 4.5 seconds
    setTimeout(() => {
      setActiveToasts(prev => prev.filter(t => t.id !== newId));
    }, 4500);

    // Persist list audit in local notifier logs
    const auditItem: AlertNotification = {
      id: newId,
      timestamp: new Date().toLocaleTimeString('fr-FR'),
      message: msg,
      type,
      read: false
    };

    setNotifications(prev => {
      const updated = [auditItem, ...prev];
      localStorage.setItem('mama_notifications', JSON.stringify(updated));
      return updated;
    });
  };

  // Connection mode toggle & auto-synchro merge execution
  const handleToggleConnection = () => {
    if (!isOnline) {
      // Reconnecting -> start progress animation
      setIsSyncing(true);
      
      setTimeout(() => {
        setIsSyncing(false);
        setIsOnline(true);
        triggerNotification(`Connexion réseau rétablie. Le moteur d'arrière-plan va synchroniser la file d'attente (${syncQueue.length} transaction(s)).`, 'success');
      }, 1000);
    } else {
      setIsOnline(false);
      triggerNotification("Réseau débranché : Mode Hors-Ligne activé. Vos modifications seront stockées localement en file d'attente de sécurité.", "warning");
    }
  };

  // Queue changes when offline, or apply instantly when online
  const registerChange = (type: 'PROJECT' | 'KPI', id: string, action: 'UPDATE' | 'CREATE', dataObj: any) => {
    if (!isOnline) {
      // Queue transaction item
      const indexExist = syncQueue.findIndex(q => q.id === id && q.type === type);
      const queueItem: SyncItem = {
        type,
        action,
        id,
        data: dataObj,
        timestamp: new Date().toLocaleTimeString('fr-FR')
      };

      if (indexExist > -1) {
        const updatedQueue = [...syncQueue];
        updatedQueue[indexExist] = queueItem;
        setSyncQueue(updatedQueue);
      } else {
        setSyncQueue(prev => [...prev, queueItem]);
      }
      triggerNotification(`Modification de sécurité enregistrée en local (Hors-ligne). Rétablissement de la connexion requis pour de-dupliquer.`, 'info');
    }
  };

  // Background task that flushes the syncQueue to a mock backend when isOnline is true
  useEffect(() => {
    if (!isOnline) {
      setSyncStatusMsg("Hors-ligne. Modifications retenues en file locale.");
      return;
    }
    if (syncQueue.length === 0) {
      setSyncStatusMsg("En ligne et synchronisé. Moteur en veille.");
      return;
    }

    setSyncStatusMsg(`Consolidation en arrière-plan : ${syncQueue.length} transaction(s) en attente...`);

    // Setup an interval to flush elements one by one every 4.5 seconds
    const intervalId = setInterval(() => {
      setIsSyncing(true);
      
      setSyncQueue((currentQueue) => {
        if (currentQueue.length === 0) {
          setIsSyncing(false);
          return currentQueue;
        }

        const [itemToSync, ...remainingQueue] = currentQueue;
        
        // Process itemToSync (mock background request)
        setTimeout(() => {
          const timestamp = new Date().toLocaleTimeString('fr-FR');
          let text = "";
          if (itemToSync.type === 'PROJECT') {
            text = `Axe de progrès #${itemToSync.data.num || '?'} ("${itemToSync.data.name}") consolidé en arrière-plan. API: POST /api/v1/projects_sync ✅`;
          } else {
            text = `Indicateur clé KPI "${itemToSync.id}" synchronisé. API: PUT /api/v1/kpi_sync/${itemToSync.id} ✅`;
          }

          setSyncLogs((prev) => [
            `[${timestamp}] ${text}`,
            ...prev
          ].slice(0, 15)); // keep last 15 logs
          
          setLastSyncTime(timestamp);
          triggerNotification(`[Synchro Cloud] ${text}`, 'success');
          setIsSyncing(false);
        }, 1000);

        return remainingQueue;
      });

    }, 4500);

    return () => clearInterval(intervalId);
  }, [isOnline, syncQueue.length, triggerNotification]);

  // Project update state handle
  const handleUpdateProject = (proj: Project) => {
    const updatedList = projects.map(p => (p.id === proj.id ? proj : p));
    saveProjects(updatedList);
    
    // Check if offline
    if (!isOnline) {
      registerChange('PROJECT', proj.id, 'UPDATE', proj);
    } else {
      triggerNotification(`L'axe d'action "${proj.name}" a été actualisé à ${proj.progress}%.`, 'info');
    }
  };

  const saveInterventions = (updated: Intervention[]) => {
    setInterventions(updated);
    localStorage.setItem('mama_interventions', JSON.stringify(updated));
  };

  const handleAddIntervention = (newItem: Omit<Intervention, 'id' | 'timestamp'>) => {
    const formattedDate = new Date();
    const cleanTime = `${formattedDate.getDate().toString().padStart(2, '0')}/${(formattedDate.getMonth() + 1).toString().padStart(2, '0')}/${formattedDate.getFullYear()} à ${formattedDate.getHours().toString().padStart(2, '0')}:${formattedDate.getMinutes().toString().padStart(2, '0')}`;
    const formatted: Intervention = {
      ...newItem,
      id: `int-${Date.now()}`,
      timestamp: cleanTime
    };

    const updated = [formatted, ...interventions];
    saveInterventions(updated);

    // Trigger toast notification
    triggerNotification(
      `[Validation Site Sûreté] Nouveau justificatif "${newItem.category}" consigné avec succès par ${newItem.author} (${newItem.role}).`,
      'success'
    );
  };

  const handleDeleteIntervention = (id: string) => {
    const updated = interventions.filter(i => i.id !== id);
    saveInterventions(updated);
  };

  const handleAddProject = (newProj: Omit<Project, 'id' | 'num'>) => {
    const addedId = `project-custom-${Date.now()}`;
    const formatted: Project = {
      ...newProj,
      id: addedId,
      num: projects.length + 1
    };

    const updatedList = [...projects, formatted];
    saveProjects(updatedList);

    if (!isOnline) {
      registerChange('PROJECT', addedId, 'CREATE', formatted);
    } else {
      triggerNotification(`Nouvel axe stratégique inséré dans la base : "${formatted.name}".`, 'success');
    }
  };

  // KPI update handle
  const handleUpdateKPI = (kpiId: string, val: number, nextStatus: 'green' | 'orange' | 'red') => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('fr-FR');
    const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const updatedAtStr = `${dateStr} à ${timeStr}`;

    const updatedList = kpis.map(k => {
      if (k.id === kpiId) {
        return { ...k, currentValue: val, status: nextStatus, updatedAt: updatedAtStr };
      }
      return k;
    });

    saveKPIs(updatedList);

    if (!isOnline) {
      registerChange('KPI', kpiId, 'UPDATE', { value: val, status: nextStatus });
    }
  };

  // Real-time telemetry simulation state for KPIs
  const [refreshingKpiId, setRefreshingKpiId] = useState<string | null>(null);

  const simulateRefreshKPI = (kpiId: string) => {
    if (refreshingKpiId) return;
    setRefreshingKpiId(kpiId);

    setTimeout(() => {
      const kpi = kpis.find(k => k.id === kpiId);
      if (!kpi) {
        setRefreshingKpiId(null);
        return;
      }

      // Generate a new realistic value based on its ID
      let newVal = kpi.currentValue;
      switch (kpiId) {
        case 'kpi-it-1': // Availability (target >= 99%)
          newVal = parseFloat((98.2 + Math.random() * 1.8).toFixed(2));
          break;
        case 'kpi-it-2': // MTTR (target <= 4)
          newVal = parseFloat((2.5 + Math.random() * 3).toFixed(1));
          break;
        case 'kpi-it-3': // Ticket clos vs ouverts (target >= 90%)
          newVal = parseFloat((85 + Math.random() * 12).toFixed(1));
          break;
        case 'kpi-it-4': // Backups (target >= 100%)
          newVal = Math.random() > 0.08 ? 100 : 0;
          break;
        case 'kpi-it-5': // TimeStamp Adoption (target >= 90%)
          newVal = parseFloat((70 + Math.random() * 25).toFixed(1));
          break;
        case 'kpi-it-6': // Site progress (target 100%)
          newVal = Math.min(100, Math.floor(kpi.currentValue + Math.random() * 15));
          break;
        case 'kpi-it-10': // Operational cameras (target >= 98%)
          newVal = parseFloat((94 + Math.random() * 5.8).toFixed(1));
          break;
        case 'kpi-tech-1': // 35 KVA group availability (target >= 99%)
          newVal = parseFloat((95 + Math.random() * 5).toFixed(1));
          break;
        case 'kpi-tech-4': // Uncovered outage hours (target <= 2)
          newVal = parseFloat((0.2 + Math.random() * 3.5).toFixed(1));
          break;
        default:
          // General perturbation close to original value
          const factor = Math.random() > 0.5 ? 1.05 : 0.95;
          newVal = parseFloat((kpi.currentValue * factor).toFixed(1));
          break;
      }

      // Determine next status using official thresholds
      let nextStatus: 'green' | 'orange' | 'red' = 'green';
      switch (kpiId) {
        case 'kpi-it-1': // Availability: >= 99% Green, 90-98.9% Orange, <90% Red
          nextStatus = newVal >= 99 ? 'green' : newVal >= 90 ? 'orange' : 'red';
          break;
        case 'kpi-it-2': // MTTR: <= 4h Green, 5-10h Orange, >10h Red
          nextStatus = newVal <= 4 ? 'green' : newVal <= 10 ? 'orange' : 'red';
          break;
        case 'kpi-it-3': // Tickets clos vs ouverts: >= 90% Green, 75-89.9% Orange, <75% Red
          nextStatus = newVal >= 90 ? 'green' : newVal >= 75 ? 'orange' : 'red';
          break;
        case 'kpi-it-4': // Backups: 100% Green, else Orange
          nextStatus = newVal >= 100 ? 'green' : 'orange';
          break;
        case 'kpi-it-5': // TimeStamp Adoption: >= 90% Green, 70-89.9% Orange, <70% Red
          nextStatus = newVal >= 90 ? 'green' : newVal >= 70 ? 'orange' : 'red';
          break;
        case 'kpi-it-6': // Site progress: 100% Green, 40-99% Orange, <40% Red
          nextStatus = newVal >= 100 ? 'green' : newVal >= 40 ? 'orange' : 'red';
          break;
        case 'kpi-it-10': // Caméras opérationnelles: >= 98% Green, 90-97.9% Orange, <90% Red
          nextStatus = newVal >= 98 ? 'green' : newVal >= 90 ? 'orange' : 'red';
          break;
        case 'kpi-tech-1': // Group 35 KVA availability: >= 99% Green, 95-98.9% Orange, <95% Red
          nextStatus = newVal >= 99 ? 'green' : newVal >= 95 ? 'orange' : 'red';
          break;
        case 'kpi-tech-2': // First try startups: >= 98% Green, 90-97.9% Orange, <90% Red
          nextStatus = newVal >= 98 ? 'green' : newVal >= 90 ? 'orange' : 'red';
          break;
        case 'kpi-tech-4': // Uncovered outage hours: <= 2h Green, <=5h Orange, >5h Red
          nextStatus = newVal <= 2 ? 'green' : newVal <= 5 ? 'orange' : 'red';
          break;
        case 'kpi-tech-8': // Climatiseurs: >= 95% Green, 85-94.9% Orange, <85% Red
          nextStatus = newVal >= 95 ? 'green' : newVal >= 85 ? 'orange' : 'red';
          break;
        case 'kpi-tech-10': // Solar camera authonomy: >= 72h Green, 48-71.9h Orange, <48h Red
          nextStatus = newVal >= 72 ? 'green' : newVal >= 48 ? 'orange' : 'red';
          break;
        default:
          nextStatus = newVal >= 90 ? 'green' : newVal >= 60 ? 'orange' : 'red';
          break;
      }

      handleUpdateKPI(kpiId, newVal, nextStatus);
      setRefreshingKpiId(null);

      // Push real-time alert system notification
      triggerNotification(
        `[IoT MaMa] Télémétrie actualisée avec succès pour "${kpi.indicator}". Nouveau relevé : ${newVal} ${kpi.unit} (${nextStatus === 'green' ? 'CONFORME' : nextStatus === 'orange' ? 'VIGILANCE' : 'ALERTE CRITIQUE'})`,
        nextStatus === 'red' ? 'critical' : nextStatus === 'orange' ? 'warning' : 'success'
      );
    }, 750);
  };

  // Expenses values update handle
  const handleUpdateExpense = (projectId: string, amount: number) => {
    const updated = { ...actualExpenses, [projectId]: amount };
    saveExpenses(updated);
  };

  // Team Risk handles
  const handleAddRisk = (rawRisk: Omit<Risk, 'id' | 'num'>) => {
    const addedId = `risk-custom-${Date.now()}`;
    const formatted: Risk = {
      ...rawRisk,
      id: addedId,
      num: risks.length + 1
    };

    const updated = [...risks, formatted];
    saveRisks(updated);
    triggerNotification(`Nouveau risque indexé avec brio : "${formatted.risk}"`, 'warning');
  };

  const handleDeleteRisk = (rId: string) => {
    const updated = risks.filter(r => r.id !== rId);
    saveRisks(updated);
    triggerNotification('Élément de risque supprimé de la cartographie.', 'info');
  };

  // Notification Rules handles
  const handleAddRule = (r: Omit<NotificationRule, 'id'>) => {
    const formatted = { ...r, id: `rule-${Date.now()}` };
    setRules(prev => [...prev, formatted]);
  };

  const handleDeleteRule = (rId: string) => {
    setRules(prev => prev.filter(item => item.id !== rId));
  };

  const handleToggleRule = (rId: string) => {
    setRules(prev => prev.map(item => (item.id === rId ? { ...item, active: !item.active } : item)));
  };

  const handleMarkAllAsRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    localStorage.setItem('mama_notifications', JSON.stringify(updated));
  };

  const handleClearHistory = () => {
    setNotifications([]);
    localStorage.removeItem('mama_notifications');
  };

  // Calculate aggregates for dashboard widget cards
  const activeProjectsCount = projects.filter(p => p.status === 'En cours').length;
  const compliantKPIsCount = kpis.filter(k => k.status === 'green').length;
  const criticalKPIsCount = kpis.filter(k => k.status === 'red').length;
  
  const avgProgress = Math.round(
    projects.reduce((sum, p) => sum + p.progress, 0) / (projects.length || 1)
  );

  const isChief = currentUser?.username === 'cabrel' || currentUser?.role === 'Chef de Service Informatique';
  const isADG = currentUser?.username === 'gilles' || currentUser?.role === 'Administrateur Directeur Général';
  const hasAdminAccess = isChief || isADG;

  // Secured guard login gateway interceptor
  if (!currentUser) {
    return <TwoFactorAuth teamUsers={usersList} onLoginSuccess={handleLogin} />;
  }

  return (
    <div className="min-h-screen glass-bg font-sans transition-colors duration-200 text-zinc-800 dark:text-zinc-200 flex flex-col relative overflow-hidden no-print">
      
      {/* Frosted Art Accent Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[15%] left-[20%] w-[380px] h-[380px] bg-sky-400/15 dark:bg-sky-500/10 blur-[110px] rounded-full" />
        <div className="absolute bottom-[20%] right-[15%] w-[350px] h-[350px] bg-violet-400/15 dark:bg-violet-500/10 blur-[110px] rounded-full" />
      </div>

      {/* Toast notifications container (Real-time overlays) */}
      <div className="fixed bottom-4 right-4 z-[999] max-w-[360px] space-y-2 select-none">
        {activeToasts.map(toast => (
          <div
            key={toast.id}
            className={`p-4 rounded-xl shadow-lg border text-xs leading-normal flex items-start gap-2.5 transition-all animate-bounce ${
              toast.type === 'critical'
                ? 'bg-red-50/90 dark:bg-red-950/80 backdrop-blur-md border-red-200 dark:border-red-900/50 text-red-850 dark:text-red-350'
                : toast.type === 'warning'
                ? 'bg-amber-50/90 dark:bg-amber-950/80 backdrop-blur-md border-amber-200 dark:border-amber-900/50 text-amber-800'
                : 'bg-emerald-50/90 dark:bg-emerald-950/80 backdrop-blur-md border-emerald-250 dark:border-emerald-900/55 text-emerald-850 dark:text-emerald-300'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-wider mb-0.5 text-[9px]">
                {toast.type === 'critical' ? 'Urgence Critique' : toast.type === 'warning' ? 'Avertissement' : 'Notification push'}
              </p>
              <p>{toast.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Global Application Nav Bar row */}
      <header className="sticky top-0 z-40 glass-nav h-16 flex items-center justify-between px-6 z-40">
        
        {/* Left burger toggle & branding */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="md:hidden p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 rounded-lg outline-none"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-[6px]">
            <span className="text-md sm:text-lg font-black font-display tracking-tight text-zinc-950 dark:text-zinc-50">MAMA</span>
            <span className="text-md sm:text-lg font-extrabold font-display tracking-tight text-red-600">HOLDING</span>
            <span className="text-[10px] font-mono tracking-widest text-zinc-400 font-bold ml-1 hidden sm:inline uppercase">
              PILOTAGE 2026
            </span>
          </div>
        </div>

        {/* Right sync controllers, Dark toggle & Active profile avatar */}
        <div className="flex items-center gap-3 sm:gap-4 text-xs z-10">
          
          {/* Reconnection syncing overlay status bar spinner */}
          {isSyncing && (
            <div className="flex items-center gap-1.5 text-zinc-500 text-[10px] font-mono animate-pulse">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Synchro en cours...</span>
            </div>
          )}

          {/* Sync Queue Badge indicator */}
          {!isOnline && syncQueue.length > 0 && (
            <span className="hidden sm:inline bg-amber-500 text-white font-black font-sans px-2 py-0.5 rounded text-[9px] uppercase">
              {syncQueue.length} offline
            </span>
          )}

          {/* Connection Mode Controller switch */}
          <button
            onClick={handleToggleConnection}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-medium transition-colors outline-none cursor-pointer ${
              isOnline
                ? 'bg-emerald-55/20 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-400 border-emerald-200/35 dark:border-emerald-900/40 hover:bg-emerald-100/35'
                : 'bg-amber-55/20 dark:bg-amber-950/30 text-amber-800 dark:text-amber-400 border-amber-200/35 dark:border-amber-900/40 hover:bg-amber-100/35 animate-pulse'
            }`}
          >
            {isOnline ? (
              <>
                <Cloud className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">Online synced</span>
              </>
            ) : (
              <>
                <CloudOff className="w-3.5 h-3.5 text-amber-500" />
                <span>Mode Offline</span>
              </>
            )}
          </button>

          {/* Dark Mode toggle icon */}
          <button
            onClick={handleToggleDark}
            className="p-2 hover:bg-zinc-200/50 dark:hover:bg-zinc-805 text-zinc-650 dark:text-zinc-350 rounded-lg transition-colors outline-none cursor-pointer"
            title="Changer de thème"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Active Profile panel */}
          <div className="flex items-center gap-2 border-l border-zinc-250/25 dark:border-zinc-850 pl-3 sm:pl-4">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-7 h-7 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
            />
            <div className="hidden lg:block text-left text-[11px]">
              <div className="font-semibold leading-none text-zinc-850 dark:text-zinc-50">{currentUser.name}</div>
              <div className="text-[10px] text-zinc-400 mt-1 uppercase font-semibold font-mono tracking-wider">
                {currentUser.role}
              </div>
            </div>

            {/* Logout trigger button */}
            <button
              onClick={handleLogout}
              className="p-1 px-1.5 rounded hover:bg-red-50/50 dark:hover:bg-red-950/20 text-zinc-400 hover:text-red-500 transition-colors ml-1"
              title="Se déconnecter"
            >
              <LogOut className="w-4 h-5" />
            </button>
          </div>

        </div>

      </header>

      {/* Main split dashboard view column with floating sidebar navigation */}
      <div className="flex-1 flex relative">
        
        {/* Dynamic Sidebar menu */}
        <aside
          className={`shrink-0 w-64 p-5 flex flex-col justify-between absolute md:static inset-y-0 left-0 z-35 transform transition-transform duration-250 glass-sidebar ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          {/* Sidebar Menu items and view triggers */}
          <div className="space-y-6">
            
            {/* Context title block */}
            <div className="px-1.5 py-1 text-left">
              <span className="text-[10px] uppercase font-bold text-zinc-400 font-mono tracking-wider block">
                Plan de Progrès
              </span>
              <span className="text-xs text-zinc-505 block mt-0.5 font-semibold">
                Tableau consolidé 2026
              </span>
            </div>

            {/* Buttons list */}
            <div className="space-y-1.5 font-sans text-xs">
              
              {/* Dashboard Tab */}
              <button
                onClick={() => {
                  setActiveTab('DASHBOARD');
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border outline-none cursor-pointer ${
                  activeTab === 'DASHBOARD'
                    ? 'bg-sky-500/15 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300 font-bold border-sky-500/25 dark:border-sky-400/20 shadow-xs'
                    : 'text-zinc-600 border-transparent hover:bg-white/40 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/20'
                }`}
              >
                <Compass className="w-4 h-4 shrink-0" />
                <span>Indicateurs Exécutifs</span>
              </button>

              {/* Progress Acts / Tasks Tab */}
              <button
                onClick={() => {
                  setActiveTab('PROJECTS');
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border outline-none cursor-pointer ${
                  activeTab === 'PROJECTS'
                    ? 'bg-sky-500/15 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300 font-bold border-sky-500/25 dark:border-sky-400/20 shadow-xs'
                    : 'text-zinc-600 border-transparent hover:bg-white/40 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/20'
                }`}
              >
                <ClipboardList className="w-4 h-4 shrink-0" />
                <span>Axes Stratégiques ({projects.length})</span>
              </button>

              {/* KPIs indicators Tab */}
              <button
                onClick={() => {
                  setActiveTab('KPIS');
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border outline-none cursor-pointer ${
                  activeTab === 'KPIS'
                    ? 'bg-sky-500/15 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300 font-bold border-sky-500/25 dark:border-sky-400/20 shadow-xs'
                    : 'text-zinc-600 border-transparent hover:bg-white/40 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/20'
                }`}
              >
                <AreaChart className="w-4 h-4 shrink-0" />
                <span>Performance & KPIs ({kpis.length})</span>
              </button>

              {/* Budgets Tab */}
              <button
                onClick={() => {
                  setActiveTab('BUDGET');
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border outline-none cursor-pointer ${
                  activeTab === 'BUDGET'
                    ? 'bg-sky-500/15 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300 font-bold border-sky-500/25 dark:border-sky-400/20 shadow-xs'
                    : 'text-zinc-600 border-transparent hover:bg-white/40 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/20'
                }`}
              >
                <Coins className="w-4 h-4 shrink-0" />
                <span>Budgets Projet</span>
              </button>

              {/* Risk Management Tab */}
              <button
                onClick={() => {
                  setActiveTab('RISKS');
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border outline-none cursor-pointer ${
                  activeTab === 'RISKS'
                    ? 'bg-sky-500/15 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300 font-bold border-sky-500/25 dark:border-sky-400/20 shadow-xs'
                    : 'text-zinc-600 border-transparent hover:bg-white/40 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/20'
                }`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Risques & Mitigations</span>
              </button>

              {/* Push System Settings Tab */}
              <button
                onClick={() => {
                  setActiveTab('ALERTS');
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all border outline-none cursor-pointer ${
                  activeTab === 'ALERTS'
                    ? 'bg-sky-500/15 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300 font-bold border-sky-500/25 dark:border-sky-400/20 shadow-xs'
                    : 'text-zinc-600 border-transparent hover:bg-white/40 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>Alertes Push</span>
                </div>
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="bg-red-500 text-white text-[9px] font-black font-sans px-1.5 py-0.5 rounded-full animate-pulse">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </button>

              {/* Automated executive reporting Tab */}
              <button
                onClick={() => {
                  setActiveTab('REPORT');
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border outline-none cursor-pointer ${
                  activeTab === 'REPORT'
                    ? 'bg-sky-500/15 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300 font-bold border-sky-500/25 dark:border-sky-400/20 shadow-xs'
                    : 'text-zinc-600 border-transparent hover:bg-white/40 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/20'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Automatisation Rapports</span>
              </button>

              {/* Google Workspace Cloud Sync Tab */}
              <button
                onClick={() => {
                  setActiveTab('GOOGLE_WS');
                  setIsSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border outline-none cursor-pointer ${
                  activeTab === 'GOOGLE_WS'
                    ? 'bg-indigo-500/15 text-indigo-800 dark:bg-indigo-400/10 dark:text-indigo-300 font-bold border-indigo-500/25 dark:border-indigo-400/20 shadow-xs'
                    : 'text-zinc-600 border-transparent hover:bg-white/40 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/20'
                }`}
              >
                <Cloud className="w-4 h-4 shrink-0 text-indigo-550" />
                <span>Services Google Cloud</span>
              </button>

              {/* Profile & Security Management Console Tab */}
              {hasAdminAccess && (
                <button
                  onClick={() => {
                    setActiveTab('ADMIN');
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all border outline-none cursor-pointer ${
                    activeTab === 'ADMIN'
                      ? 'bg-red-500/15 text-red-800 dark:bg-red-400/10 dark:text-red-300 font-bold border-red-500/25 dark:border-red-400/20 shadow-xs'
                      : 'text-zinc-600 border-transparent hover:bg-white/40 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/20'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 shrink-0 text-red-650" />
                  <span>Gestion Profils & Droits</span>
                </button>
              )}

            </div>

          </div>

          {/* Sidebar system details at bottom */}
          <div className="bg-zinc-50 dark:bg-zinc-800/40 rounded-xl p-4 text-[10px] text-zinc-505 dark:text-zinc-400 font-sans leading-relaxed border border-zinc-100/10">
            <span className="font-bold text-zinc-700 dark:text-zinc-200 block mb-1">
              STATUS ACCÈS SÉCURISÉ
            </span>
            Compte: <strong>{currentUser.username}</strong><br />
            Pôle d'action: <strong>{currentUser.pole}</strong><br />
            Axe: <strong>Lecture / Écriture</strong>
          </div>

        </aside>

        {/* Content canvas container */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-full">
          
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Routing view components */}
            {activeTab === 'DASHBOARD' && (
              /* DASHBOARD VIEW SECTION */
              <div className="space-y-6 font-sans">
                
                {/* Visual Section Intro with customizable layout toggler */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-semibold font-display tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                      <FolderOpen className="w-6 h-6 text-emerald-600" />
                      Tableau de bord de Plan de Progrès
                    </h2>
                    <p className="text-xs text-zinc-500 mt-1">
                      Vue consolidée décisionnelle intégrant la direction technique et le service informatique
                    </p>
                  </div>

                  {/* Dynamic widgets visibility customizer */}
                  <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-zinc-900 rounded-lg p-2 border border-zinc-100 dark:border-zinc-800 text-xs">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider pl-1 pr-2 border-r border-zinc-150 mr-1 shrink-0">
                      Personnaliser widgets:
                    </span>
                    <button
                      onClick={() => setVisibleWidgets(prev => ({ ...prev, stats: !prev.stats }))}
                      className={`px-2 py-1 rounded transition-colors ${visibleWidgets.stats ? 'bg-zinc-100 dark:bg-zinc-805 text-zinc-850 dark:text-zinc-50 font-bold' : 'text-zinc-400'}`}
                    >
                      Stats
                    </button>
                    <button
                      onClick={() => setVisibleWidgets(prev => ({ ...prev, kpiQuick: !prev.kpiQuick }))}
                      className={`px-2 py-1 rounded transition-colors ${visibleWidgets.kpiQuick ? 'bg-zinc-100 dark:bg-zinc-805 text-zinc-850 dark:text-zinc-50 font-bold' : 'text-zinc-400'}`}
                    >
                      KPIs
                    </button>
                    <button
                      onClick={() => setVisibleWidgets(prev => ({ ...prev, gantt: !prev.gantt }))}
                      className={`px-2 py-1 rounded transition-colors ${visibleWidgets.gantt ? 'bg-zinc-100 dark:bg-zinc-805 text-zinc-850 dark:text-zinc-50 font-bold' : 'text-zinc-400'}`}
                    >
                      Gantt
                    </button>
                    <button
                      onClick={() => setVisibleWidgets(prev => ({ ...prev, budget: !prev.budget }))}
                      className={`px-2 py-1 rounded transition-colors ${visibleWidgets.budget ? 'bg-zinc-100 dark:bg-zinc-805 text-zinc-850 dark:text-zinc-50 font-bold' : 'text-zinc-400'}`}
                    >
                      Budgets
                    </button>
                    <button
                      onClick={() => setVisibleWidgets(prev => ({ ...prev, risks: !prev.risks }))}
                      className={`px-2 py-1 rounded transition-colors ${visibleWidgets.risks ? 'bg-zinc-100 dark:bg-zinc-850 text-zinc-850 dark:text-zinc-50 font-bold' : 'text-zinc-400'}`}
                    >
                      Risques
                    </button>
                  </div>
                </div>

                {/* Aggregated Statistics metrics row - Widget stats */}
                {visibleWidgets.stats && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    
                    {/* Progress mean gauge */}
                    <div className="glass-card p-5 rounded-xl">
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block font-bold font-mono">
                        Avancement Moyen Global
                      </span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                          {avgProgress}%
                        </span>
                      </div>
                      <div className="w-full bg-zinc-200/55 dark:bg-zinc-800/40 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div style={{ width: `${avgProgress}%` }} className="h-full bg-emerald-500 rounded-full" />
                      </div>
                    </div>

                    {/* Active task/axis count */}
                    <div className="glass-card p-5 rounded-xl">
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block font-bold font-mono">
                        Axes en cours d'exécution
                      </span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-xl sm:text-2xl font-black text-zinc-905 dark:text-zinc-100 font-mono">
                          {activeProjectsCount}
                        </span>
                        <span className="text-[10px] text-zinc-405 font-medium">/ {projects.length}</span>
                      </div>
                      <p className="text-[9px] text-zinc-405 dark:text-zinc-400 mt-2">
                        Tâches actives qui progressent cette semaine
                      </p>
                    </div>

                    {/* Compliant KPIs count */}
                    <div className="glass-card p-5 rounded-xl">
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block font-bold font-mono">
                        Indicateurs Verts (OK)
                      </span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                          {compliantKPIsCount}
                        </span>
                        <span className="text-[10px] text-zinc-405 font-medium">/ {kpis.length}</span>
                      </div>
                      <p className="text-[9px] text-emerald-605 dark:text-emerald-400 mt-2">
                        Mesures répondant parfaitement aux cibles fixes
                      </p>
                    </div>

                    {/* Critical KPIs count */}
                    <div className="glass-card p-5 rounded-xl">
                      <span className="text-[10px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block font-bold font-mono">
                        En Alerte Rouge Critique
                      </span>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className={`text-xl sm:text-2xl font-black font-mono ${criticalKPIsCount > 0 ? 'text-red-500 animate-pulse' : 'text-zinc-800'}`}>
                          {criticalKPIsCount}
                        </span>
                        <span className="text-[10px] text-zinc-405 font-medium">/ {kpis.length}</span>
                      </div>
                      <p className="text-[9px] text-zinc-405 dark:text-zinc-400 mt-2">
                        Mesures sous le seuil d'alerte exigible
                      </p>
                    </div>

                  </div>
                )}

                {/* Global Monthly Calendar Planning */}
                <div className="my-6">
                  <GlobalCalendar projects={projects} />
                </div>

                {/* Quick KPIs Grid Summary - Widget kpiQuick */}
                {visibleWidgets.kpiQuick && (
                  <div className="glass-card rounded-2xl p-6">
                    <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono block mb-4">
                      Aperçu Rapide des Métriques Opérationnelles
                    </span>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                      {kpis.slice(0, 5).map(k => {
                        const isRefreshing = refreshingKpiId === k.id;
                        return (
                          <div key={k.id} className="p-3 bg-white/40 dark:bg-zinc-950/15 rounded-xl relative overflow-hidden flex flex-col justify-between border border-white/25 dark:border-white/5 group hover:border-sky-500/25 transition-all">
                            <div>
                              <div className="flex items-start justify-between gap-1">
                                <span className="text-[8px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider font-mono block max-w-[85px] truncate" title={k.indicator}>
                                  {k.indicator}
                                </span>
                                <span className={`w-2 h-2 rounded-full shrink-0 ${
                                  k.status === 'green' ? 'bg-emerald-500' : k.status === 'orange' ? 'bg-amber-500' : 'bg-red-500 animate-ping'
                                }`} />
                              </div>
                              <div className="flex items-baseline gap-0.5 mt-2">
                                <span className={`text-md font-extrabold font-mono text-zinc-800 dark:text-zinc-100 ${isRefreshing ? 'opacity-40 animate-pulse' : ''}`}>
                                  {k.currentValue}
                                </span>
                                <span className="text-[9px] text-zinc-400 font-mono">{k.unit}</span>
                              </div>
                            </div>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                simulateRefreshKPI(k.id);
                              }}
                              disabled={isRefreshing}
                              className="mt-3 py-1 px-1.5 text-[9px] font-bold text-zinc-550 hover:text-sky-600 dark:text-zinc-400 dark:hover:text-sky-300 bg-white/60 dark:bg-zinc-900/40 hover:bg-white dark:hover:bg-zinc-850/80 rounded-lg border border-zinc-200/45 dark:border-zinc-800/60 w-full flex items-center justify-center gap-1 transition-all cursor-pointer outline-none select-none disabled:opacity-40"
                              title="Simuler une requête de données temps réel"
                              id={`refresh-btn-${k.id}`}
                            >
                              <RefreshCw className={`w-2.5 h-2.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                              {isRefreshing ? 'Calcul...' : 'Actualiser KPI'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Gantt Chart Widget - Widget gantt */}
                {visibleWidgets.gantt && <GanttChart projects={projects} />}

                {/* Financial Budgets and Risks split widgets */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Budget card summary - Widget budget */}
                  {visibleWidgets.budget && (
                    <div className="glass-card rounded-2xl p-6 flex flex-col justify-between h-[360px]">
                      <div>
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-200/50 dark:border-zinc-800/55 mb-4">
                          <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
                            Budget estimatif par Pôle
                          </span>
                          <button onClick={() => setActiveTab('BUDGET')} className="text-xs text-zinc-550 hover:text-sky-600 dark:text-zinc-400 dark:hover:text-sky-400 outline-none cursor-pointer">
                            Examiner la feuille XLS
                          </button>
                        </div>
                        
                        {/* Financial progression-like lines summaries */}
                        <div className="space-y-4">
                          {/* IT Pole Budget */}
                          <div>
                            <div className="flex items-center justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300">
                              <span>Service Informatique (IT)</span>
                              <span className="font-mono">1,150,000 FCFA max</span>
                            </div>
                            <div className="w-full bg-zinc-200/40 dark:bg-zinc-800/30 h-2 mt-1.5 rounded-full overflow-hidden">
                              <div className="w-[55%] h-full bg-sky-500 rounded-full" />
                            </div>
                          </div>

                          {/* TECH Pole Budget */}
                          <div>
                            <div className="flex items-center justify-between text-xs font-medium text-zinc-700 dark:text-zinc-300">
                              <span>Département Technique (TECH)</span>
                              <span className="font-mono">3,150,050 FCFA max</span>
                            </div>
                            <div className="w-full bg-zinc-200/40 dark:bg-zinc-805 h-2 mt-1.5 rounded-full overflow-hidden">
                              <div className="w-[85%] h-full bg-emerald-600 rounded-full" />
                            </div>
                          </div>
                        </div>

                      </div>

                      {/* Summary total banner */}
                      <div className="bg-white/40 dark:bg-zinc-950/20 p-4 rounded-xl flex items-center justify-between border border-white/20 dark:border-white/5">
                        <div>
                          <span className="text-[9px] text-zinc-500 block uppercase tracking-wider font-bold">
                            Enveloppe de Secours
                          </span>
                          <span className="text-lg font-black font-mono text-zinc-850 dark:text-zinc-50">
                            4,300,000
                          </span>
                          <span className="text-[11px] text-zinc-400 font-mono ml-1">FCFA MAX</span>
                        </div>
                        <span className="text-xs text-zinc-500 dark:text-zinc-450 italic leading-snug font-sans max-w-[150px] text-right">
                          Estimations affinées sur 21 axes opérationnels.
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Risk Matrix overview - Widget risks */}
                  {visibleWidgets.risks && (
                    <div className="glass-card rounded-2xl p-6 overflow-hidden h-[360px] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between pb-3 border-b border-zinc-200/50 dark:border-zinc-800/55 mb-4">
                          <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono">
                            Cartographie de Crise
                          </span>
                          <button onClick={() => setActiveTab('RISKS')} className="text-xs text-zinc-505 hover:text-sky-600 dark:text-zinc-400 dark:hover:text-sky-400 outline-none cursor-pointer">
                            Détail de la cartographie
                          </button>
                        </div>
                        
                        <p className="text-xs text-zinc-500 leading-normal mb-4">
                          Surveillez en continu les contremesures et l'impact financier de nos risques critiques de livraison ou d'adoption.
                        </p>

                        <div className="space-y-1.5">
                          {risks.slice(0, 3).map(r => (
                            <div key={r.id} className="flex justify-between items-center bg-white/45 dark:bg-zinc-850/5 p-2 rounded-xl text-xs border border-white/10 dark:border-white/5">
                              <span className="truncate max-w-[240px] text-zinc-700 dark:text-zinc-350 font-medium">{r.risk}</span>
                              <span className="bg-red-100 dark:bg-red-950/50 text-red-705 dark:text-red-400 font-black font-mono px-1.5 py-0.5 rounded text-[9px]">
                                {r.criticality}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Mitige actions tip */}
                      <span className="text-[10px] text-zinc-400 italic font-sans block mt-2 text-center">
                        * Les risques majeurs incluent les sanctions contractuelles de transport.
                      </span>
                    </div>
                  )}
                </div>

              </div>
            )}

            {activeTab === 'PROJECTS' && (
              /* PROGRESS ACTIONS VIEW PANEL */
              <ProjectList
                projects={projects}
                onUpdateProject={handleUpdateProject}
                onAddProject={handleAddProject}
                interventions={interventions}
                onAddIntervention={handleAddIntervention}
                onDeleteIntervention={handleDeleteIntervention}
                currentUser={currentUser}
                triggerToast={triggerNotification}
              />
            )}

            {activeTab === 'KPIS' && (
              /* PERFORMANCE METRICS VIEW PANEL */
              <KPITracker
                kpis={kpis}
                onUpdateKPI={handleUpdateKPI}
                triggerToast={triggerNotification}
                onRefreshKPI={simulateRefreshKPI}
                refreshingKpiId={refreshingKpiId}
                currentUser={currentUser}
              />
            )}

            {activeTab === 'BUDGET' && (
              /* BUDGET FEEDS ESTIMATIVE VIEW PANEL */
              <BudgetEstimator
                projects={projects}
                actualExpenses={actualExpenses}
                onUpdateExpense={handleUpdateExpense}
                triggerToast={triggerNotification}
              />
            )}

            {activeTab === 'RISKS' && (
              /* CARTOGRAPHY RISK MATRIX VIEW PANEL */
              <RiskMatrix
                risks={risks}
                onAddRisk={handleAddRisk}
                onDeleteRisk={handleDeleteRisk}
              />
            )}

            {activeTab === 'ALERTS' && (
              /* REAL TIME TRIGGER ALERT SENSOR AND HISTORY */
              <AlertManager
                notifications={notifications}
                rules={rules}
                onAddRule={handleAddRule}
                onDeleteRule={handleDeleteRule}
                onToggleRule={handleToggleRule}
                onTriggerAlert={triggerNotification}
                onClearHistory={handleClearHistory}
                onMarkAllAsRead={handleMarkAllAsRead}
              />
            )}

            {activeTab === 'REPORT' && (
              /* AUTOMATED WEEKLY DIRECTIVE EXECUTIVE REPORTS WRITER */
              <ReportGenerator
                projects={projects}
                kpis={kpis}
                teamUsers={usersList}
                currentUser={currentUser}
                triggerToast={triggerNotification}
              />
            )}

            {activeTab === 'GOOGLE_WS' && (
              /* DIRECT SECURE GOOGLE CLOUD AND WORKSPACE SYNCHRONISED SERVICES */
              <GoogleWorkspace
                projects={projects}
                kpis={kpis}
                currentUser={currentUser}
                triggerNotification={triggerNotification}
              />
            )}

            {activeTab === 'ADMIN' && (
              /* ADMIN PROFILES AND SECURITIES DELEGATION MANAGER */
              <AdminHub
                currentUser={currentUser}
                usersList={usersList}
                onUpdateUsersList={handleUpdateUsersList}
                triggerNotification={triggerNotification}
              />
            )}

          </div>

        </main>

      </div>

      {/* Collapsible synchro terminal console drawer */}
      {isConsoleOpen && (
        <div className="h-44 bg-zinc-900 border-t border-zinc-800 flex flex-col font-mono text-zinc-100 relative z-30 select-none">
          <div className="bg-zinc-950 px-4 py-2 flex items-center justify-between text-xs border-b border-zinc-850">
            <span className="text-teal-400 font-bold flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-ping" />
              MAMA HOLDING CLOUD CONSOLIDATION ENGINE v1.12_STABLE
            </span>
            <button 
              type="button"
              onClick={() => setIsConsoleOpen(false)}
              className="text-zinc-400 hover:text-white font-black text-xs cursor-pointer"
            >
              [FERMER CONSOLE]
            </button>
          </div>
          <div className="flex-1 p-3.5 overflow-y-auto text-[10.5px] leading-relaxed space-y-1 select-text scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
            {syncLogs.length === 0 ? (
              <div className="text-zinc-500 italic block text-center mt-6">
                -- Console vide. Aucun événement de synchronisation récent consigné. --
              </div>
            ) : (
              syncLogs.map((log, lIdx) => (
                <div key={lIdx} className="hover:bg-zinc-800 px-2 py-1.5 rounded flex items-start gap-2 border-l border-indigo-500/20">
                  <span className="text-zinc-650 shrink-0 select-none">❯</span>
                  <span className="text-zinc-300 font-medium whitespace-pre-wrap">{log}</span>
                </div>
              ))
            )}
          </div>
          <div className="bg-zinc-950/85 px-4 py-1.5 flex items-center justify-between text-[9px] text-zinc-500 uppercase tracking-wider font-extrabold border-t border-zinc-850">
            <span>Moteur d'arbitrage distribué (Togo, Lomé HQ)</span>
            <span>Logs max: 15 entrées</span>
          </div>
        </div>
      )}

      {/* Sleek, interactive status bar */}
      <footer className="h-9 border-t border-zinc-200/60 dark:border-zinc-850 bg-white/75 dark:bg-zinc-950/70 backdrop-blur-md z-40 px-4 flex items-center justify-between text-[11px] font-mono select-none text-zinc-600 dark:text-zinc-400">
        <div className="flex items-center gap-3 truncate max-w-[60%] sm:max-w-[70%]">
          {/* Status Dot */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="relative flex h-2 w-2 shrink-0">
              {isOnline ? (
                isSyncing ? (
                  <>
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-450 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                  </>
                ) : (
                  <>
                    <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-emerald-450 opacity-40"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </>
                )
              ) : (
                <>
                  <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-amber-450 opacity-40"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </>
              )}
            </span>
            <span className="font-extrabold uppercase tracking-wider text-[10px]">
              {isOnline ? (isSyncing ? 'SYNCING...' : 'ONLINE') : 'OFFLINE'}
            </span>
          </div>

          <span className="text-zinc-300 dark:text-zinc-800 shrink-0">|</span>

          {/* Sync message */}
          <span className="text-zinc-500 dark:text-zinc-400 truncate hidden sm:inline" title={syncStatusMsg}>
            {syncStatusMsg}
          </span>

          <span className="text-zinc-300 dark:text-zinc-800 shrink-0 hidden sm:inline">|</span>

          {/* Sync Log Ticker */}
          <div className="truncate text-zinc-400 max-w-[280px] sm:max-w-[420px] italic flex items-center gap-1.5 truncate">
            <span className="text-indigo-500/85 font-black not-italic shrink-0">LOGS:</span>
            <span className="truncate">{syncLogs[0] || "Aucune transaction récente."}</span>
          </div>
        </div>

        {/* Right side information */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          {/* Sync Queue indicator */}
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px]">
            <span className="text-zinc-450 font-bold uppercase tracking-wider text-[9px]">Queue:</span>
            <span className={`px-1.5 py-0.5 rounded font-black ${
              syncQueue.length > 0 
                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 animate-pulse' 
                : 'bg-zinc-100 dark:bg-zinc-850 text-zinc-450'
            }`}>
              {syncQueue.length}
            </span>
          </div>

          <span className="text-zinc-300 dark:text-zinc-800">|</span>

          {/* Last Sync Timestamp */}
          <div className="hidden lg:flex items-center gap-1">
            <span className="text-zinc-455 text-[9px] uppercase tracking-wider font-bold">Sync:</span>
            <span className="font-bold text-zinc-700 dark:text-zinc-300">{lastSyncTime}</span>
          </div>

          {/* Mini console modal trigger toggle */}
          <button
            type="button"
            onClick={() => setIsConsoleOpen(!isConsoleOpen)}
            className={`p-1 px-1.5 rounded transition-colors uppercase font-mono font-black tracking-wider text-[9px] border hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer ${
              isConsoleOpen
                ? 'bg-indigo-55/20 border-indigo-200/50 text-indigo-650 dark:border-indigo-900/55 dark:text-indigo-400'
                : 'bg-zinc-50/50 border-zinc-200/50 dark:bg-zinc-900/50 dark:border-zinc-800 text-zinc-450'
            }`}
            title="Consulter les transmissions en arrière-plan"
          >
            Terminal
          </button>
        </div>
      </footer>

    </div>
  );
}
