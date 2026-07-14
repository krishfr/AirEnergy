# ⚡ AirEnergy — Smart Energy Billing Platform

> Per-flat energy monitoring and billing dashboard for housing societies — Society → Building → Flat hierarchy with real-time consumption tracking, automated bill generation, and anomaly alerts.

## Quick Start (Local)

```bash
# PostgreSQL
psql -U postgres -c "CREATE USER airenergy_user WITH PASSWORD 'airenergy_pass';"
psql -U postgres -c "CREATE DATABASE airenergy OWNER airenergy_user;"

# Server
cd server && cp .env.example .env
npm install && node index.js

# Client
cd client && npm install && npm start
```

**URL:** http://localhost:3000 · **API:** http://localhost:5002  
**Login:** admin@airenergy.io / Admin@1234

## Docker
```bash
docker-compose up --build
# http://localhost:3002
```

## Features
| Feature | Description |
|---------|-------------|
| Society Management | Multi-society support with tariff configuration |
| Flat Dashboard | Per-flat energy usage, device control, bill history |
| Bill Generation | Auto-generate monthly bills (kWh × tariff) |
| Bill Payments | Mark bills paid/unpaid/overdue |
| Analytics | Daily trends, building comparison, hourly heatmap, top consumers |
| Device Control | Toggle per-flat Whitelion devices ON/OFF |
| IoT Simulator | Real-time energy accumulation every 10s |
| Alerts | High consumption, overdue bills, peak hour detection |
| Socket.io | Live energy tick updates |
| JWT Auth | Role-based (admin/manager/resident) |

## Resume Bullets
- Built AirEnergy, a smart energy billing platform for housing societies managing Society → Building → Flat hierarchy with per-device energy tracking and automated bill generation
- Developed IoT energy simulation engine accumulating real-time kWh data per device every 10 seconds with peak-hour anomaly detection and alert pipeline
- Implemented automated monthly bill generation system computing per-flat consumption (kWh × tariff) with payment status tracking and overdue alerts
- Built analytics dashboard with daily consumption trends, building-level comparison, hourly usage heatmap, and top consumer rankings using Recharts
- Integrated Socket.io for real-time energy updates and live alert broadcasting across housing society dashboard
