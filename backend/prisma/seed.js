// Seed script pour initialiser la base de données avec des données de test
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const { PrismaClient } = require('@prisma/client');
const { hashPassword } = require('../src/services/authService');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Démarrage du seed...');

  // Créer des utilisateurs
  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: await hashPassword('Admin@12345'),
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
    },
  });

  const formateur = await prisma.user.create({
    data: {
      email: 'formateur@example.com',
      password: await hashPassword('Formateur@12345'),
      firstName: 'Jean',
      lastName: 'Formateur',
      role: 'FORMATEUR',
    },
  });

  const technicien1 = await prisma.user.create({
    data: {
      email: 'technicien1@example.com',
      password: await hashPassword('Tech@12345'),
      firstName: 'Pierre',
      lastName: 'Technicien',
      role: 'TECHNICIEN',
      company: 'Tech Corp',
    },
  });

  const technicien2 = await prisma.user.create({
    data: {
      email: 'technicien2@example.com',
      password: await hashPassword('Tech@12345'),
      firstName: 'Marie',
      lastName: 'Dupont',
      role: 'TECHNICIEN',
      company: 'Tech Corp',
    },
  });

  console.log('✓ Utilisateurs créés');

  // Créer une formation
  const formation1 = await prisma.formation.create({
    data: {
      title: 'JavaScript Avancé',
      description: 'Apprenez les concepts avancés de JavaScript incluant async/await, promesses et closures',
      category: 'Programmation',
      level: 'INTERMEDIATE',
      duration: 40,
      published: true,
      createdById: formateur.id,
      statistics: {
        create: {},
      },
    },
  });

  const formation2 = await prisma.formation.create({
    data: {
      title: 'PostgreSQL pour Développeurs',
      description: 'Maîtrisez les bases de données PostgreSQL avec exemples pratiques',
      category: 'Bases de Données',
      level: 'BEGINNER',
      duration: 30,
      published: true,
      createdById: formateur.id,
      statistics: {
        create: {},
      },
    },
  });

  console.log('✓ Formations créées');

  // Créer des modules
  const module1 = await prisma.module.create({
    data: {
      title: 'Introduction aux Promesses',
      description: 'Comprendre les promesses et la programmation asynchrone en JavaScript',
      content: `# Introduction aux Promesses JavaScript

## Qu'est-ce qu'une Promesse ?

Une **Promesse** (Promise) est un objet qui représente la complétion ou l'échec éventuel d'une opération asynchrone. Elle permet de gérer du code asynchrone de manière plus lisible qu'avec des callbacks.

## Les trois états d'une Promesse

Une promesse peut être dans l'un des trois états suivants :

1. **Pending (En attente)** : L'état initial, ni résolue ni rejetée.
2. **Fulfilled (Résolue)** : L'opération s'est terminée avec succès.
3. **Rejected (Rejetée)** : L'opération a échoué.

## Créer une Promesse

\`\`\`javascript
const maPromesse = new Promise((resolve, reject) => {
  // Simulation d'une opération asynchrone
  setTimeout(() => {
    const succes = true;
    if (succes) {
      resolve("Opération réussie !");
    } else {
      reject("Une erreur s'est produite");
    }
  }, 2000);
});
\`\`\`

## Utiliser .then() et .catch()

\`\`\`javascript
maPromesse
  .then((resultat) => {
    console.log("Succès :", resultat);
  })
  .catch((erreur) => {
    console.error("Erreur :", erreur);
  })
  .finally(() => {
    console.log("Opération terminée");
  });
\`\`\`

## Chaîner les Promesses

L'un des avantages majeurs des promesses est le **chaînage** :

\`\`\`javascript
fetch('https://api.exemple.com/utilisateurs')
  .then(response => response.json())
  .then(data => {
    console.log("Utilisateurs :", data);
    return fetch(\`https://api.exemple.com/utilisateurs/\${data[0].id}\`);
  })
  .then(response => response.json())
  .then(utilisateur => {
    console.log("Premier utilisateur :", utilisateur);
  })
  .catch(erreur => {
    console.error("Erreur dans la chaîne :", erreur);
  });
\`\`\`

## Promise.all() — Exécuter en parallèle

\`\`\`javascript
const promesse1 = fetch('/api/users');
const promesse2 = fetch('/api/products');
const promesse3 = fetch('/api/orders');

Promise.all([promesse1, promesse2, promesse3])
  .then(([users, products, orders]) => {
    console.log("Toutes les données chargées !");
  })
  .catch(erreur => {
    console.error("Au moins une requête a échoué");
  });
\`\`\`

## Points clés à retenir

- Les promesses évitent le « callback hell »
- Elles rendent le code asynchrone plus lisible
- \`.then()\` gère le succès, \`.catch()\` gère l'erreur
- \`Promise.all()\` attend que toutes les promesses se résolvent
- \`Promise.race()\` retourne le résultat de la première promesse résolue`,
      videoUrl: 'https://www.youtube.com/watch?v=RvYYCGs45L4',
      order: 1,
      duration: 25,
      formationId: formation1.id,
    },
  });

  const module2 = await prisma.module.create({
    data: {
      title: 'Async/Await en profondeur',
      description: 'Maîtrisez la syntaxe moderne pour gérer les opérations asynchrones',
      content: `# Async/Await en JavaScript

## Introduction

**async/await** est une syntaxe introduite dans ES2017 (ES8) qui permet d'écrire du code asynchrone de manière synchrone. C'est du « sucre syntaxique » basé sur les Promesses.

## La fonction async

Le mot-clé \`async\` devant une fonction indique qu'elle retournera toujours une Promesse :

\`\`\`javascript
async function saluer() {
  return "Bonjour !";
}

// Équivalent à :
function saluer() {
  return Promise.resolve("Bonjour !");
}
\`\`\`

## Le mot-clé await

\`await\` met en pause l'exécution de la fonction \`async\` jusqu'à ce que la Promesse soit résolue :

\`\`\`javascript
async function chargerUtilisateur(id) {
  const response = await fetch(\`/api/utilisateurs/\${id}\`);
  const utilisateur = await response.json();
  return utilisateur;
}
\`\`\`

## Gestion des erreurs avec try/catch

\`\`\`javascript
async function chargerDonnees() {
  try {
    const response = await fetch('/api/donnees');
    
    if (!response.ok) {
      throw new Error(\`Erreur HTTP : \${response.status}\`);
    }
    
    const donnees = await response.json();
    console.log("Données reçues :", donnees);
    return donnees;
    
  } catch (erreur) {
    console.error("Erreur lors du chargement :", erreur.message);
    throw erreur; // Re-lancer si nécessaire
  } finally {
    console.log("Chargement terminé");
  }
}
\`\`\`

## Exécution parallèle avec async/await

⚠️ **Erreur courante** — Exécution séquentielle involontaire :

\`\`\`javascript
// ❌ Mauvais : séquentiel (lent)
async function chargerTout() {
  const users = await fetch('/api/users');
  const posts = await fetch('/api/posts');   // attend users d'abord !
  const comments = await fetch('/api/comments');
}

// ✅ Bon : parallèle (rapide)
async function chargerTout() {
  const [users, posts, comments] = await Promise.all([
    fetch('/api/users'),
    fetch('/api/posts'),
    fetch('/api/comments'),
  ]);
}
\`\`\`

## Boucles avec async/await

\`\`\`javascript
// Traitement séquentiel (un par un)
async function traiterSequentiel(urls) {
  for (const url of urls) {
    const response = await fetch(url);
    const data = await response.json();
    console.log(data);
  }
}

// Traitement parallèle
async function traiterParallele(urls) {
  const promesses = urls.map(url => fetch(url).then(r => r.json()));
  const resultats = await Promise.all(promesses);
  return resultats;
}
\`\`\`

## Cas pratique : Service API complet

\`\`\`javascript
class ApiService {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async request(endpoint, options = {}) {
    try {
      const response = await fetch(\`\${this.baseUrl}\${endpoint}\`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
      });

      if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
      return await response.json();
    } catch (erreur) {
      console.error(\`Erreur API [\${endpoint}]:\`, erreur);
      throw erreur;
    }
  }

  async get(endpoint) {
    return this.request(endpoint);
  }

  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}
\`\`\`

## Points clés à retenir

- \`async\` transforme une fonction pour qu'elle retourne une Promesse
- \`await\` attend la résolution d'une Promesse
- Toujours utiliser \`try/catch\` pour gérer les erreurs
- Utiliser \`Promise.all()\` pour paralléliser
- Ne jamais utiliser \`await\` dans une boucle si les opérations sont indépendantes`,
      videoUrl: 'https://www.youtube.com/watch?v=vn3tm0quoqE',
      order: 2,
      duration: 30,
      formationId: formation1.id,
    },
  });

  const module3 = await prisma.module.create({
    data: {
      title: 'Concepts Fondamentaux de PostgreSQL',
      description: 'Comprendre les bases de données relationnelles avec PostgreSQL',
      content: `# PostgreSQL — Concepts Fondamentaux

## Qu'est-ce que PostgreSQL ?

**PostgreSQL** (ou Postgres) est un système de gestion de base de données relationnelle (SGBDR) open source, puissant et reconnu pour sa fiabilité, sa robustesse et ses performances.

## Installation et connexion

\`\`\`bash
# Connexion à une base de données
psql -h localhost -U mon_utilisateur -d ma_base

# Ou avec une URL de connexion
psql postgresql://utilisateur:motdepasse@localhost:5432/ma_base
\`\`\`

## Créer une base de données et des tables

\`\`\`sql
-- Créer une base de données
CREATE DATABASE formation_db;

-- Se connecter à la base
\\c formation_db

-- Créer une table utilisateurs
CREATE TABLE utilisateurs (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  age INTEGER CHECK (age >= 18),
  date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Créer une table commandes avec clé étrangère
CREATE TABLE commandes (
  id SERIAL PRIMARY KEY,
  utilisateur_id INTEGER REFERENCES utilisateurs(id) ON DELETE CASCADE,
  produit VARCHAR(200) NOT NULL,
  montant DECIMAL(10, 2) NOT NULL,
  date_commande TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

## Opérations CRUD

### INSERT — Insérer des données

\`\`\`sql
INSERT INTO utilisateurs (nom, email, age)
VALUES ('Jean Dupont', 'jean@example.com', 30);

-- Insertion multiple
INSERT INTO utilisateurs (nom, email, age) VALUES
  ('Marie Martin', 'marie@example.com', 25),
  ('Pierre Durand', 'pierre@example.com', 35);
\`\`\`

### SELECT — Lire des données

\`\`\`sql
-- Tous les utilisateurs
SELECT * FROM utilisateurs;

-- Filtrer avec WHERE
SELECT nom, email FROM utilisateurs WHERE age > 25;

-- Trier les résultats
SELECT * FROM utilisateurs ORDER BY nom ASC;

-- Limiter les résultats
SELECT * FROM utilisateurs LIMIT 10 OFFSET 20;
\`\`\`

### UPDATE — Modifier des données

\`\`\`sql
UPDATE utilisateurs
SET age = 31, nom = 'Jean D.'
WHERE email = 'jean@example.com';
\`\`\`

### DELETE — Supprimer des données

\`\`\`sql
DELETE FROM utilisateurs WHERE id = 5;
\`\`\`

## Les jointures (JOIN)

\`\`\`sql
-- INNER JOIN : utilisateurs avec commandes
SELECT u.nom, c.produit, c.montant
FROM utilisateurs u
INNER JOIN commandes c ON u.id = c.utilisateur_id;

-- LEFT JOIN : tous les utilisateurs, même sans commande
SELECT u.nom, COALESCE(SUM(c.montant), 0) AS total
FROM utilisateurs u
LEFT JOIN commandes c ON u.id = c.utilisateur_id
GROUP BY u.nom;
\`\`\`

## Index et performances

\`\`\`sql
-- Créer un index pour accélérer les recherches
CREATE INDEX idx_utilisateurs_email ON utilisateurs(email);

-- Index composite
CREATE INDEX idx_commandes_user_date
ON commandes(utilisateur_id, date_commande DESC);
\`\`\`

## Points clés à retenir

- PostgreSQL est un SGBDR open source puissant
- Les tables sont liées par des clés étrangères (REFERENCES)
- CRUD = Create (INSERT), Read (SELECT), Update (UPDATE), Delete (DELETE)
- Les JOIN permettent de combiner les données de plusieurs tables
- Les INDEX améliorent les performances de recherche`,
      videoUrl: 'https://www.youtube.com/watch?v=qw--VYLpxG4',
      order: 1,
      duration: 35,
      formationId: formation2.id,
    },
  });

  const module4 = await prisma.module.create({
    data: {
      title: 'Requêtes avancées en PostgreSQL',
      description: 'Sous-requêtes, fonctions d\'agrégation, vues et transactions',
      content: `# Requêtes avancées en PostgreSQL

## Fonctions d'agrégation

Les fonctions d'agrégation permettent de calculer des valeurs sur un ensemble de lignes :

\`\`\`sql
-- Compter le nombre d'utilisateurs
SELECT COUNT(*) AS total_utilisateurs FROM utilisateurs;

-- Moyenne d'âge
SELECT AVG(age) AS age_moyen FROM utilisateurs;

-- Somme des commandes par utilisateur
SELECT utilisateur_id, SUM(montant) AS total_depense
FROM commandes
GROUP BY utilisateur_id
HAVING SUM(montant) > 100;
\`\`\`

## Sous-requêtes

\`\`\`sql
-- Utilisateurs ayant passé au moins une commande
SELECT * FROM utilisateurs
WHERE id IN (SELECT DISTINCT utilisateur_id FROM commandes);

-- Commandes supérieures à la moyenne
SELECT * FROM commandes
WHERE montant > (SELECT AVG(montant) FROM commandes);
\`\`\`

## Les Vues (Views)

Une vue est une requête stockée qui se comporte comme une table virtuelle :

\`\`\`sql
CREATE VIEW vue_resume_commandes AS
SELECT
  u.nom,
  u.email,
  COUNT(c.id) AS nb_commandes,
  COALESCE(SUM(c.montant), 0) AS total_depense,
  MAX(c.date_commande) AS derniere_commande
FROM utilisateurs u
LEFT JOIN commandes c ON u.id = c.utilisateur_id
GROUP BY u.id, u.nom, u.email;

-- Utiliser la vue
SELECT * FROM vue_resume_commandes WHERE nb_commandes > 5;
\`\`\`

## Les Transactions

Les transactions garantissent l'intégrité des données (ACID) :

\`\`\`sql
BEGIN;

UPDATE comptes SET solde = solde - 100 WHERE id = 1;
UPDATE comptes SET solde = solde + 100 WHERE id = 2;

-- Si tout est OK
COMMIT;

-- En cas d'erreur
ROLLBACK;
\`\`\`

## Common Table Expressions (CTE)

\`\`\`sql
WITH top_clients AS (
  SELECT utilisateur_id, SUM(montant) AS total
  FROM commandes
  GROUP BY utilisateur_id
  ORDER BY total DESC
  LIMIT 10
)
SELECT u.nom, t.total
FROM top_clients t
JOIN utilisateurs u ON u.id = t.utilisateur_id;
\`\`\`

## Points clés à retenir

- Les fonctions d'agrégation (COUNT, SUM, AVG, MIN, MAX) résument les données
- GROUP BY + HAVING filtre les groupes
- Les sous-requêtes permettent d'imbriquer des requêtes
- Les vues simplifient les requêtes complexes
- Les transactions assurent la cohérence des données
- Les CTE rendent les requêtes complexes lisibles`,
      videoUrl: 'https://www.youtube.com/watch?v=lnfrcUdQ_F0',
      order: 2,
      duration: 30,
      formationId: formation2.id,
    },
  });

  console.log('✓ Modules créés');

  // Créer des quiz
  const quiz1 = await prisma.quiz.create({
    data: {
      title: 'Quiz Promesses',
      description: 'Testez vos connaissances sur les promesses',
      moduleId: module1.id,
      status: 'PUBLISHED',
      passingScore: 70,
    },
  });

  const quiz2 = await prisma.quiz.create({
    data: {
      title: 'Quiz Async/Await',
      description: 'Testez vos connaissances sur async/await',
      moduleId: module2.id,
      status: 'PUBLISHED',
      passingScore: 70,
    },
  });

  console.log('✓ Quiz créés');

  // Créer des questions
  const question1 = await prisma.question.create({
    data: {
      quizId: quiz1.id,
      text: 'Qu\'est-ce qu\'une promesse en JavaScript?',
      type: 'MULTIPLE_CHOICE',
      order: 1,
      points: 5,
      options: {
        createMany: {
          data: [
            { text: 'Une fonction qui retourne une valeur', isCorrect: false, order: 0 },
            { text: 'Un objet représentant l\'exécution finale d\'une opération asynchrone', isCorrect: true, order: 1 },
            { text: 'Une boucle', isCorrect: false, order: 2 },
            { text: 'Une variable globale', isCorrect: false, order: 3 },
          ],
        },
      },
    },
  });

  const question2 = await prisma.question.create({
    data: {
      quizId: quiz1.id,
      text: 'Vrai ou Faux: Une promesse peut être dans 3 états différents',
      type: 'TRUE_FALSE',
      order: 2,
      points: 5,
      options: {
        createMany: {
          data: [
            { text: 'Vrai', isCorrect: true, order: 0 },
            { text: 'Faux', isCorrect: false, order: 1 },
          ],
        },
      },
    },
  });

  console.log('✓ Questions créées');

  // Créer des progressions utilisateur
  const progression1 = await prisma.progression.create({
    data: {
      userId: technicien1.id,
      formationId: formation1.id,
      progress: 50,
      status: 'IN_PROGRESS',
      modules: {
        createMany: {
          data: [
            {
              moduleId: module1.id,
              completed: true,
              completedAt: new Date(),
            },
            {
              moduleId: module2.id,
              completed: false,
            },
          ],
        },
      },
    },
  });

  const progression2 = await prisma.progression.create({
    data: {
      userId: technicien2.id,
      formationId: formation2.id,
      progress: 100,
      status: 'COMPLETED',
      modules: {
        createMany: {
          data: [
            {
              moduleId: module3.id,
              completed: true,
              completedAt: new Date(),
            },
            {
              moduleId: module4.id,
              completed: true,
              completedAt: new Date(),
            },
          ],
        },
      },
    },
  });

  console.log('✓ Progressions créées');

  // Créer des réponses de quiz
  const quizResponse1 = await prisma.quizResponse.create({
    data: {
      quizId: quiz1.id,
      userId: technicien1.id,
      score: 8,
      maxScore: 10,
      percentage: 80,
      passed: true,
      completedAt: new Date(),
      answers: {
        createMany: {
          data: [
            {
              questionId: question1.id,
              selectedOptionId: 0,
            },
          ],
        },
      },
    },
  });

  console.log('✓ Réponses de quiz créées');

  console.log('✅ Seed complété avec succès!');
  console.log('\n📝 Identifiants de test:');
  console.log('Admin:');
  console.log('  Email: admin@example.com');
  console.log('  Password: Admin@12345');
  console.log('\nFormateur:');
  console.log('  Email: formateur@example.com');
  console.log('  Password: Formateur@12345');
  console.log('\nTechnicien:');
  console.log('  Email: technicien1@example.com');
  console.log('  Password: Tech@12345');
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
