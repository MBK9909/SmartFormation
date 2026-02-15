# Exemples de Requêtes API

## Headers Requis

Toutes les requêtes authentifiées doivent inclure:
```
Authorization: Bearer <votre_token_jwt>
Content-Type: application/json
```

## 🔐 Authentification

### 1. Inscription
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword@123",
    "firstName": "Jean",
    "lastName": "Dupont",
    "company": "Tech Corp"
  }'
```

**Réponse:**
```json
{
  "success": true,
  "message": "Utilisateur créé avec succès",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "firstName": "Jean",
      "lastName": "Dupont",
      "role": "TECHNICIEN"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Connexion
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin@12345"
  }'
```

**Réponse:**
```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "user": {
      "id": 1,
      "email": "admin@example.com",
      "firstName": "Admin",
      "lastName": "User",
      "role": "ADMIN"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 3. Récupérer le Profil
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. Mettre à Jour le Profil
```bash
curl -X PUT http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Jean",
    "lastName": "Dupont",
    "company": "New Company",
    "avatarUrl": "https://example.com/avatar.jpg"
  }'
```

## 📚 Formations

### 1. Créer une Formation
```bash
curl -X POST http://localhost:5000/api/formations \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "React Avancé",
    "description": "Maîtrisez les patterns avancés de React",
    "category": "Programmation",
    "level": "ADVANCED",
    "duration": 40,
    "coverImage": "https://example.com/react.jpg"
  }'
```

### 2. Récupérer Toutes les Formations
```bash
curl -X GET "http://localhost:5000/api/formations?published=true&category=Programmation&level=INTERMEDIATE&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. Récupérer une Formation
```bash
curl -X GET http://localhost:5000/api/formations/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. Mettre à Jour une Formation
```bash
curl -X PUT http://localhost:5000/api/formations/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "React Avancé - Édition 2024",
    "description": "Version mise à jour de la formation",
    "duration": 45
  }'
```

### 5. Publier une Formation
```bash
curl -X POST http://localhost:5000/api/formations/1/publish \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 6. S'inscrire à une Formation
```bash
curl -X POST http://localhost:5000/api/formations/1/enroll \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 7. Récupérer Mes Formations
```bash
curl -X GET http://localhost:5000/api/formations/user/my-formations \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📖 Modules

### 1. Créer un Module
```bash
curl -X POST http://localhost:5000/api/modules \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Hooks React",
    "description": "Comprendre et utiliser les hooks React",
    "content": "# Hooks React\n\nLes hooks permettent...",
    "videoUrl": "https://example.com/hooks.mp4",
    "order": 1,
    "duration": 20,
    "formationId": 1
  }'
```

### 2. Récupérer les Modules d'une Formation
```bash
curl -X GET http://localhost:5000/api/modules/formation/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. Récupérer un Module
```bash
curl -X GET http://localhost:5000/api/modules/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. Marquer un Module Complété
```bash
curl -X POST http://localhost:5000/api/modules/1/complete \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "progressionId": 5
  }'
```

## 📝 Quiz

### 1. Créer un Quiz
```bash
curl -X POST http://localhost:5000/api/quizzes \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Quiz Hooks React",
    "description": "Testez vos connaissances sur les hooks",
    "moduleId": 1,
    "status": "PUBLISHED",
    "passingScore": 70,
    "timeLimit": 1800
  }'
```

### 2. Ajouter une Question
```bash
curl -X POST http://localhost:5000/api/quizzes/1/questions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Quel hook permet de gérer l'\''état?",
    "type": "MULTIPLE_CHOICE",
    "order": 1,
    "points": 5,
    "options": [
      {"text": "useState", "isCorrect": true},
      {"text": "useCallback", "isCorrect": false},
      {"text": "useEffect", "isCorrect": false},
      {"text": "useContext", "isCorrect": false}
    ]
  }'
```

### 3. Récupérer un Quiz
```bash
curl -X GET http://localhost:5000/api/quizzes/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. Soumettre un Quiz
```bash
curl -X POST http://localhost:5000/api/quizzes/1/submit \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "answers": [
      {
        "questionId": 1,
        "selectedOptionId": 1
      },
      {
        "questionId": 2,
        "selectedOptionId": 3
      }
    ],
    "timeSpent": 600
  }'
```

**Réponse:**
```json
{
  "success": true,
  "message": "Quiz soumis avec succès",
  "data": {
    "passed": true,
    "score": 10,
    "maxScore": 10,
    "percentage": 100,
    "details": {...}
  }
}
```

### 5. Récupérer les Résultats
```bash
curl -X GET http://localhost:5000/api/quizzes/1/results \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 6. Récupérer le Meilleur Score
```bash
curl -X GET http://localhost:5000/api/quizzes/1/best-score \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📊 Analytics

### 1. Statistiques Globales
```bash
curl -X GET http://localhost:5000/api/stats/global \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**Réponse:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 10,
    "totalFormations": 5,
    "totalEnrollments": 20,
    "completedEnrollments": 8,
    "completionRate": "40.00",
    "averageScore": "75.50"
  }
}
```

### 2. Statistiques Formation
```bash
curl -X GET http://localhost:5000/api/stats/formations/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. Mes Statistiques
```bash
curl -X GET http://localhost:5000/api/stats/user/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse:**
```json
{
  "success": true,
  "data": {
    "userId": 5,
    "firstName": "Jean",
    "lastName": "Dupont",
    "role": "TECHNICIEN",
    "totalEnrolled": 3,
    "totalCompleted": 1,
    "completionRate": "33.33",
    "averageScore": 82.5,
    "averageProgress": 60,
    "courses": [...]
  }
}
```

### 4. Générer Recommandations
```bash
curl -X POST http://localhost:5000/api/stats/recommendations/generate \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 5
  }'
```

### 5. Récupérer Mes Recommandations
```bash
curl -X GET http://localhost:5000/api/stats/recommendations/my \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Réponse:**
```json
{
  "success": true,
  "data": [
    {
      "type": "reinforcement",
      "reason": "Vous avez obtenu des scores faibles...",
      "moduleIds": [1, 2],
      "priority": "high"
    },
    {
      "type": "new_course",
      "reason": "Découvrez de nouvelles formations...",
      "formations": [...],
      "priority": "medium"
    }
  ]
}
```

## 🔄 Exemples Frontend (Axios)

```javascript
// Exemple avec le client API configuré dans frontend/src/services/

// Login
import authService from './services/authService';

const result = await authService.login('admin@example.com', 'Admin@12345');
console.log(result.token);

// Récupérer les formations
import formationService from './services/formationService';

const formations = await formationService.getAllFormations({
  published: true,
  category: 'Programmation',
  page: 1,
  limit: 10
});

// S'inscrire à une formation
await formationService.enrollFormation(1);

// Soumettre un quiz
import quizService from './services/quizService';

const result = await quizService.submitQuizResponse(1, answers, 600);
console.log(`Score: ${result.percentage}%`);
```

## 🚨 Codes d'Erreur

| Code | Signification |
|------|---------------|
| 200 | Succès |
| 201 | Créé |
| 400 | Validation échouée |
| 401 | Non authentifié |
| 403 | Accès refusé |
| 404 | Non trouvé |
| 409 | Conflit (email existe) |
| 500 | Erreur serveur |

---

**Note:** Remplacez `YOUR_TOKEN` par votre véritable JWT token obtenu après login.
