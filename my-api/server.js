require('dotenv').config();

const express = require('express');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const { MongoClient } = require('mongodb');

const app = express();
app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        dbName: 'devwrapped',
    }),
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
    },
}));

app.get("/", (req, res) => {
    res.send("DevWrapped API is running!");
});

async function startServer() {
    const client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();

    app.locals.db = client.db('devwrapped');
    await app.locals.db.collection('users').createIndex({ email: 1 }, { unique: true });
    console.log('Connected to MongoDB');

    const sampleOffers = [
    { _id: 'web-intern', title: 'Web Developer Intern', technologies: ['JavaScript', 'Vue', 'HTML'] },
    { _id: 'backend-intern', title: 'Back-End Developer Intern', technologies: ['JavaScript', 'Node.js', 'MongoDB'] },
    { _id: 'mobile-intern', title: 'iOS Developer Intern', technologies: ['Swift', 'SwiftUI'] },
    { _id: 'nom-entreprise-stage-01', title: 'Titre exact du stage', company: 'Nom de l’entreprise', location: 'Ville ou télétravail', technologies: ['JavaScript', 'Vue'], url: 'https://lien-original-de-lannonce',},
];

await app.locals.db.collection('internships').bulkWrite(
    sampleOffers.map((offer) => {
        const { _id, ...details } = offer;
        return {
            updateOne: {
                filter: { _id },
                update: { $setOnInsert: details },
                upsert: true,
            },
        };
    }),
);

    app.listen(3000, () => {
        console.log('Server running on port 3000');
    });
}

app.use('/api', require('./routes/auth'));
app.use('/api', require('./routes/recaps'));
app.use('/api', require('./routes/internship-bookmarks'));
app.use('/api', require('./routes/github'));
app.use('/api', require('./routes/internships'));

startServer().catch((error) => {
    console.error('Could not start the server:', error.message);
    process.exitCode = 1;
});

