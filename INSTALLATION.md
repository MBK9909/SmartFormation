# Guide d'Installation Détaillé

## 🎯 Prérequis Absolus

- **Node.js** v16 ou supérieur ([Télécharger](https://nodejs.org/))
- **npm** v8 ou supérieur (inclus avec Node.js)
- **PostgreSQL** v12+ OU compte **Neon** (PostgreSQL cloud gratuit)
- **Git** (optionnel mais recommandé)

## 📦 Installation Complète

### Étape 1: Cloner/Télécharger le Projet

```bash
# Si vous avez Git
git clone <url-du-repo>
cd Projet0

# Ou télécharger et décompresser manuellement
```

### Étape 2: Configuration PostgreSQL

#### Option A: Neon (Recommandé pour développement)

1. Créer compte gratuit: [neon.tech](https://neon.tech)
2. Créer un projet PostgreSQL
3. Copier la connection string
4. La passer en `DATABASE_URL` dans `.env`

```
DATABASE_URL="postgresql://user:password@host.neon.tech/dbname?sslmode=require"
```

#### Option B: PostgreSQL Local

```bash
# Windows/MacOS/Linux
# Installer PostgreSQL depuis postgresql.org

# Créer une base de données
createdb plateforme_formation

# Connection string:
DATABASE_URL="postgresql://postgres:password@localhost:5432/plateforme_formation"
```

### Étape 3: Configuration Backend

```bash
# Aller dans le dossier backend
cd backend

# Copier le fichier d'exemple
cp .env.example .env

# Éditer .env avec vos paramètres
# DATABASE_URL=votre_url
# JWT_SECRET=your-super-secret-key-min-32-chars
# PORT=5000
# CLIENT_URL=http://localhost:3000
```

### Étape 4: Installer les dépendances Backend

```bash
npm install
```

### Étape 5: Migrer la Base de Données

```bash
# Créer les tables
npm run migrate

# Remplir les données de test
npm run seed
```

Vous verrez:
```
✓ Utilisateurs créés
✓ Formations créées
✓ Modules créés
✓ Quiz créés
✓ Questions créées
✓ Progressions créées
✓ Réponses de quiz créées
✅ Seed complété avec succès!
```

### Étape 6: Lancer le Backend

```bash
npm run dev
```

Vous verrez:
```
✓ Serveur lancé sur le port 5000
✓ Environnement: development
✓ URL: http://localhost:5000
✓ Client: http://localhost:3000
```

### Étape 7: Configuration Frontend

Ouvrir un **nouveau terminal**:

```bash
# Aller dans le dossier frontend (depuis la racine)
cd frontend

# Copier le fichier d'exemple
cp .env.example .env

# Le contenu par défaut devrait suffire:
# REACT_APP_API_URL=http://localhost:5000/api
```

### Étape 8: Installer les dépendances Frontend

```bash
npm install
```

### Étape 9: Lancer l'Application Frontend

```bash
npm start
```

Votre navigateur devrait s'ouvrir automatiquement sur `http://localhost:3000`

## ✅ Vérifier que tout fonctionne

1. **Vérifier le Backend:**
   - Aller sur http://localhost:5000/api/health
   - Vous devez voir: `{"success":true,"message":"Serveur en ligne"}`

2. **Vérifier le Frontend:**
   - Aller sur http://localhost:3000
   - Vous devez voir la page de connexion

3. **Se connecter:**
   - Email: `admin@example.com`
   - Password: `Admin@12345`
   - Cliquer sur "Connexion"

4. **Voir les formations:**
   - Vous devez être redirigé vers `/formations`
   - Vous devez voir "JavaScript Avancé" et "PostgreSQL pour Développeurs"

## 🎮 Exploration

### Comme Admin
- Accès au Dashboard Admin
- Voir toutes les statistiques
- Gérer toutes les formations

### Comme Formateur
- Créer des formations
- Ajouter des modules et quiz
- Voir les statistiques des formations

### Comme Technicien
- S'inscrire aux formations
- Suivre les modules
- Faire les quiz
- Voir les recommandations

## 🔧 Commandes Utiles

### Backend
```bash
cd backend

npm run dev              # Démarrer en développement
npm run migrate          # Créer/appliquer migrations
npm run seed            # Charger données de test
npm run studio          # Ouvrir Prisma Studio
npm start               # Démarrer en production
```

### Frontend
```bash
cd frontend

npm start               # Démarrer en développement
npm run build           # Construire pour production
npm test               # Lancer les tests
```

## 🐛 Troubleshooting

### Erreur: "Can't find module 'bcrypt'"
```bash
cd backend
npm install
```

### Erreur: "EADDRINUSE" port 5000
```bash
# Le port 5000 est déjà utilisé
# Changer dans .env: PORT=5001
# Ou tuer le processus existant
```

### Erreur: "Connection refused" PostgreSQL
```bash
# Vérifier DATABASE_URL dans .env
# Vérifier que PostgreSQL est lancé
# Sur Linux: sudo systemctl start postgresql
# Sur Mac: brew services start postgresql
# Sur Windows: Services > PostgreSQL > Démarrer
```

### Erreur: "CORS error" Frontend
```bash
# Dans backend/.env, vérifier:
CLIENT_URL=http://localhost:3000
# Puis redémarrer le backend
```

### Erreur: "Token invalide"
```bash
# Supprimer le token du localStorage
# F12 > Application > Local Storage > Supprimer token
# Vous reconnecter
```

## 📚 Ressources Utiles

- [Express.js Docs](https://expressjs.com/)
- [Prisma Docs](https://www.prisma.io/docs/)
- [React Docs](https://react.dev/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [JWT Info](https://jwt.io/)

## 🎓 Prochaines Étapes

1. Explorez les pages admin/formateur/technicien
2. Créez une formation de test
3. Ajoutez des modules et quiz
4. Testez le système de recommandations
5. Consultez les statistiques

## 💡 Tips

- Les mots de passe doivent: min 8 chars, 1 majuscule, 1 minuscule, 1 chiffre
- Les erreurs détaillées s'affichent dans la console du navigateur et du serveur
- Utilisez Prisma Studio (`npm run studio`) pour voir/modifier les données en direct

---

**Besoin d'aide?** Consultez le README.md principal pour plus de détails sur l'architecture et l'API.
