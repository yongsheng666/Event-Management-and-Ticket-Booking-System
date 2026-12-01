# Event Management and Ticket Booking System

A web-based Event Management and Ticket Booking System developed using Node.js, Express.js, SQLite and EJS as part of the CM2040 Database, Networks and the Web module.

The application provides separate functionality for event organisers and attendees, allowing organisers to manage events and attendees to browse published events and make ticket bookings.

## Project Overview

This project is designed to simplify event creation, event management and ticket booking through a web-based platform.

Organisers can register accounts, manage their event information, create events, publish events and monitor ticket bookings.

Attendees can browse published events, view event details and book full-price or concession tickets.

## Features

### Organiser Features

- **Account Registration:** Create an organiser account.
- **Secure Password Hashing:** Passwords are hashed using bcrypt.
- **Organiser Login:** Authenticate organisers using their account credentials.
- **Organiser Dashboard:** View published events and draft events.
- **Event Creation:** Create events with titles, descriptions, dates, ticket prices and ticket quantities.
- **Event Editing:** Update existing event information.
- **Event Publishing:** Publish draft events for attendees to view.
- **Event Deletion:** Delete events.
- **Organiser Settings:** Customise organiser name and description.
- **Booking Management:** View bookings associated with individual events.

### Attendee Features

- **Browse Events:** View published events.
- **Event Details:** View information about individual events.
- **Ticket Booking:** Book full-price and concession tickets.
- **Ticket Availability:** Update remaining ticket quantities after bookings.

## Technologies Used

| Technology | Purpose |
|---|---|
| JavaScript | Application programming |
| Node.js | Backend runtime environment |
| Express.js | Web application framework |
| SQLite | Relational database |
| EJS | Dynamic HTML templating |
| HTML | Web page structure |
| CSS | User interface styling |
| bcrypt | Password hashing |
| express-session | Session management |
| body-parser | Processing form submissions |
| express-validator | Input validation dependency |

## Project Structure

```text
Event-Management-and-Ticket-Booking-System/
│
├── routes/
│   ├── attendeeRoutes.js
│   └── organiserRoutes.js
│
├── views/
│   ├── attendeeHome.ejs
│   ├── createEvent.ejs
│   ├── editEvent.ejs
│   ├── errorPage.ejs
│   ├── eventPage.ejs
│   ├── layout.ejs
│   ├── organiserBookings.ejs
│   ├── organiserHome.ejs
│   ├── organiserLogin.ejs
│   ├── organiserRegister.ejs
│   └── organiserSettings.ejs
│
├── public/
│   └── css/
│       └── style.css files
│
├── index.js
├── db_schema.sql
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Database Design

The application uses SQLite with four main database tables:

- **organisers:** Stores organiser account information and hashed passwords.
- **settings:** Stores organiser names and descriptions.
- **events:** Stores event details, publication status, ticket prices and ticket availability.
- **bookings:** Stores attendee booking information and ticket quantities.

Foreign key relationships are used to connect organisers, events and bookings.

## How to Run the Project

### Prerequisites

- Node.js (version 16 or later)
- npm (version 8 or later)
- SQLite3 command-line tools

### Installation

1. Clone the repository:

```bash
git clone https://github.com/YOUR-USERNAME/Event-Management-and-Ticket-Booking-System.git
```

2. Navigate into the project directory:

```bash
cd Event-Management-and-Ticket-Booking-System
```

3. Install the dependencies:

```bash
npm install
```

4. Create the SQLite database.

For Windows:

```bash
npm run build-db-win
```

For macOS or Linux:

```bash
npm run build-db
```

5. Start the application:

```bash
npm run start
```

6. Open your browser and visit:

```text
http://localhost:3000
```

## What I Learned

Through this project, I gained practical experience in:

- Developing server-side applications using Node.js and Express.js.
- Designing relational databases using SQLite.
- Writing SQL queries to create, retrieve, update and delete records.
- Implementing organiser registration and login functionality.
- Using bcrypt for password hashing.
- Managing user sessions.
- Developing dynamic web pages using EJS.
- Handling HTTP GET and POST requests.
- Implementing event management and ticket booking workflows.
- Organising backend functionality using Express routers.

## Project Information

- **Project Name:** Event Management and Ticket Booking System
- **Module:** CM2040 – Database, Networks and the Web
- **Project Type:** Academic Web Development Project
- **Backend:** Node.js and Express.js
- **Database:** SQLite
- **Frontend:** EJS, HTML and CSS

---

Developed as part of my university coursework.
