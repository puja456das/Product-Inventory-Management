# StockPilot React Web

React/Vite web application and local JSON/API server for Product Inventory Management.

## Install

```powershell
cd "C:\Users\pujad\Downloads\Product-Inventory-Management\react-web"
npm install
```

## Run

Start the API server in Terminal 1:

```powershell
npm run server
```

API: `http://localhost:5000`

Start Vite in Terminal 2:

```powershell
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`).

Default login:

- Email: `admin@stockpilot.com`
- Password: `Admin@123`

## Folder structure

```text
react-web/
├── db.json          # Local application data
├── server.cjs       # Local API/auth server
├── index.html
├── src/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   ├── services/
│   └── utils/
└── package.json
```
