// Seed script pour ajouter la formation n8n avec modules et quiz
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedN8n() {
  console.log('🌱 Ajout de la formation n8n…');

  // Trouver un formateur ou admin existant pour l'auteur
  let creator = await prisma.user.findFirst({
    where: { role: { in: ['ADMIN', 'FORMATEUR'] } },
  });

  if (!creator) {
    console.error('❌ Aucun admin ou formateur trouvé. Lancez le seed principal d\'abord.');
    return;
  }

  console.log(`✓ Création par: ${creator.firstName} ${creator.lastName} (${creator.role})`);

  // ── Formation n8n ──
  const formation = await prisma.formation.create({
    data: {
      title: 'n8n — Automatisation No-Code',
      description: 'Apprenez à automatiser vos workflows avec n8n, la plateforme open-source d\'automatisation. De l\'installation aux intégrations avancées avec des API, bases de données et services tiers.',
      category: 'DevOps',
      level: 'BEGINNER',
      duration: 25,
      published: true,
      createdById: creator.id,
      statistics: {
        create: {},
      },
    },
  });

  console.log(`✓ Formation créée: ${formation.title} (id: ${formation.id})`);

  // ── Module 1 : Introduction à n8n ──
  const module1 = await prisma.module.create({
    data: {
      title: 'Introduction à n8n',
      description: 'Découvrir n8n, son architecture et son installation',
      order: 1,
      duration: 30,
      formationId: formation.id,
      videoUrl: 'https://www.youtube.com/watch?v=1MwSoB0gnM4',
      content: `# Introduction à n8n

## Qu'est-ce que n8n ?

**n8n** (prononcé "n-eight-n") est une plateforme d'automatisation de workflows **open-source** et **auto-hébergeable**. Elle permet de connecter des applications et des services entre eux sans écrire de code (ou avec du code si besoin).

## Pourquoi utiliser n8n ?

- **Open-source** : Code source disponible, communauté active
- **Auto-hébergeable** : Vos données restent chez vous
- **+400 intégrations** : Google, Slack, GitHub, bases de données, API REST…
- **Interface visuelle** : Glisser-déposer pour créer des workflows
- **Flexible** : Nœuds de code JavaScript/Python pour les cas complexes

## Architecture de n8n

n8n fonctionne selon un modèle de **nœuds** (nodes) connectés entre eux :

1. **Trigger nodes** : Déclenchent le workflow (webhook, cron, événement)
2. **Action nodes** : Exécutent une action (envoyer un email, créer un enregistrement)
3. **Flow nodes** : Contrôlent le flux (IF, Switch, Merge, Loop)

\`\`\`
[Trigger] → [Action 1] → [IF condition] → [Action 2a]
                                        → [Action 2b]
\`\`\`

## Installation

### Avec Docker (recommandé)

\`\`\`bash
docker run -it --rm \\
  --name n8n \\
  -p 5678:5678 \\
  -v n8n_data:/home/node/.n8n \\
  n8nio/n8n
\`\`\`

### Avec npm

\`\`\`bash
npm install n8n -g
n8n start
\`\`\`

### Avec Docker Compose

\`\`\`yaml
version: '3'
services:
  n8n:
    image: n8nio/n8n
    ports:
      - "5678:5678"
    volumes:
      - n8n_data:/home/node/.n8n
    environment:
      - N8N_BASIC_AUTH_ACTIVE=true
      - N8N_BASIC_AUTH_USER=admin
      - N8N_BASIC_AUTH_PASSWORD=password
volumes:
  n8n_data:
\`\`\`

Après le lancement, accédez à **http://localhost:5678** pour ouvrir l'éditeur de workflows.

## Interface de n8n

L'interface se compose de :

- **Canvas** : Zone centrale pour construire le workflow
- **Node panel** : Liste des nœuds disponibles (à gauche)
- **Execution panel** : Historique des exécutions (en bas)
- **Settings** : Configuration du workflow (en haut à droite)

## Premier workflow : Hello World

1. Cliquez sur **+** pour ajouter un nœud
2. Choisissez **Schedule Trigger** (déclenchement par cron)
3. Ajoutez un nœud **Set** pour définir des données
4. Ajoutez un nœud **Send Email** ou **HTTP Request**
5. Connectez les nœuds et exécutez

## Points clés

- n8n est gratuit et open-source
- Il peut être auto-hébergé ou utilisé en cloud (n8n.cloud)
- Les workflows sont des suites de nœuds connectés
- Chaque nœud a des entrées et des sorties de données JSON`,
    },
  });

  // ── Module 2 : Créer des workflows de base ──
  const module2 = await prisma.module.create({
    data: {
      title: 'Créer des workflows de base',
      description: 'Construire vos premiers workflows avec les nœuds essentiels',
      order: 2,
      duration: 40,
      formationId: formation.id,
      videoUrl: 'https://www.youtube.com/watch?v=1MwSoB0gnM4',
      content: `# Créer des workflows de base avec n8n

## Les types de nœuds

### 1. Nœuds Trigger (déclencheurs)

Les triggers sont les points de départ d'un workflow :

- **Schedule Trigger** : Exécution planifiée (cron)
- **Webhook** : Réception d'une requête HTTP
- **Email Trigger** : Réception d'un email
- **Polling** : Vérification périodique d'une source

### 2. Nœuds d'action

Ils exécutent des opérations :

- **HTTP Request** : Appels API REST
- **Send Email** : Envoi d'emails
- **Google Sheets** : Lecture/écriture dans des feuilles de calcul
- **Slack** : Envoi de messages
- **Database** : Requêtes SQL (PostgreSQL, MySQL, etc.)

### 3. Nœuds de flux

Ils contrôlent la logique :

- **IF** : Condition (si/sinon)
- **Switch** : Aiguillage multi-conditions
- **Merge** : Fusion de branches
- **Loop Over Items** : Itération sur une liste
- **Wait** : Pause temporisée

## Exemple pratique : Notification Slack automatique

\`\`\`
[Schedule Trigger] → [HTTP Request (API météo)] → [IF pluie?]
                                                    → Oui → [Slack "Prends un parapluie !"]
                                                    → Non → [Slack "Beau temps ☀️"]
\`\`\`

### Étape par étape

1. **Schedule Trigger** : Tous les matins à 7h
2. **HTTP Request** : GET https://api.openweathermap.org/data/2.5/weather?q=Paris
3. **IF** : Vérifier si \`weather[0].main\` contient "Rain"
4. **Slack** : Envoyer le message approprié

## Manipulation des données

### Expressions n8n

n8n utilise des expressions pour accéder aux données :

\`\`\`javascript
// Accéder aux données du nœud précédent
{{ $json.email }}

// Accéder à un nœud spécifique
{{ $node["HTTP Request"].json.data.name }}

// Fonctions utilitaires
{{ $now.toISO() }}
{{ $json.price * 1.2 }}
\`\`\`

### Le nœud Code

Pour des transformations complexes, utilisez le nœud **Code** :

\`\`\`javascript
// Transformer les données
const items = $input.all();
const result = items.map(item => ({
  json: {
    fullName: \`\${item.json.firstName} \${item.json.lastName}\`,
    email: item.json.email.toLowerCase(),
    isActive: item.json.status === 'active',
  }
}));
return result;
\`\`\`

## Gestion des erreurs

n8n propose plusieurs mécanismes :

- **Error Trigger** : Capturer les erreurs globales
- **Continue on Fail** : Ignorer les erreurs d'un nœud
- **Retry on Fail** : Réessayer automatiquement
- **Error Workflow** : Workflow dédié au traitement des erreurs

## Bonnes pratiques

1. **Nommez vos nœuds** clairement
2. **Testez étape par étape** avec le bouton Execute
3. **Utilisez des variables d'environnement** pour les clés API
4. **Documentez** vos workflows avec des notes
5. **Sauvegardez** régulièrement (export JSON)`,
    },
  });

  // ── Module 3 : Intégrations avancées ──
  const module3 = await prisma.module.create({
    data: {
      title: 'Intégrations avancées et API',
      description: 'Connecter n8n à des API, bases de données et services cloud',
      order: 3,
      duration: 45,
      formationId: formation.id,
      content: `# Intégrations avancées avec n8n

## Connexion aux API REST

### Configuration HTTP Request

Le nœud **HTTP Request** est le plus polyvalent :

\`\`\`
Méthode : GET / POST / PUT / DELETE
URL : https://api.example.com/data
Authentication : Bearer Token / Basic Auth / OAuth2
Headers : Content-Type: application/json
Body : JSON, Form Data, Binary
\`\`\`

### Authentification OAuth2

n8n supporte OAuth2 pour de nombreux services :

1. Allez dans **Settings > Credentials**
2. Créez un nouveau credential OAuth2
3. Renseignez Client ID, Client Secret, scopes
4. Autorisez l'accès

### Pagination automatique

Pour les API paginées, utilisez la boucle :

\`\`\`
[HTTP Request (page 1)] → [IF "hasMore"] → [Loop] → [HTTP Request (page N)]
                                          → Non → [Merge tous les résultats]
\`\`\`

## Connexion aux bases de données

### PostgreSQL

\`\`\`sql
-- Nœud PostgreSQL
SELECT * FROM users WHERE created_at > '2024-01-01'
ORDER BY created_at DESC
LIMIT 100;
\`\`\`

### MongoDB

\`\`\`javascript
// Nœud MongoDB - Find
{
  "collection": "orders",
  "query": { "status": "pending" },
  "sort": { "createdAt": -1 },
  "limit": 50
}
\`\`\`

## Webhooks

### Créer un webhook

1. Ajoutez un nœud **Webhook**
2. Configurez la méthode (GET/POST)
3. n8n génère une URL unique
4. Utilisez cette URL dans votre application

### Exemple : Webhook + traitement

\`\`\`
[Webhook POST /new-order] → [Validate Data] → [Insert DB] → [Send Email] → [Respond "OK"]
\`\`\`

## Workflows avancés

### Sub-workflows

Appelez un workflow depuis un autre :

\`\`\`
[Trigger] → [Execute Workflow (sub)] → [Process Result]
\`\`\`

### Workflows asynchrones

Pour les traitements longs :

\`\`\`
[Webhook] → [Respond immediately] → [Long Process] → [Callback]
\`\`\`

## Déploiement en production

### Variables d'environnement importantes

\`\`\`bash
N8N_HOST=your-domain.com
N8N_PORT=5678
N8N_PROTOCOL=https
N8N_ENCRYPTION_KEY=your-secret-key
EXECUTIONS_DATA_PRUNE=true
EXECUTIONS_DATA_MAX_AGE=168  # heures
\`\`\`

### Monitoring

- Activez les logs : \`N8N_LOG_LEVEL=info\`
- Utilisez le Error Workflow pour les alertes
- Surveillez les exécutions dans l'historique`,
    },
  });

  // ── Module 4 : Cas pratiques ──
  const module4 = await prisma.module.create({
    data: {
      title: 'Cas pratiques et projets',
      description: 'Réaliser des projets concrets d\'automatisation avec n8n',
      order: 4,
      duration: 50,
      formationId: formation.id,
      content: `# Cas pratiques n8n

## Projet 1 : Synchronisation CRM → Google Sheets

### Objectif
Synchroniser automatiquement les nouveaux contacts d'un CRM vers Google Sheets.

### Workflow

\`\`\`
[Schedule (toutes les heures)]
  → [HTTP Request (GET /api/contacts?since=lastRun)]
  → [Loop Over Items]
    → [Google Sheets (Append Row)]
  → [Slack (Rapport: X contacts ajoutés)]
\`\`\`

## Projet 2 : Bot de monitoring de site web

### Objectif
Vérifier la disponibilité d'un site et alerter en cas de panne.

### Workflow

\`\`\`
[Schedule (toutes les 5 min)]
  → [HTTP Request (GET https://monsite.com)]
  → [IF status !== 200]
    → Erreur → [Slack #alerts "🔴 Site DOWN!"]
              → [Email admin]
    → OK → [No Operation]
\`\`\`

## Projet 3 : Pipeline de données automatisé

### Objectif
Collecter des données de plusieurs sources et générer un rapport.

### Workflow

\`\`\`
[Schedule (chaque lundi 8h)]
  → [Parallel]
    → [HTTP Request (API ventes)]
    → [PostgreSQL (stats utilisateurs)]
    → [Google Analytics (trafic)]
  → [Merge (combine)]
  → [Code (transformer & calculer)]
  → [Google Sheets (rapport hebdo)]
  → [Email (envoyer aux managers)]
\`\`\`

## Projet 4 : Automatisation DevOps

### Objectif
Automatiser le déploiement et les notifications.

### Workflow

\`\`\`
[Webhook (GitHub Push)]
  → [IF branch === "main"]
    → Oui → [SSH (pull & restart)]
            → [Slack "✅ Déployé!"]
    → Non → [Slack "📝 Push sur branch feature"]
\`\`\`

## Conseils pour vos propres projets

1. **Commencez simple** : Un trigger + 2-3 actions
2. **Testez en développement** avant la production
3. **Gérez les erreurs** dès le départ
4. **Documentez** chaque workflow
5. **Versionnez** vos workflows (export JSON → Git)`,
    },
  });

  console.log('✓ 4 modules créés');

  // ── Quiz 1 : Module 1 — Introduction ──
  const quiz1 = await prisma.quiz.create({
    data: {
      title: 'Quiz — Introduction à n8n',
      description: 'Testez vos connaissances sur les bases de n8n',
      moduleId: module1.id,
      status: 'PUBLISHED',
      passingScore: 60,
      timeLimit: 600,
    },
  });

  // Questions quiz 1
  const q1_questions = [
    {
      text: 'Que signifie n8n ?',
      order: 1,
      points: 5,
      options: [
        { text: 'Node 8 Network', isCorrect: false, order: 0 },
        { text: 'Nodemation (automatisation)', isCorrect: true, order: 1 },
        { text: 'New 8 Nodes', isCorrect: false, order: 2 },
        { text: 'Net 8 Nexus', isCorrect: false, order: 3 },
      ],
    },
    {
      text: 'n8n est une plateforme propriétaire payante.',
      order: 2,
      points: 5,
      type: 'TRUE_FALSE',
      options: [
        { text: 'Vrai', isCorrect: false, order: 0 },
        { text: 'Faux', isCorrect: true, order: 1 },
      ],
    },
    {
      text: 'Quel port par défaut utilise n8n ?',
      order: 3,
      points: 5,
      options: [
        { text: '3000', isCorrect: false, order: 0 },
        { text: '8080', isCorrect: false, order: 1 },
        { text: '5678', isCorrect: true, order: 2 },
        { text: '4200', isCorrect: false, order: 3 },
      ],
    },
    {
      text: 'Quel type de nœud déclenche un workflow ?',
      order: 4,
      points: 5,
      options: [
        { text: 'Action node', isCorrect: false, order: 0 },
        { text: 'Trigger node', isCorrect: true, order: 1 },
        { text: 'Flow node', isCorrect: false, order: 2 },
        { text: 'Output node', isCorrect: false, order: 3 },
      ],
    },
    {
      text: 'Comment installer n8n avec Docker ?',
      order: 5,
      points: 5,
      options: [
        { text: 'docker run n8nio/n8n', isCorrect: true, order: 0 },
        { text: 'docker pull n8n && docker start', isCorrect: false, order: 1 },
        { text: 'docker install n8n', isCorrect: false, order: 2 },
        { text: 'docker-compose n8n up', isCorrect: false, order: 3 },
      ],
    },
  ];

  for (const q of q1_questions) {
    await prisma.question.create({
      data: {
        quizId: quiz1.id,
        text: q.text,
        type: q.type || 'MULTIPLE_CHOICE',
        order: q.order,
        points: q.points,
        options: {
          createMany: { data: q.options },
        },
      },
    });
  }

  console.log(`✓ Quiz 1 créé: ${quiz1.title} (${q1_questions.length} questions)`);

  // ── Quiz 2 : Module 2 — Workflows de base ──
  const quiz2 = await prisma.quiz.create({
    data: {
      title: 'Quiz — Workflows n8n',
      description: 'Vérifiez votre compréhension des workflows et nœuds n8n',
      moduleId: module2.id,
      status: 'PUBLISHED',
      passingScore: 60,
      timeLimit: 600,
    },
  });

  const q2_questions = [
    {
      text: 'Quel nœud permet de faire un appel API REST dans n8n ?',
      order: 1,
      points: 5,
      options: [
        { text: 'API Call', isCorrect: false, order: 0 },
        { text: 'HTTP Request', isCorrect: true, order: 1 },
        { text: 'REST Node', isCorrect: false, order: 2 },
        { text: 'Fetch Data', isCorrect: false, order: 3 },
      ],
    },
    {
      text: 'Quel nœud permet de créer une condition si/sinon ?',
      order: 2,
      points: 5,
      options: [
        { text: 'Switch', isCorrect: false, order: 0 },
        { text: 'IF', isCorrect: true, order: 1 },
        { text: 'Condition', isCorrect: false, order: 2 },
        { text: 'Filter', isCorrect: false, order: 3 },
      ],
    },
    {
      text: 'Quelle expression permet d\'accéder aux données du nœud précédent ?',
      order: 3,
      points: 5,
      options: [
        { text: '{{ $data.field }}', isCorrect: false, order: 0 },
        { text: '{{ $json.field }}', isCorrect: true, order: 1 },
        { text: '{{ $input.field }}', isCorrect: false, order: 2 },
        { text: '{{ $prev.field }}', isCorrect: false, order: 3 },
      ],
    },
    {
      text: 'Le nœud Code dans n8n supporte uniquement JavaScript.',
      order: 4,
      points: 5,
      type: 'TRUE_FALSE',
      options: [
        { text: 'Vrai', isCorrect: false, order: 0 },
        { text: 'Faux', isCorrect: true, order: 1 },
      ],
    },
    {
      text: 'Quel mécanisme n8n propose pour gérer les erreurs ?',
      order: 5,
      points: 5,
      options: [
        { text: 'Try/Catch node', isCorrect: false, order: 0 },
        { text: 'Error Trigger + Continue/Retry on Fail', isCorrect: true, order: 1 },
        { text: 'Debug node', isCorrect: false, order: 2 },
        { text: 'Log node', isCorrect: false, order: 3 },
      ],
    },
  ];

  for (const q of q2_questions) {
    await prisma.question.create({
      data: {
        quizId: quiz2.id,
        text: q.text,
        type: q.type || 'MULTIPLE_CHOICE',
        order: q.order,
        points: q.points,
        options: {
          createMany: { data: q.options },
        },
      },
    });
  }

  console.log(`✓ Quiz 2 créé: ${quiz2.title} (${q2_questions.length} questions)`);

  console.log('\n✅ Formation n8n ajoutée avec succès !');
  console.log(`   Formation ID: ${formation.id}`);
  console.log(`   Modules: ${module1.id}, ${module2.id}, ${module3.id}, ${module4.id}`);
  console.log(`   Quiz: ${quiz1.id}, ${quiz2.id}`);
}

seedN8n()
  .catch((e) => {
    console.error('❌ Erreur:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
