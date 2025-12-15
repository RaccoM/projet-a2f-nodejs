English version below


# Projet A2F - Authentification à Double Facteur

Ce projet est une plateforme web simple démontrant l'implémentation d'une Authentification à Double Facteur (A2F / 2FA) . Il permet aux utilisateurs de créer un compte, de se connecter avec un mot de passe sécurisé, puis de valider leur identité via un code unique envoyé par email.

## Fonctionnalités

Le système gère le cycle de vie complet d'un utilisateur de manière sécurisée :

* **Inscription (Sign Up) :** Création de compte avec email et mot de passe.
* **Sécurité des données :** Les mots de passe ne sont jamais stockés en clair (Hachage via bcrypt).
* **Connexion (Login) :** Vérification des identifiants classiques.
* **Double Facteur (2FA) :** Génération d'un code temporaire (Token) à 6 chiffres envoyé par email.
* **Expiration :** Le code de sécurité expire automatiquement après 5 minutes.
* **Tableau de bord (Dashboard) :** Une fois connecté, l'utilisateur peut voir ses informations, modifier son email/mot de passe, ou supprimer son compte définitivement.

## Comment ça marche ?

1. L'utilisateur entre son email et son mot de passe sur la page de login.
2. Le serveur vérifie la correspondance dans la base de données SQLite.
3. Si les identifiants sont corrects, le serveur génère un code aléatoire et le stocke en session.
4. Ce code est envoyé immédiatement à l'adresse email de l'utilisateur via le serveur SMTP de Brevo.
5. L'utilisateur entre le code reçu sur la page de vérification.
6. Le serveur compare le code entré avec celui en session. Si c'est valide, l'accès au Dashboard est autorisé.

## Outils et APIs utilisés

Ce projet est construit avec Node.js et utilise les technologies suivantes :

* **Backend :** Node.js & Express.js
* **Base de données :** SQLite3 (Fichier local, léger et rapide).
* **Email API :** Brevo (anciennement Sendinblue) via SMTP.
* **Sécurité :** bcrypt (hachage) et express-session.
* **Gestion des mails :** Librairie nodemailer.

Le dossier public contient le frontend

## Installation et Lancement

### Prérequis
* Avoir Node.js installé sur votre machine.

### Étapes
1. Cloner ou télécharger le dossier du projet.
2. Ouvrir un terminal dans le dossier du projet.
3. Installer les dépendances nécessaires :
   npm install
4. Lancer le serveur :
   node server.js
5. Ouvrir le navigateur à l'adresse : http://localhost:3000

## Dépannage (Configuration Email)

Si vous rencontrez une erreur lors de l'envoi du mail, cela signifie probablement que la clé API SMTP configurée par défaut dans le projet a expiré ou a été désactivée.

Pour corriger cela, vous devez utiliser votre propre compte Brevo (gratuit) :

1. Créez un compte sur Brevo.com.
2. Allez dans les paramètres SMTP et générez une nouvelle clé API.
3. Ouvrez le fichier server.js et modifiez les lignes suivantes :
   * Remplacez const BREVO_LOGIN par votre identifiant SMTP.
   * Remplacez const BREVO_KEY par votre nouvelle clé API.
4. **Important :** Dans la route /login du fichier server.js, modifiez le champ from: pour y mettre l'adresse email que vous avez utilisée lors de votre inscription sur Brevo (sinon l'envoi sera bloqué).

## Collaborateurs

* Gabriel MATAR (RaccoM) - Développeur Principal et Host
* Arya - Développeur
* Paul - Développeur
* Yanis - Développeur
* Mathieu - Développeur

---

# 2FA Project - Two-Factor Authentication

This project is a simple web platform demonstrating the implementation of Two-Factor Authentication (2FA). It allows users to create an account, log in with a secure password, and verify their identity via a unique code sent by email.

## Features

The system manages the complete lifecycle of a user securely:

* **Sign Up:** Account creation with email and password.
* **Data Security:** Passwords are never stored in plain text (Hashing via bcrypt).
* **Login:** Standard credential verification.
* **Two-Factor Authentication (2FA):** Generation of a temporary 6-digit token sent via email.
* **Expiration:** The security code expires automatically after 5 minutes.
* **Dashboard:** Once logged in, the user can view their info, update their email/password, or permanently delete their account.

## How it works

1. The user enters their email and password on the login page.
2. The server checks the credentials against the SQLite database.
3. If credentials are correct, the server generates a random code and stores it in the session.
4. This code is immediately sent to the user's email address via the Brevo SMTP server.
5. The user enters the received code on the verification page.
6. The server compares the input code with the session code. If valid, access to the Dashboard is granted.

## Tools and APIs used

This project is built with Node.js and uses the following technologies:

* **Backend:** Node.js & Express.js
* **Database:** SQLite3 (Local file, lightweight and fast).
* **Email API:** Brevo (formerly Sendinblue) via SMTP.
* **Security:** bcrypt (hashing) and express-session.
* **Mail Management:** nodemailer library.

The public folder contains the frontend.

## How to run

### Prerequisites
* Node.js must be installed on your machine.

### Steps
1. Clone or download the project folder.
2. Open a terminal in the project folder.
3. Install the necessary dependencies:
   npm install
4. Start the server:
   node server.js
5. Open your browser at: http://localhost:3000

## Troubleshooting (Email Configuration)

If you encounter an error when sending the email, it is likely that the default SMTP API key configured in the project has expired or been disabled.

To fix this, you must use your own Brevo account (free):

1. Create an account on Brevo.com.
2. Go to SMTP settings and generate a new API key.
3. Open the server.js file and modify the following lines:
   * Replace const BREVO_LOGIN with your SMTP login.
   * Replace const BREVO_KEY with your new API key.
4. **Important:** In the /login route of the server.js file, modify the from: field to use the email address you used when registering on Brevo (otherwise the email will be blocked).

## Collaborators

* Gabriel MATAR (RaccoM) - Lead Developer & Host
* Arya - Developer
* Paul - Developer
* Yanis - Developer
* Mathieu - Developer