export type Priority = 'Critique' | 'Haute' | 'Moyenne';
export type ProjectStatus = 'À démarrer' | 'En cours' | 'Récurrent' | 'Terminé';
export type Pole = 'IT' | 'TECH';

export interface StepEvidence {
  comment?: string;
  fileName?: string;
  fileSize?: string;
  location?: {
    latitude: number;
    longitude: number;
    siteName?: string;
    accuracy?: number;
  };
  updatedAt?: string;
}

export interface Project {
  id: string;
  num: number;
  name: string;
  description: string;
  steps: string[];
  deliverables: string;
  responsible: string;
  period: string;
  priority: Priority;
  status: ProjectStatus;
  progress: number; // 0 - 100
  pole: Pole;
  budgetMin: number; // in FCFA
  budgetMax: number; // in FCFA
  comment?: string;
  checkedSteps?: number[];
  stepEvidence?: Record<number, StepEvidence>;
}

export interface KPI {
  id: string;
  category: string;
  indicator: string;
  definition: string;
  target: string;
  frequency: string;
  responsible: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  pole: Pole | 'PILOTAGE';
  status: 'green' | 'orange' | 'red';
  updatedAt?: string;
}

export interface Risk {
  id: string;
  num: number;
  risk: string;
  probability: 'Faible' | 'Moyenne' | 'Élevée';
  impact: 'Faible' | 'Moyenne' | 'Élevée';
  criticality: 'Faible' | 'Moyenne' | 'Élevée' | 'Critique';
  mitigation: string;
}

export interface UserPermissions {
  canAutomateReports: boolean;
  canSyncGoogle: boolean;
  canEditBudgetKPIs: boolean;
  canManageRisks: boolean;
  canManageInterventions: boolean;
}

export interface UserRole {
  username: string;
  name: string;
  role: string;
  pole: Pole | 'ALL';
  avatar: string;
  password?: string;
  permissions?: UserPermissions;
}

export interface AlertNotification {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'critical';
  read: boolean;
  projectName?: string;
  kpiName?: string;
}

export interface SyncItem {
  type: 'PROJECT' | 'KPI';
  action: 'UPDATE' | 'CREATE';
  id: string;
  data: any;
  timestamp: string;
}

export interface NotificationRule {
  id: string;
  name: string;
  metricType: 'PROJECT_STATUS' | 'KPI_ALERT' | 'BUDGET_OVERRUN';
  condition: string;
  active: boolean;
}

export interface Intervention {
  id: string;
  projectId: string;
  author: string;
  role: string;
  comment: string;
  category: 'Fiche d\'intervention' | 'Devis' | 'Rapport technique' | 'Autre';
  fileName?: string;
  fileSize?: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    siteName?: string;
  };
  timestamp: string;
}

