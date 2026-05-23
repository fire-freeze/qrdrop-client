# QrDrop Client 🚀

QrDrop is a sleek, secure, and blazing-fast web application for seamless real-time file sharing and messaging across devices. It uses a decentralized WebRTC architecture for peer-to-peer data transfer, ensuring privacy—no sign-up, no logs, and no centralized intermediaries.

This repository contains the Next.js frontend client application.

---

## ✨ Features

- **P2P File Transfer:** Direct device-to-device file transfers powered by WebRTC data channels.
- **Real-Time Ephemeral Chat:** Instant messages exchanged in-browser, fully encrypted in transit via WebRTC and never stored on any server.
- **QR Onboarding:** Automatically generates a QR code to invite secondary devices to a session. Just scan and join.
- **Built-in QR Scanner:** Scan QR codes directly in the app using the device camera.
- **Modern Premium UI:** A fully responsive, dark-mode glassmorphic user interface built with Tailwind CSS, Radix UI primitives, and Framer Motion for smooth micro-animations.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js](https://nextjs.org) (App Router, React 19)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **State & Transitions:** [Framer Motion](https://www.framer.com/motion/)
- **QR Code Scanning:** [jsQR](https://github.com/cozmo/jsQR)
- **Icons:** [Lucide React](https://lucide.dev/)
- **UI Primitives:** `@base-ui/react` (Radix) / Custom shadcn components

---

## 📂 Codebase Structure

```
qrdrop-client/
├── app/
│   ├── api/config/      # Server configurations
│   ├── session/[id]/    # Chat and file drop interface per session
│   ├── globals.css      # Core styles and design system variables
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Home dashboard (Host/Join/Scanner)
├── components/
│   └── ui/              # Reusable UI component primitives (Button, Card, Input, etc.)
├── hooks/
│   ├── useQrScanner.ts  # QR scanner camera stream and decoding controller
│   ├── useSessionDrops.ts # State tracker for shared files and message history
│   ├── useWebRTC.ts     # Core WebRTC connection logic (SDP & DataChannels)
│   └── useWebsocket.ts  # Core WebSocket connection to the signaling worker
├── lib/
│   ├── sessionStore.ts  # In-memory storage helper
│   └── utils.ts         # Style merging helpers
└── __tests__/           # Jest unit and integration tests
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed (v18 or higher recommended).

### Installation

1. Navigate to the project directory:
   ```bash
   cd qrdrop-client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### 3. Environment Variables Configuration

Create a `.env` or `.env.local` file in the root directory:
```env
NEXT_PUBLIC_WORKER_URL=ws://localhost:8787
```
*(Point this to your local or production deployed `qr-worker` WebRTC signaling server).*

> [!IMPORTANT]
> WebRTC and camera API usage require a secure context. Locally, this works on `localhost` or `127.0.0.1`. When deploying to production or hosting on local network IP addresses, **HTTPS is mandatory** for the browser to permit camera access.

### 4. Running the Development Server

Start the local server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing and Linting

We use **Jest** and **React Testing Library** to test components, hooks, and helper methods.

- **Run all tests:**
  ```bash
  npm run test
  ```
- **Run tests in watch mode:**
  ```bash
  npm run test:watch
  ```
- **Lint the codebase:**
  ```bash
  npm run lint
  ```

---

## 📦 Building for Production

Compile the production bundle:
```bash
npm run build
```
Start the production server:
```bash
npm run start
```

---

## 📱 How to Use

1. **Host a Session:** Open the app on your primary device. A unique room and QR code will automatically be generated.
2. **Join a Session:** Scan the QR code using a secondary device's camera or enter the room URL manually.
3. **Share & Chat:** Drag and drop files or select files to send them instantly between devices. Chat dynamically in the session window.

---

## 📝 License

This project is licensed under the MIT License.
