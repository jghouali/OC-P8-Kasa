# Kasa

Application web de location de logements entre particuliers, réalisée dans le cadre
d'un projet de formation OpenClassrooms.

## Description du projet

- Consulter les logements : photos, prix, équipements, catégories, hôte
- Créer un compte voyageur ou propriétaire, validé par un lien reçu par e-mail
- Se connecter et réinitialiser son mot de passe
- Enregistrer des logements en favoris, avec ou sans compte
- Échanger des messages avec un hôte
- Ajouter un logement avec ses photos (compte propriétaire)

### Technologies

- **Front** : Next.js 16, React 19, TypeScript, Tailwind CSS 4, HeroUI 3
- **Backend** : Express 5, SQLite, authentification par JWT
- **Qualité** : ESLint, Vitest, Testing Library

### Organisation

| Dossier | Contenu |
| --- | --- |
| `app/` | Pages, composants et Server Actions |
| `public/` | Images statiques |
| `__tests__/` | Tests |
| `backend/` | API (sous-module git, avec son propre README) |

## Prérequis

- Git
- Node.js 24 (24.15 ou plus récent) et npm
- Les ports 3000 et 3001 libres

La base SQLite est créée au premier démarrage : aucun serveur de base de données
n'est à installer.

## Installation

1. Cloner le projet avec son sous-module :

   ```bash
   git clone --recurse-submodules https://github.com/jghouali/OC-P8-Kasa.git
   cd OC-P8-Kasa
   ```

   Si le dossier `backend/` est vide : `git submodule update --init`

2. Installer les dépendances :

   ```bash
   npm ci
   npm ci --prefix backend
   ```

3. Créer les fichiers de configuration :

   ```bash
   cp .env.example .env
   cp backend/.env.example backend/.env
   ```

4. Générer un secret, puis le copier dans `JWT_SECRET` **des deux fichiers** `.env`
   (la valeur doit être identique) :

   ```bash
   openssl rand -hex 32
   ```

| Fichier | Variable | Rôle |
| --- | --- | --- |
| `.env` | `SITE_URL` | Adresse publique du site |
| `.env` | `API_URL` | Adresse de l'API |
| les deux | `JWT_SECRET` | Signature des sessions, obligatoire |
| `backend/.env` | `PORT` | Port de l'API |
| `backend/.env` | `APP_URL` | Adresse du front, pour les liens des e-mails |
| `backend/.env` | `SMTP_*`, `MAIL_FROM` | Envoi des e-mails, facultatif en local |

## Lancement du projet

Dans un premier terminal, l'API :

```bash
cd backend
npm start
```

Dans un second terminal, le site :

```bash
npm run dev
```

- Site : http://localhost:3000
- Documentation de l'API : http://localhost:3001/docs.html

### Créer un compte de test

Les logements de démonstration sont chargés automatiquement, mais aucun compte n'est fourni.

1. Ouvrir http://localhost:3000/register et choisir « Je propose un logement »
   pour pouvoir ajouter une annonce.
2. Remplir le formulaire.
3. Ouvrir le lien de validation, valable 1 heure. Sans SMTP configuré, il s'affiche
   dans le terminal de l'API, sur la ligne `[register-validate]`.

### Version de production

L'API doit être démarrée.

```bash
npm run build
npm start
```

### Mettre à jour le projet

1. Arrêter le site et l'API (`Ctrl+C` dans chaque terminal).

2. Récupérer la dernière version, avec celle du backend :

   ```bash
   git pull
   git submodule update --init
   ```

3. Mettre à jour les dépendances :

   ```bash
   npm ci
   npm ci --prefix backend
   ```

4. Redémarrer l'API, qui met à jour la base de données si nécessaire :

   ```bash
   cd backend
   npm start
   ```

5. Dans un second terminal, à la racine du projet, relancer le site :

   ```bash
   npm run build
   npm start
   ```

   En développement, `npm run dev` remplace ces deux commandes.

### Documentation du code

La documentation du front est générée avec [TypeDoc](https://typedoc.org), à partir
des commentaires JSDoc du code :

```bash
npm run docs
```

Ouvrir ensuite `docs/index.html` dans un navigateur. Le dossier `docs/` n'est pas
versionné : relancer la commande après une modification du code ou du README.

### Tests et qualité du code

```bash
npx vitest run
npm run lint
```