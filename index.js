const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');

const organiserRoutes = require('./routes/organiserRoutes');
const attendeeRoutes = require('./routes/attendeeRoutes');
const app = express();


// Middleware setup
app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files from the "public" directory
app.use(express.static(path.join(__dirname, 'public')));

// Session management
app.use(session({
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: true
}));

// Routes
app.use('/organiser', organiserRoutes);
app.use('/attendee', attendeeRoutes);

// Main page (links to author and attendee home)
app.get('/', (req, res) => {
    res.render('layout');
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});


// Set up SQLite
// Items in the global namespace are accessible throught out the node application
const sqlite3 = require('sqlite3').verbose();
global.db = new sqlite3.Database('./database.db',function(err){
    if(err){
        console.error(err);
        process.exit(1); // bail out we can't connect to the DB
    } else {
        console.log("Database connected");
        global.db.run("PRAGMA foreign_keys=ON"); // tell SQLite to pay attention to foreign key constraints
    }
});

