# AirEnergy – Smart Energy Billing Platform

Smart energy monitoring and billing platform for residential housing societies that automates energy tracking, billing, analytics, and real-time monitoring through an IoT-inspired architecture.

---

## Overview

AirEnergy is a full-stack platform designed to help housing societies monitor electricity consumption, generate monthly bills, and visualize energy usage in real time. The platform follows a hierarchical Society → Building → Flat structure, enabling administrators to manage multiple societies while providing residents with detailed consumption insights.

The project simulates IoT-enabled smart devices, tracks per-device energy usage, generates automated bills based on configurable tariffs, and delivers live analytics using WebSockets.

---

## Tech Stack

### Frontend

* React.js

### Backend

* Node.js
* Express.js

### Database

* PostgreSQL

### Real-Time Communication

* Socket.io

### DevOps

* Docker

---

## Core Features

* Society, Building, and Flat management
* Smart device and energy consumption monitoring
* Automated monthly electricity bill generation
* Resident payment tracking and overdue management
* Real-time energy updates using Socket.io
* Interactive analytics dashboard with energy insights
* Peak-hour anomaly detection and alert system
* Role-based authentication using JWT

---

## System Flow

Smart Device Simulation → Energy Consumption Tracking → PostgreSQL Storage → Bill Generation Engine → Analytics Dashboard → Real-Time Alerts

---

## Setup

### Clone Repository

```bash
git clone https://github.com/krishfr/airenergy.git
cd airenergy
```

### Install Frontend Dependencies

```bash
cd client
npm install
```

### Install Backend Dependencies

```bash
cd ../server
npm install
```

### Environment Variables

```bash
PORT=5002

DB_HOST=localhost
DB_PORT=5432
DB_NAME=airenergy
DB_USER=airenergy_user
DB_PASSWORD=airenergy_pass

JWT_SECRET=your_jwt_secret
```

---

## Run Locally

```bash
docker-compose up --build
```

---

## Access Application

Frontend

```text
http://localhost:3000
```

Backend API

```text
http://localhost:5002
```

---

## Use Cases

* Smart energy management for residential societies
* Automated electricity billing systems
* IoT-based energy monitoring platforms
* Real-time operational dashboards
* Facility and property management solutions

---

## Key Learnings

* Designing scalable REST APIs using Node.js and Express.js
* Implementing real-time communication with Socket.io
* Modeling relational databases using PostgreSQL
* Building interactive dashboards with React.js
* Containerizing full-stack applications using Docker

---

## Future Enhancements

* Integration with physical IoT smart meters
* Predictive energy consumption analytics
* Online payment gateway integration
* AWS cloud deployment with CI/CD
* Mobile application for residents

---

## Author

**Krish Chaudhari**
