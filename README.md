# PayRec - Payment Reconciliation Platform

A real-time payment reconciliation monitoring application that matches bank transactions against internal payment records, with alerting when discrepancies are detected.

## Architecture

- **Frontend**: React 18 + Vite + Material UI + Recharts
- **Backend**: Node.js + Express + WebSocket (ws) + node-cron
- **Data**: Flat file storage (CSV + JSON)

## Getting Started

```bash
# Install dependencies
npm run install:all

# Start development (both client and server)
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- WebSocket: ws://localhost:4000/ws

## Features

- Real-time reconciliation monitoring dashboard
- Automated scheduled reconciliation (every 2 minutes)
- WebSocket-based alert notifications
- Transaction search and filtering
- Match rate trend visualization
- Batch reconciliation processing

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/transactions/bank | List bank transactions |
| GET | /api/transactions/payments | List payments |
| GET | /api/transactions/stats | Transaction statistics |
| POST | /api/reconciliation/run | Trigger reconciliation |
| GET | /api/reconciliation/status | Current status |
| GET | /api/reconciliation/history | Run history |
| GET | /api/alerts | List alerts |
| PATCH | /api/alerts/:id/acknowledge | Acknowledge alert |

## Data Files

- `server/data/bank_transactions.csv` - Bank transaction records
- `server/data/payments.csv` - Internal payment records
- `server/data/settlements.json` - Expected settlement mappings

## Regenerating Demo Data

```bash
node scripts/generateData.js
```

Test
