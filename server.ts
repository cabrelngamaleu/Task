import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini API Client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Veuillez configurer GEMINI_API_KEY dans le panneau Settings > Secrets de Google AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST API endpoint: AI-powered action plan tracking and weekly report compilation
app.post('/api/report/generate', async (req, res) => {
  try {
    const { projects, kpis, focusArea, selectedRole } = req.body;

    const ai = getGeminiClient();

    // Prepare information structure to feed the context
    const projectsSummary = (projects || [])
      .map((p: any) => `- [${p.pole}] ${p.name} (Prg: ${p.progress}%, Statut: ${p.status}, Priorité: ${p.priority}, Responsable: ${p.responsible})`)
      .join('\n');

    const kpisSummary = (kpis || [])
      .map((k: any) => `- [${k.pole}] ${k.indicator}: ${k.currentValue}${k.unit} (Cible: ${k.target}, Responsable: ${k.responsible}, Statut: ${k.status})`)
      .join('\n');

    // Build systemic prompt
    const prompt = `Génère un rapport hebdomadaire d'avancement pour le patron (Administrateur Directeur Général de MAMA HOLDING S.A.) basé sur l'état d'avancement réel des projets et les indicateurs clés de performance (KPI) du Service Informatique et du Département Technique pour l'année 2026.

AVANCEMENT DES PROJETS:
${projectsSummary}

RÉSULTATS DE PERFORMANCE (KPIs):
${kpisSummary}

CONTEXTE PARTICULIER SOUHAITÉ:
${focusArea ? `- Zone d'attention principale: ${focusArea}` : '- Synthèse globale équilibrée.'}
${selectedRole ? `- Rapport compilé par ou sous la supervision de: ${selectedRole}` : ''}

Consignes de structure et de ton:
1. Ton officiel, professionnel, concis et analytique (digne d'un rapport de direction pour un Administrateur Directeur Général). Rédigé en français impeccable.
2. Structure du rapport en Markdown avec des émojis professionnels discrets:
   - 📊 **SYNTHÈSE EXÉCUTIVE**: Une vue d'ensemble du niveau d'avancement général du plan d'action (exprime-toi de manière chiffrée, par exemple le % moyen d'avancement du plan global).
   - ✅ **AVANCÉES MAJEURES DE LA SEMAINE**: Liste des réalisations marquantes (projets terminés ou ayant fait des progrès notables, ex: caméra solaires, réinstallation Sage Paie, etc.).
   - ⚠️ **POINTS DE BLOCAGE ET ALERTES CRITIQUES**: Souligne les risques, projets en retard, ou KPIs critiques (statut rouge/orange, ex: taux d'adoption TimeStamp bas, ou groupe 35 KVA non fonctionnel).
   - 🎯 **RECOMMANDATIONS STRATÉGIQUES ET PLAN D'ACTION IMMÉDIAT**: Fournis 3 à 4 actions concrètes et correctives à déployer dès la semaine prochaine pour rectifier le tir sur les KPIs défaillants ou débloquer les situations.
3. Rends le rapport percutant et axé sur l'aide à la décision stratégique rapide pour le Patron. Évite les détails trop verbeux ou techniques complexes inutiles.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });

    const reportText = response.text;
    res.json({ success: true, report: reportText });
  } catch (error: any) {
    console.error("Erreur lors de la génération du rapport:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Une erreur inconnue s'est produite."
    });
  }
});

// REST API endpoint: AI-powered user security compliance audit
app.post('/api/admin/audit-permissions', async (req, res) => {
  try {
    const { user, activePermissions } = req.body;
    if (!user) {
      return res.status(400).json({ success: false, error: "L'utilisateur à analyser est requis." });
    }

    const ai = getGeminiClient();

    const prompt = `Analyse la cohérence des droits d'accès de sécurité attribués à l'utilisateur ci-dessous par rapport à son pôle d'action technique et son poste au sein de MAMA HOLDING S.A. (Année 2026), et suggère des ajustements optimaux pour minimiser la surface d'attaque tout en garantissant son efficacité opérationnelle.

DÉTAILS DE L'UTILISATEUR:
- Identifiant de connexion (username): ${user.username}
- Nom complet: ${user.name}
- Poste / Fonction: ${user.role}
- Pôle rattaché: ${user.pole} (IT = Réseau, Télécoms, Sécurité & Informatique ; TECH = Génie civil, Solaire, Maintenance & Logistique ; ALL = Direction complète / Gouvernance administrative/générale)

CONFIGURATIONS DE PERMISSIONS ACTUELLE:
- Compilation/Automatisation de rapports IA (canAutomateReports): ${activePermissions?.canAutomateReports ? 'APPROUVÉ (Actif)' : 'RÉVOQUÉ (Inactif)'}
- Liaison Google Workspace (canSyncGoogle): ${activePermissions?.canSyncGoogle ? 'APPROUVÉ (Actif)' : 'RÉVOQUÉ (Inactif)'}
- Édition des Budgets & KPIs (canEditBudgetKPIs): ${activePermissions?.canEditBudgetKPIs ? 'APPROUVÉ (Actif)' : 'RÉVOQUÉ (Inactif)'}
- Cartographie des Risques (canManageRisks): ${activePermissions?.canManageRisks ? 'APPROUVÉ (Actif)' : 'RÉVOQUÉ (Inactif)'}
- Enregistrement d'interventions terrain (canManageInterventions): ${activePermissions?.canManageInterventions ? 'APPROUVÉ (Actif)' : 'RÉVOQUÉ (Inactif)'}

RÈGLES ET BONNES PRATIQUES DE SÉCURITÉ DE MAMA HOLDING S.A.:
1. La Direction Générale (username: 'gilles', poste: Administrateur Directeur Général) et le Chef de service informatique/IT (username: 'cabrel', poste: Chef de Service Informatique) détiennent de plein droit l'intégralité des privilèges de gouvernance. Leur score de cohérence actuel doit être au maximum (100) si tous leurs droits sont validés ou conseillés.
2. Tout profil qui n'est pas de la Direction (comme les assistants ou ingénieurs d'exécution) ne devrait normalementPAS pouvoir éditer les Budgets de la Holding ou automatiser des rapports stratégiques, SAUF si justifié.
3. Principe du moindre privilège : limiter les habilitations aux seuls besoins métiers du pôle de rattachement. Les ingénieurs ou techniciens du pôle "TECH" n'ont normalement pas besoin de synchroniser les services Google Workspace Cloud de l'entreprise (canSyncGoogle) ni de cartographier les risques transverses de l'entreprise, mais ils doivent impérativement conserver l'enregistrement d'interventions terrain (canManageInterventions).
4. Un utilisateur d'un pôle "IT" a besoin de canSyncGoogle pour gérer notre infrastructure interconnectée d'entreprise, mais n'a pas forcément besoin de canManageRisks ou canEditBudgetKPIs s'il n'est pas chef.

Génère une réponse d'analyse de sécurité d'un contrôleur de sécurité (RSSI) au format JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            coherenceScore: { 
              type: 'INTEGER', 
              description: "Score de cohérence globale de 0 à 100 fondé sur la logique du profil et des rôles." 
            },
            status: { 
              type: 'STRING', 
              description: "Statut de vulnérabilité : 'Optimal (Sécurisé)', 'Ajustements requis', 'Sur-privilégié (Risque élevé)', ou 'Sous-privilégié'." 
            },
            analysis: { 
              type: 'STRING', 
              description: "Explication claire et synthétique en français (2-3 phrases) analysant le profil au regard de son pôle d'action." 
            },
            risksIdentified: { 
              type: 'ARRAY', 
              items: { type: 'STRING' }, 
              description: "Liste des risques, sur-privilèges ou lacunes identifiées dans la configuration actuelle." 
            },
            suggestedPermissions: {
              type: 'OBJECT',
              properties: {
                canAutomateReports: { type: 'BOOLEAN' },
                canSyncGoogle: { type: 'BOOLEAN' },
                canEditBudgetKPIs: { type: 'BOOLEAN' },
                canManageRisks: { type: 'BOOLEAN' },
                canManageInterventions: { type: 'BOOLEAN' },
              },
              required: ["canAutomateReports", "canSyncGoogle", "canEditBudgetKPIs", "canManageRisks", "canManageInterventions"]
            },
            explanationOfSuggestions: { 
              type: 'STRING', 
              description: "Justification succincte en français des actions préconisées pour restaurer un niveau de conformité optimal." 
            },
          },
          required: ["coherenceScore", "status", "analysis", "risksIdentified", "suggestedPermissions", "explanationOfSuggestions"],
        }
      }
    });

    const resultText = response.text;
    res.json({ success: true, result: JSON.parse(resultText) });
  } catch (error: any) {
    console.error("Erreur lors de l'audit de sécurité des droits:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Une erreur inconnue s'est produite."
    });
  }
});

// Serve static assets or mount Vite in development
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Démarrage du middleware de développement Vite...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Mode Production : Service des fichiers statiques...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Serveur MaMa Holding démarré sur http://localhost:${PORT}`);
  });
}

setupServer();
