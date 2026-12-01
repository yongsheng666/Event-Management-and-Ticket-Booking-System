// Import Express and create a router object
const express = require('express');
const router = express.Router();



/**
 * ROUTE: GET /home
 * DESCRIPTION: Displays all published events ordered by event date (soonest first)
 */
router.get('/home', (req, res) => {
    db.all(
        `SELECT events.id, events.title, events.description, events.status, events.FullPrice, events.FullAmount, events.ConcessionPrice, events.ConcessionAmount, events.event_date, events.created_at,
         events.last_modified, events.published_at, organisers.username
         FROM events
         JOIN organisers ON events.organiser_id = organisers.id;
         WHERE status = "published" AND events.organiser_id = organiser_id 
         ORDER BY event_date ASC`,
        (err, events) => {
            if (err) {
                console.error('Error fetching events:', err);
                return res.status(500).send('errorPage', { message: 'Database error' });
            }

            // Render the attendee home page with all published events
            res.render('attendeeHome', { events });
        }
    );
});

/**
 * ROUTE: GET /event/:id
 * DESCRIPTION: Displays details of a specific published event
 */
router.get('/event/:id', (req, res) => {
    const { id } = req.params;

    // Fetch event by ID only if it's published
    db.get("SELECT * FROM events WHERE id = ? AND status = 'published'", [id], (err, event) => {
        if (err || !event) {
            return res.status(404).send('errorPage', { message: 'Event not found or not published' });
        }

        // Render the event detail page
        res.render('eventPage', {
            event,
            organiserLoggedIn: req.session.isLoggedIn && req.session.orgainserId // used to show "Back" link
        });
    });
});

/**
 * ROUTE: POST /book/:id
 * DESCRIPTION: Handles ticket booking by updating availability and saving booking info
 */
router.post('/book/:id', (req, res) => {
    const eventId = req.params.id;
    const { attendee_name, full_tickets, concession_tickets } = req.body;

    // Get the current ticket availability for this event
    db.get("SELECT FullAmount, ConcessionAmount FROM events WHERE id = ?", [eventId], (err, event) => {
        if (err || !event) {
            return res.status(404).send('errorPage', { message: 'Event not found or DB error' });
        }

        // Validate ticket quantities do not exceed available stock
        if (full_tickets > event.FullAmount || concession_tickets > event.ConcessionAmount) {
            return res.status(400).send('errorPage', { message: 'Not enough tickets available' });
        }

        // Calculate new remaining ticket amounts
        const newFullAmount = event.FullAmount - full_tickets;
        const newConcessionAmount = event.ConcessionAmount - concession_tickets;

        // Update ticket amounts in the database
        db.run(
            `UPDATE events 
             SET FullAmount = ?, ConcessionAmount = ?, last_modified = datetime('now') 
             WHERE id = ?`,
            [newFullAmount, newConcessionAmount, eventId],
            function(updateErr) {
                if (updateErr) {
                    return res.status(500).send('errorPage', { message: 'Failed to update tickets' });
                }
            }
        );

        // Record the booking in the bookings table
        db.run(
            `INSERT INTO bookings (user_name, FullAmount, ConcessionAmount, booking_date, event_id) 
             VALUES (?, ?, ?, datetime('now'), ?)`,
            [attendee_name, full_tickets, concession_tickets, eventId],
            function(bookingErr) {
                if (bookingErr) {
                    console.error(bookingErr);
                    return res.status(500).send('errorPage', { message: 'Failed to record booking' });
                } else {
                    // Redirect to the event page after successful booking
                    res.redirect('/attendee/event/' + eventId);
                }
            }
        );
    });
});

/**
 * ROUTE: POST /logout
 * DESCRIPTION: Logs the user out by destroying the session
 */
router.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Error destroying session:', err);
            return res.status(500).send('errorPage', { message: 'Logout failed' });
        }

        // Redirect to home after successful logout
        res.redirect('/');
    });
});

// Export the router to be used in the main app
module.exports = router;
