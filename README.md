# Garcia-module6-architecture
## Student Information
- Name: Ian Timothy Garcia
- Course and Section: BSCS 3B
- Subject: Software Engineering 1
- Module: Module 6 - Architectural Design
- Instructor: Patrick Jason L. Torres
## Project Overview
My project is a browser-based, serverless library management web application designed with a dark fantasy/arcane aesthetic. It functions as a complete cataloging and patron management platform that operates 100% client-side without relying on external databases or cloud services.
## Problem Statement
The Problem
Traditional library management systems often impose significant barriers for small-scale collectors, private archives, or hobbyist organizations. These barriers typically include:

Cost and Complexity: Many established library solutions require expensive subscription fees or the technical overhead of maintaining external database servers (SQL, NoSQL, or cloud-based hosting).

Privacy and Data Ownership: Using third-party cloud platforms necessitates trusting a vendor with potentially sensitive member data and collection records, raising concerns about data portability and security.

Performance Latency: Systems reliant on remote servers are susceptible to network instability, downtime, and latency, which can degrade the user experience during simple administrative tasks like searching or checking out items.

Barriers to Entry: For non-technical users or small groups wanting to digitize their collections, the learning curve associated with backend administration, API integration, and database management is often too high.

The Solution (How Aetherium Archive addresses this)
Aetherium Archive provides a decentralized, zero-cost, and maintenance-free alternative. By leveraging the browser’s native LocalStorage as a persistent data engine, the system eliminates the need for:

Infrastructure: No backend servers, API keys, or cloud databases to manage.

Maintenance: No server-side security patches or monthly hosting bills.

Connectivity: Full functionality remains available even when offline, ensuring immediate data access and management without network dependency.

In short: The Project solves the "maintenance trap" of library management, allowing users to focus on cataloging and curation rather than infrastructure and IT administration.
## Target Users
1. The Personal Collector / "Bookstagrammer"
These are individuals with significant physical collections (rare books, graphic novels, or specialized genre fiction) who want a professional way to organize their inventory without relying on commercial database apps that harvest user data.
2. Students & Aspiring Developers
Given that the system is hosted on GitHub and utilizes web-native technologies (LocalStorage), it serves as an excellent portfolio project or a practical template for students studying Computer Science or Web Development.
3. Small Community Groups & Niche Book Clubs
Small, volunteer-run entities (such as local reading nooks, neighborhood libraries, or student interest groups) that lack the budget for IT infrastructure or monthly SaaS subscriptions.
## Main Features
1. Catalog Management
2. Patron & Member Management
3. Circulation Operations
4. Technical & Infrastructure Features
5. Borrow & return books
6. history of borrowed and returned book
## Proposed Technology Stack
- Frontend: Vue.js
- Backend: Node.js and Express
- Database: MongoDB Atlas Free
- Version Control: Git and GitHub
## Repository Structure
```
/
├── index.html          Landing page + splash screen
├── login.html           Role-based sign in
├── register.html        New account registration
├── dashboard.html        Stats, charts, activity feed
├── books.html            Book catalog & management
├── members.html          Member registry
├── borrow.html           Issue a book
├── return.html           Return a book
├── history.html          Circulation logs
├── profile.html          Account profile
├── settings.html         Library configuration
│
├── css/
│   ├── style.css          Core theme, layout, components
│   ├── dashboard.css      Widgets: stats, charts, timelines
│   └── animations.css     Keyframes & motion
│
├── js/
│   ├── storage.js         LocalStorage data layer ("database")
│   ├── auth.js             Login / register / session / roles
│   ├── app.js               Shared UI: particles, toasts, sidebar, ripple
│   ├── books.js             Book catalog logic
│   ├── members.js           Member registry logic
│   ├── borrow.js            Issue & return logic
│   └── history.js           Circulation history logic
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── backgrounds/
│
└── README.md
```
## Project Status
The project is currently in the architectural design stage.
Application implementation will begin in Module 7.
