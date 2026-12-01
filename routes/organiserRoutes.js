// Import required modules
const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
// const db = require('../database'); // Uncomment when database is connected


/**
 * DESCRIPTION: Middleware to check if organiser is logged in
 */
const checkAuth = (req, res, next) => {
    if (!req.session.isLoggedIn) {
        return res.redirect('/organiser/login');
    }
    next();
};

/**
 * ROUTE: get /login
 * DESCRIPTION: Render login page
 */
router.get('/login', (req, res) => {
    res.render('organiserLogin');
});


/**
 * ROUTE: post /login
 * DESCRIPTION: Handle login logic and password checking
 */
router.post('/login', (req, res) => {
    const { username, password } = req.body;

    db.get("SELECT * FROM organisers WHERE username = ?", [username], (err, organiser) => {
        if (err || !organiser) {
            return res.status(500).render('errorPage', { message: 'Invalid credentials' });
        }

        // Compare submitted password with hashed password
        bcrypt.compare(password, organiser.password, (err, result) => {
            if (result) {
                // Create session on successful login
                req.session.isLoggedIn = true;
                req.session.organiserId = organiser.id;
                res.redirect('/organiser/home');
            } else {
                return res.status(500).render('errorPage', { message: 'Invalid credentials' });
            }
        });
    });
});

/**
 * ROUTE: get /register
 * DESCRIPTION: Render registration page
 */
router.get('/register', (req, res) => {
    res.render('organiserRegister');
});


/**
 * ROUTE: post /register
 * DESCRIPTION: Handle registration logic and hashes the password
 */
router.post('/register', (req, res) => {
    const { username, password } = req.body;

    bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) {
            return res.status(500).render('errorPage', { message: 'Error creating hashed password' });
        }

        // Insert new organiser into the database
        db.run("INSERT INTO organisers (username, password) VALUES (?, ?)", [username, hashedPassword], function(err) {
            if (err) return res.status(500).render('errorPage', { message: 'Error creating user' });

            const organiserId = this.lastID;

            // Insert default settings for new organiser
            db.run("INSERT INTO settings (organiser_id, organiser_name, organiser_desc) VALUES (?, ?, ?)", [organiserId, username, 'My Event'], (err) => {
                if (err) return res.status(500).render('errorPage', { message: 'Error creating default settings' });
                res.redirect('/organiser/login');
            });
        });
    });
});


/**
 * ROUTE: get /home
 * DESCRIPTION: Display organiser dashboard and all events from the organiser
 */
router.get('/home', checkAuth, (req, res) => {
    const organiserId = Number(req.session.organiserId);

    // Fetch organiser settings
    db.get('SELECT organiser_desc, organiser_name FROM settings WHERE organiser_id = ?', [organiserId], (err, organiserRow) => {
        if (err) return res.status(500).render('errorPage', { message: 'Database error: Organiser settings fetch failed' });
        if (!organiserRow) return res.status(404).render('errorPage', { message: 'Organiser not found' });

        // to display on setting page 
        const settings = {
            eventdesc: organiserRow.organiser_desc || 'My Event',
            organiserName: organiserRow.organiser_name
        };

        // Fetch organiser's published and draft events
        db.all('SELECT * FROM events WHERE status = "published" AND organiser_id = ?', [organiserId], (err, publishedEvents) => {
            if (err) return res.status(500).render('errorPage', { message: 'Published events fetch failed' });

            db.all('SELECT * FROM events WHERE status = "draft" AND organiser_id = ?', [organiserId], (err, draftEvents) => {
                if (err) return res.status(500).render('errorPage', { message: 'Draft events fetch failed' });

                res.render('organiserHome', {
                    settings,
                    publishedEvents,
                    draftEvents
                });
            });
        });
    });
});


/**
 * ROUTE: get /settings
 * DESCRIPTION: Render organiser settings form with default details 
 */
router.get('/settings', checkAuth, (req, res) => {
    const organiserId = Number(req.session.organiserId);

    db.get('SELECT organiser_desc, organiser_name FROM settings WHERE organiser_id = ?', [organiserId], (err, row) => {
        if (err) return res.status(500).render('errorPage', { message: 'Database error' });
        if (!row) return res.status(404).render('errorPage', { message: 'Organiser not found' });

        const settings = {
            eventdesc: row.organiser_desc || 'My Event',
            organiserName: row.organiser_name
        };

        res.render('organiserSettings', { settings });
    });
});

/**
 * ROUTE: post /settings
 * DESCRIPTION: Update organiser settings based on form fields
 */
router.post('/settings', checkAuth, (req, res) => {
    const { organiserName, organiserDesc } = req.body;
    const organiserId = req.session.organiserId;

    db.run("UPDATE settings SET organiser_desc = ?, organiser_name = ? WHERE organiser_id = ?", [organiserDesc, organiserName, organiserId], function(err) {
        if (err) return res.send('errorPage', { message: 'Error updating settings' });
        res.redirect('/organiser/home');
    });
});

/**
 * ROUTE: get /create
 * DESCRIPTION: Render create new event form
 */
router.get('/create', checkAuth, (req, res) => {
    res.render('createEvent', { event: null });
});


/**
 * ROUTE: post /create
 * DESCRIPTION: Handle creation of new draft event and stores in the database
 */
router.post('/create', checkAuth, (req, res) => {
    const { title, description, FullPrice, FullAmount, ConcessionPrice, ConcessionAmount, event_date } = req.body;
    const organiserId = req.session.organiserId;

    db.run("INSERT INTO events (title, description, organiser_id, status, FullPrice, FullAmount, ConcessionPrice, ConcessionAmount, event_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", 
        [title, description, organiserId, 'draft', FullPrice, FullAmount, ConcessionPrice, ConcessionAmount, event_date], 
        function(err) {
            if (err) return res.send('errorPage', { message: 'Error creating event' });
            res.redirect('/organiser/home');
    });
});

/**
 * ROUTE: post /publish/:id
 * DESCRIPTION: Publish a draft event based on the id
 */
router.post('/publish/:id', checkAuth, (req, res) => {
    const eventId = req.params.id;
    const organiserId = req.session.organiserId;

    // Generate formatted publish date (YYYY/MM/DD)
    const now = new Date();
    const date = `${now.getFullYear()}/${("0" + (now.getMonth() + 1)).slice(-2)}/${("0" + now.getDate()).slice(-2)}`;

    // Update event status to published and record publish date
    db.run("UPDATE events SET status = 'published', published_at = ? WHERE id = ? AND organiser_id = ?", 
        [date, eventId, organiserId], 
        function(err) {
            if (err) return res.send('errorPage', { message: 'Error publishing event' });
            res.redirect('/organiser/home');
    });
});

/**
 * ROUTE: get /edit/:id
 * DESCRIPTION: Render event edit form
 */
router.get('/edit/:id', checkAuth, (req, res) => {
    const eventId = req.params.id;
    const organiserId = req.session.organiserId;

    db.get("SELECT * FROM events WHERE id = ? AND organiser_id = ?", [eventId, organiserId], (err, event) => {
        if (err || !event) return res.send('errorPage', { message: 'You are not authorized to edit this event' });
        res.render('editEvent', { event });
    });
});

/**
 * ROUTE: post /edit/:id
 * DESCRIPTION: Save edited event details into the data
 */
router.post('/edit/:id', checkAuth, (req, res) => {
    const eventId = req.params.id;
    const { title, description, FullPrice, FullAmount, ConcessionPrice, ConcessionAmount, event_date } = req.body;

    db.run("UPDATE events SET title = ?, description = ?, FullPrice = ?, FullAmount = ?, ConcessionPrice = ?, ConcessionAmount = ?, event_date = ?, last_modified = ? WHERE id = ?", 
        [title, description, FullPrice, FullAmount, ConcessionPrice, ConcessionAmount, event_date, new Date(), eventId], 
        function(err) {
            if (err) return res.send('errorPage', { message: 'Error updating event' });
            res.redirect('/organiser/home');
    });
});


/**
 * ROUTE: get /bookings/:id
 * DESCRIPTION: View all bookings made for organiser's events
 */
router.get('/bookings/:id', checkAuth, (req, res) => {
    const organiserId = req.session.organiserId;
    const eventId = req.params.id;
    
    // Ensure the event belongs to this organiser
    db.get("SELECT * FROM events WHERE id = ? AND organiser_id = ?", [eventId, organiserId], (err, event) => {
        if (err || !event) {
            return res.status(403).render('errorPage', { message: 'You are not authorised to view this event’s bookings.' });
        }

        // Fetch bookings related to this event
        db.all(`
            SELECT * FROM bookings
            WHERE event_id = ?
            ORDER BY booking_date DESC
        `, [eventId], (err, bookings) => {
            if (err) {
                console.error("Error fetching bookings:", err);
                return res.status(500).render('errorPage', { message: 'Failed to retrieve bookings.' });
            }


        res.render('organiserBookings', { event, bookings });
         });
    });
});


/**
 * ROUTE: post /delete/:id
 * DESCRIPTION: Delete an event based on id
 */
router.post('/delete/:id', checkAuth, (req, res) => {
    const eventId = req.params.id;

    db.run("DELETE FROM events WHERE id = ?", [eventId], function(err) {
        if (err) return res.send('errorPage', { message: 'Error deleting event' });
        res.redirect('/organiser/home');
    });
});

/**
 * ROUTE: post /logout
 * DESCRIPTION:  End organiser session
 */
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) return res.status(500).send('errorPage', { message: 'Logout failed' });
        res.redirect('/');
    });
});

// Export the router so it can be used in the main app
module.exports = router;
