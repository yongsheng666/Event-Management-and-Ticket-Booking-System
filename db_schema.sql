
-- This makes sure that foreign_key constraints are observed and that errors will be thrown for violations
PRAGMA foreign_keys=ON;

BEGIN TRANSACTION;

-- Create your tables with SQL commands here (watch out for slight syntactical differences with SQLite vs MySQL)

-- Organiser account (for login)
CREATE TABLE IF NOT EXISTS organisers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL -- store hashed password, not plain text
);


CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    organiser_id INTEGER NOT NULL,  
    organiser_name TEXT NOT NULL,  
    organiser_desc TEXT NOT NULL,  
    FOREIGN KEY (organiser_id) REFERENCES organisers(id) 
);

-- Table for events
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,  
    description TEXT NOT NULL,  
    organiser_id INTEGER NOT NULL,  
    status TEXT NOT NULL,   -- 'draft' or 'published'
    FullPrice INTEGER NOT NULL, 
    FullAmount INTEGER NOT NULL, 
    ConcessionPrice INTEGER NOT NULL, 
    ConcessionAmount INTEGER NOT NULL, 
    event_date DATETIME DEFAULT CURRENT_TIMESTAMP,  
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,  
    last_modified DATETIME DEFAULT CURRENT_TIMESTAMP,  
    published_at DATETIME DEFAULT 0,  
    FOREIGN KEY (organiser_id) REFERENCES organisers(id) 
);


-- Table for attendee bookings
CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_name TEXT NOT NULL,  
    FullAmount INTEGER DEFAULT 0, 
    ConcessionAmount INTEGER DEFAULT 0, 
    booking_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    event_id INTEGER NOT NULL,  
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);



COMMIT;

