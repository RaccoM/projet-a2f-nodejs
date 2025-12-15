const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const nodemailer = require('nodemailer');
const session = require('express-session');
const bcrypt = require('bcrypt');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// --- CONFIGURATION ---

app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
    secret: 'mon-secret-super-securise',
    resave: false,
    saveUninitialized: true
}));

const db = new sqlite3.Database('./users.db');

db.serialize(() => {
    db.run("CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, password TEXT)");
    db.get("SELECT * FROM users WHERE email = ?", ['test@example.com'], async (err, row) => {
        if (!row) {
            const hash = await bcrypt.hash('123456', 10);
            db.run("INSERT INTO users (email, password) VALUES (?, ?)", ['test@example.com', hash]);
        }
    });
});

let transporter;

// --- CONFIGURATION BREVO (Sendinblue) ---
const BREVO_USER = '[CODE]@smtp-brevo.com'; // <--- Ton login SMTP (vu sur le site Brevo lors de la création)
const BREVO_PASS = 'COLLEZ_VOTRE_CLE_API SMTP'; // <--- Ta clé API SMTP (la longue chaine)

async function startServer() {
    try {
        console.log("Configuration du service Brevo...");

        transporter = nodemailer.createTransport({
            host: "smtp-relay.brevo.com",  // Le serveur de Brevo
            port: 587,                     // Le port standard
            secure: false,                 // false pour le port 587
            auth: {
                user: BREVO_USER,
                pass: BREVO_PASS
            },
            tls: {
                rejectUnauthorized: false  // Aide à passer certains pare-feux
            }
        });

        console.log("Service Email : PRÊT (Via Brevo) !");
        
        app.listen(PORT, () => {
            console.log(`Serveur démarré sur http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Erreur init:", error);
    }
}

// --- ROUTES ---

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'public', 'register.html')));

// --- Route Dashboard Intelligente ---
app.get('/dashboard', (req, res) => {
    // 1. Sécurité : Si pas connecté, on vire
    if (!req.session.email) return res.redirect('/');

    // 2. On lit le fichier HTML manuellement
    fs.readFile(path.join(__dirname, 'public', 'dashboard.html'), 'utf8', (err, data) => {
        if (err) return res.send("Erreur serveur");
        
        // 3. On remplace le mot clé {{EMAIL}} par le vrai email
        const personalizedPage = data.replace('{{EMAIL}}', req.session.email);
        
        // 4. On envoie la page modifiée
        res.send(personalizedPage);
    });
});

// --- Route Déconnexion ---
app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/'); // Retour à la case départ
    });
});

// --- Route Register ---
app.post('/register', async (req, res) => {
    const { email, password } = req.body;
    try {
        const hash = await bcrypt.hash(password, 10);
        db.run("INSERT INTO users (email, password) VALUES (?, ?)", [email, hash], (err) => {
            if (err) return res.send("Erreur : Email déjà pris.");
            res.send("Compte créé ! <a href='/'>Connectez-vous</a>");
        });
    } catch (e) { res.send("Erreur interne"); }
});

// --- Route Connection (Login) ---
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    
    // Vérification que le système mail est prêt
    if (!transporter) return res.send("Serveur mail en cours de démarrage, attendez 2 secondes...");

    db.get("SELECT * FROM users WHERE email = ?", [email], async (err, row) => {
        if (row && await bcrypt.compare(password, row.password)) {
            
            // Génération du code
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            
            // Mise en session
            req.session.a2fCode = code;
            req.session.email = email;
            req.session.tempId = row.id;
            req.session.codeExpires = Date.now() + (5 * 60 * 1000); // Expire dans 5 min

            // Envoi du mail
            transporter.sendMail({
                from: '"A2F App" <VOTRE_MAIL_DE_CONNECTION_BREVO>',  // Ajouter le mail que vous avez utilisé pour créer (ou connecter) le compte BREVO
                to: email, // L'adresse de l'utilisateur qui se connecte
                subject: 'Votre Code de Connexion',
                text: `Votre code de vérification est : ${code}`
            }, (err, info) => {
                if (err) {
                    console.error("Erreur Brevo :", err); // Affiche l'erreur détaillée dans le terminal
                    return res.send("Erreur lors de l'envoi du mail (regardez le terminal).");
                }
                
                console.log('Email envoyé avec succès ! ID du message :', info.messageId);
                // On redirige vers la page pour entrer le code
                res.sendFile(path.join(__dirname, 'public', 'verify.html'));
            });

        } else {
            res.send('Identifiants incorrects. <a href="/">Retour</a>');
        }
    });
});

// --- Route Verify ---
app.post('/verify', (req, res) => {
    // 1. Vérifier si le code a expiré
    if (Date.now() > req.session.codeExpires) {
        // On nettoie la session par sécurité
        req.session.a2fCode = null;
        return res.send('Le code a expiré. <a href="/">Recommencer</a>');
    }

    // 2. Vérifier si le code est bon
    if (req.body.code === req.session.a2fCode) {
        res.redirect('/dashboard');
    } else {
        res.send('Mauvais code. <a href="/">Retour</a>');
    }
});

// --- Route Update ---
app.post('/update', async (req, res) => {
    if (!req.session.email) return res.redirect('/');
    const { new_email, new_password } = req.body;
    const hash = await bcrypt.hash(new_password, 10);
    
    db.run("UPDATE users SET email = ?, password = ? WHERE email = ?", 
        [new_email, hash, req.session.email], 
        function(err) {
            if (err) return res.send("Erreur mise à jour.");
            req.session.email = new_email; 
            res.redirect('/dashboard'); // On recharge la page pour voir le changement
        }
    );
});

// --- Route Delete ---
app.post('/delete', (req, res) => {
    if (!req.session.email) return res.redirect('/');
    db.run("DELETE FROM users WHERE email = ?", [req.session.email], (err) => {
        req.session.destroy(); 
        res.redirect('/');
    });
});

startServer();