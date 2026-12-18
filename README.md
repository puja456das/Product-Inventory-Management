# Product Inventory Management

This workspace contains two applications that use the same local API:

- `react-web/` - React/Vite web application
- `react-native/` - Expo/React Native mobile application

The API/data server is in `react-web/`, and it must run for either application.

## Quick start from the workspace root

Install dependencies once:

```powershell
npm install
cd react-web
npm install
cd ../react-native
npm install
cd ..
```

Start all applications:

```powershell
npm run dev:all
```

This starts the API, React web app, and Expo server. If `dev:all` is not convenient for assessment, use separate terminals as described below.

## Recommended manual start

### Terminal 1: API server

```powershell
cd "C:\Users\pujad\Downloads\Product-Inventory-Management\react-web"
npm run server
```

API URL: `http://localhost:5000`

Default login:

- Email: `admin@stockpilot.com`
- Password: `Admin@123`

### Terminal 2: React web application

```powershell
cd "C:\Users\pujad\Downloads\Product-Inventory-Management\react-web"
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`).

### Terminal 2 (alternative): React Native

```powershell
cd "C:\Users\pujad\Downloads\Product-Inventory-Management\react-native"
npx expo start
```

- Expo Go / QR code: scan the QR code shown in the terminal.
- Mobile Expo Go: press `w` for web, or use Expo Go for a physical phone/emulator.
- React Native web: `npx expo start --web`.

Physical phone and PC must use the same Wi-Fi network. Set the PC LAN IP before Expo starts:

```powershell
$env:EXPO_PUBLIC_API_URL="http://YOUR_PC_LAN_IP:5000/api"
npx expo start --go --clear
```

Android emulator uses `http://10.0.2.2:5000/api`. iOS simulator or web can use `http://localhost:5000/api`.

## Folder structure

```text
Product-Inventory-Management/
├── react-web/       # React/Vite web app and local API server
├── react-native/    # Expo/React Native app
├── package.json     # Workspace convenience scripts
└── README.md
```
