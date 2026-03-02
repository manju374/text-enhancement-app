# Text Enhancement App

## Overview
The Text Enhancement App is an AI-enabled web application that improves written content by correcting grammar, enhancing clarity, refining tone, and restructuring sentences using NLP techniques. The system preserves the original meaning while improving overall quality.

## Features
- Grammar correction (spelling, punctuation, syntax)
- Clarity & readability improvement
- Tone adjustment (Formal, Professional, Casual, Academic)
- Original vs Enhanced comparison view
- Word & character count
- Readability score
- File upload support
- User authentication (Register/Login)
- Role-based access (User/Admin)
- User history tracking
- Admin analytics dashboard
- Secure password hashing (bcrypt)
- JWT-based authentication
- Secure environment variables

## Tech Stack
**Frontend:** HTML, CSS, JavaScript  
**Backend:** Node.js, Express.js  
**Database:** PostgreSQL  
**Security:** JWT, bcrypt, Helmet  
**NLP Processing:** LanguageTool API (Grammar correction)

## Project Structure

text-enhancement-app/
│
├── client/
│ ├── login.html
│ ├── register.html
│ ├── dashboard.html
│ ├── enhance.html
│ ├── history.html
│ ├── admin.html
│ ├── style.css
│ └── script.js
│
├── server/
│ ├── server.js
│ ├── db.js
│ ├── package.json
│ └── .env
│
├── database.sql
└── README.md


## Installation

1. Install dependencies:


2. Configure `.env`:


3. Create database:

Run `database.sql`.

4. Start server:


5. Open `login.html` in browser.

## Security
- Passwords encrypted using bcrypt
- JWT-based authentication
- Role-based authorization
- No permanent storage of text without user consent
- Environment variables for sensitive data

## Conclusion
The Text Enhancement App demonstrates practical implementation of NLP techniques in a secure full-stack application to improve written communication while maintaining data security.

---

Developed by:  
M Manjunath  
BE (ECE), NMIT Bangalore