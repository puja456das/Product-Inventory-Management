# StockPilot React Native

Expo/React Native mobile application for Product Inventory Management.

## Prerequisites

- Node.js and npm
- Expo Go on a physical phone, or an Android/iOS emulator
- The API server running from `../react-web`

## Install

```powershell
cd "C:\Users\pujad\Downloads\Product-Inventory-Management\react-native"
npm install
```

## Run

First start the API in a separate terminal:

```powershell
cd "C:\Users\pujad\Downloads\Product-Inventory-Management\react-web"
npm run server
```

Then start Expo:

```powershell
cd "C:\Users\pujad\Downloads\Product-Inventory-Management\react-native"
npx expo start
```

In the Expo terminal:

- Scan the QR code with Expo Go for a physical phone.
- Press `a` for Android.
- Press `i` for iOS (macOS/iOS tooling required).
- Press `w` for React Native web.

For React Native web directly:

```powershell
npx expo start --web
```

## API address

The app uses `EXPO_PUBLIC_API_URL` when provided. Otherwise it uses localhost on web/iOS and `10.0.2.2` on Android emulator.

Physical phone example:

```powershell
$env:EXPO_PUBLIC_API_URL="http://YOUR_PC_LAN_IP:5000/api"
npx expo start --go --clear
```

Find the Windows LAN IP:

```powershell
Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.*" } |
  Select-Object IPAddress
```

Phone and PC must be on the same Wi-Fi network. Windows Firewall must allow Node/port `5000`.

## Default login

- Email: `admin@stockpilot.com`
- Password: `Admin@123`

## Folder structure

```text
react-native/
├── App.js                 # App navigation and authenticated shell
├── app.json               # Expo app configuration
├── assets/                # All app and Expo asset files
├── index.js               # Expo entry point
├── src/
│   ├── components/        # Shared UI components
│   ├── context/           # Authentication context
│   ├── screens/           # Application screens
│   ├── services/          # API and domain services
│   └── utils/             # Shared validation/utilities
├── package.json
└── README.md
```
