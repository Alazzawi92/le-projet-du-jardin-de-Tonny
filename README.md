# Le Jardin de Tonnay

Plateforme full-stack de gestion multi-rôles pour un réseau de magasins, avec:
- **Backend** Node.js/Express + MySQL
- **Frontend** React + Vite
- **Auth JWT** (ADMIN / VENDEUR / MAGASIN)
- **Forgot/Reset password** via email SMTP

---

## 1) Structure du projet

```text
jardin-co/
├─ .github/workflows/ci.yml
├─ backend/
│  ├─ database/
│  │  ├─ schema.sql
│  │  ├─ seed.sql
│  │  └─ migrations/
│  ├─ scripts/
│  ├─ src/
│  ├─ .env
│  └─ .env.example
└─ frontend/
   ├─ src/
   └─ ...
```

---

## 2) Fonctionnalités principales

### Authentification
- Connexion par email/mot de passe
- Profil connecté (`/api/auth/me`)
- Mot de passe oublié / réinitialisation

### Rôle ADMIN
- Gestion utilisateurs (CRUD + désactivation + suppression définitive)
- Gestion magasins (CRUD + désactivation + suppression définitive)
- Création d’un compte MAGASIN pour un store
- Gestion produits (CRUD + désactivation + suppression définitive)

### Rôle VENDEUR
- Consultation des produits actifs
- Consultation des magasins actifs
- Gestion catalogue d’un magasin (prix, quantité, actif)
- Consultation historique de stock d’un magasin

### Rôle MAGASIN
- Consultation de son catalogue
- Saisie des stocks journaliers
- Consultation des stocks par date

---

## 3) Prérequis

- **Node.js** 20+ (22 recommandé)
- **npm**
- **MySQL/MariaDB**
- (Optionnel mais recommandé) compte SMTP pour les emails de reset

---

## 4) Installation rapide

### 4.1 Cloner et installer les dépendances

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 4.2 Config backend

Copier le modèle:

```bash
cd backend
copy .env.example .env
```

Configurer ensuite les variables dans `backend/.env`.

### 4.3 Initialiser la base de données

Option A (scripts SQL):
- Exécuter `backend/database/schema.sql`
- Exécuter `backend/database/seed.sql`

Option B (scripts npm selon environnement):
- Windows: `npm run db:reset:win`
- Linux/macOS: `npm run db:reset:linux`

> Si la table `password_resets` manque ou que les types diffèrent, exécuter:
>
> `npm run db:migrate:password-reset`

### 4.4 Lancer l’application

Terminal 1:

```bash
cd backend
npm run dev
```

Terminal 2:

```bash
cd frontend
npm run dev
```

- Frontend: `http://localhost:5173` (ou port Vite disponible)
- Backend: `http://localhost:5000`

---

## 5) Variables d’environnement backend (`backend/.env`)

Exemple complet:

```dotenv
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=jardins_tonny

JWT_SECRET=change-this-secret
JWT_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=10

PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
FRONTEND_URL=http://localhost:5173

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
MAIL_FROM=

PASSWORD_RESET_EXPIRES_MIN=30

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

---

## 6) SMTP (Gmail) pour le reset password

1. Activer la validation en 2 étapes sur Google
2. Générer un **App Password**
3. Renseigner dans `.env`:
   - `SMTP_USER` = adresse Gmail
   - `SMTP_PASS` = app password (16 caractères)
   - `MAIL_FROM` = adresse Gmail
4. Tester la config:

```bash
cd backend
npm run smtp:test
```

---

## 7) Comptes seed de test

Le fichier `backend/database/seed.sql` fournit des comptes de base.

Exemples initiaux:
- `admin@jardins.local` / `Admin123!`
- `vendeur@jardins.local` / `Vendeur123!`
- `magasin@jardins.local` / `Magasin123!`

---

## 8) API backend (résumé)

Base URL: `http://localhost:5000/api`

### Auth
- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`

### Admin users
- `GET /admin/users`
- `GET /admin/users/:id`
- `POST /admin/users`
- `PUT /admin/users/:id`
- `DELETE /admin/users/:id`
- `DELETE /admin/users/:id/permanent`

### Admin stores
- `GET /admin/stores`
- `GET /admin/stores/:id`
- `POST /admin/stores`
- `PUT /admin/stores/:id`
- `POST /admin/stores/:id/account`
- `DELETE /admin/stores/:id`
- `DELETE /admin/stores/:id/permanent`

### Admin products
- `GET /admin/products`
- `GET /admin/products/:id`
- `POST /admin/products`
- `PUT /admin/products/:id`
- `DELETE /admin/products/:id`
- `DELETE /admin/products/:id/permanent`

### Vendeur
- `GET /vendor/products`
- `GET /vendor/stores`
- `GET /vendor/stores/:storeId/catalog`
- `GET /vendor/stores/:storeId/stocks`
- `POST /vendor/stores/:storeId/catalog`

### Magasin
- `GET /store/me/catalog`
- `POST /store/me/stocks`
- `GET /store/me/stocks`

---

## 9) Qualité & CI

### Frontend
```bash
cd frontend
npm run lint
npm run build
```

### Backend
```bash
cd backend
npm run lint
npm run check:syntax
```

CI GitHub Actions: `/.github/workflows/ci.yml`
- lint + syntax backend
- lint + build frontend

---

## 10) Scripts utiles

### Backend
- `npm run dev` : serveur dev (nodemon)
- `npm start` : serveur production
- `npm run lint` : lint backend
- `npm run check:syntax` : vérification syntaxe backend
- `npm run smtp:test` : test SMTP
- `npm run db:migrate:password-reset` : migration password reset compatible
- `npm run db:reset:win` / `db:reset:linux` : reset DB complet

### Frontend
- `npm run dev` : serveur Vite
- `npm run lint` : lint frontend
- `npm run build` : build production
- `npm run preview` : preview build

---

## 11) Dépannage rapide

### « Mot de passe oublié » n’envoie rien
- Vérifier `SMTP_*` dans `backend/.env`
- Lancer `npm run smtp:test`
- Vérifier `MAIL_FROM`

### Erreur DB au démarrage
- Vérifier `DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME`
- Rejouer `schema.sql` + `seed.sql`
- Exécuter `npm run db:migrate:password-reset`

### Port frontend déjà utilisé
- Vite choisit automatiquement un autre port
- Vérifier l’URL affichée dans le terminal

### PowerShell bloque `npm.ps1`
- Utiliser `npm.cmd ...` au lieu de `npm ...`

---

## 12) Branding

- Titre application: **Le Jardin de Tonnay**
- Footer: **© 2026 Sabah Al-Azzawi | Concepteur Développeur d’Applications**

---

## 13) Licence

Aucune licence explicite définie pour le moment.
