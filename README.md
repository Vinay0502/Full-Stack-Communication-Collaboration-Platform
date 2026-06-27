# ChatFlow — Real-Time Chat Application

A full-stack real-time chat application built with React, Node.js, Express, MongoDB, and Socket.IO — inspired by Slack/Discord with a modern dark UI.

---

## 📸 Features

### Core Messaging
- ✅ Real-time messaging with WebSocket (Socket.IO)
- ✅ Direct messages, Group chats, Channels
- ✅ Message reactions (emoji), edit, delete, reply, forward
- ✅ Typing indicators with user names
- ✅ Message seen/read receipts (double-tick)
- ✅ Image, file, voice message upload
- ✅ Infinite scroll message history

### Communication
- ✅ Voice & Video calls with WebRTC
- ✅ Screen sharing
- ✅ Incoming call notifications

### Presence & Notifications
- ✅ Online / Offline / Away / Busy / Invisible status
- ✅ Last seen timestamps
- ✅ In-app push notifications
- ✅ Email notifications

### AI Features
- ✅ Smart Reply suggestions
- ✅ Conversation summarizer
- ✅ Message translator (8+ languages)

### User Management
- ✅ JWT authentication with refresh tokens
- ✅ Forgot / Reset password via email
- ✅ Profile management with avatar upload
- ✅ Settings: appearance, notifications, privacy, sessions

---

## 🗂️ Project Structure

```
chatflow/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── auth/            # Authentication routes & controller
│   │   ├── users/           # User profile & search
│   │   ├── conversations/   # DMs, groups, channels
│   │   ├── messages/        # CRUD + reactions
│   │   ├── groups/          # Group management
│   │   ├── channels/        # Channel management
│   │   ├── uploads/         # File upload handling
│   │   ├── notifications/   # In-app notifications
│   │   ├── calls/           # Voice/video call signaling
│   │   ├── presence/        # Online/offline tracking
│   │   ├── ai/              # Smart Reply, Summarizer, Translator
│   │   ├── websocket/       # Socket.IO event manager
│   │   ├── middleware/       # Auth, rate limit, validation, logging
│   │   ├── models/          # Mongoose schemas
│   │   ├── config/          # DB connection
│   │   └── utils/           # Logger, JWT, Email, Error handler
│   └── package.json
│
└── frontend/                # React + Vite + Tailwind CSS
    ├── src/
    │   ├── app/routes/      # Login, Register, Dashboard, Chat, Profile, Settings
    │   ├── components/
    │   │   ├── layout/      # Sidebar, Navbar, AppLayout, MobileSidebar
    │   │   ├── auth/        # LoginForm, RegisterForm, ForgotPassword, OTP
    │   │   ├── chat/        # ChatList, ChatCard, ChatWindow, MessageBubble, MessageInput
    │   │   ├── group/       # CreateGroup, GroupMembers, GroupSettings, GroupList
    │   │   ├── channel/     # CreateChannel, ChannelSettings, ChannelList
    │   │   ├── call/        # VideoCall, CallControls, ScreenShare, IncomingCallModal
    │   │   ├── media/       # ImageViewer, VideoViewer, AudioPlayer, FilePreview
    │   │   ├── notifications/ # NotificationPanel, NotificationItem
    │   │   ├── ai/          # SmartReply, ChatSummary, Translation
    │   │   └── common/      # Avatar, Button, Input, Modal, Loader, Toast
    │   ├── contexts/        # AuthContext, SocketContext, ThemeContext
    │   ├── hooks/           # useAuth, useSocket, useMessages, usePresence, useNotification
    │   ├── services/        # api.js, authService, chatService, callService, notificationService
    │   ├── store/           # Zustand: chatStore, authStore, callStore, notificationStore
    │   └── utils/           # helpers, constants, validators
    └── package.json
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone and install

```bash
# Backend
cd chatflow/backend
cp .env.example .env        # Fill in your values
npm install

# Frontend
cd ../frontend
cp .env.example .env
npm install
```

### 2. Configure environment

**Backend `.env`:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/chatflow
JWT_SECRET=your-super-secret-key-here
JWT_REFRESH_SECRET=your-refresh-secret-here
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your-app-password
CLIENT_URL=http://localhost:3000
```

**Frontend `.env`:**
```env
VITE_API_URL=http://localhost:5000
```

### 3. Run

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Open **http://localhost:3000** in your browser.

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| POST | `/api/auth/refresh-token` | Refresh JWT |
| POST | `/api/auth/forgot-password` | Request reset |
| POST | `/api/auth/reset-password/:token` | Reset password |
| GET | `/api/auth/me` | Current user |

### Conversations & Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/conversations` | List conversations |
| POST | `/api/conversations/create` | New conversation |
| GET | `/api/messages/:conversationId` | Fetch messages |
| POST | `/api/messages/send` | Send message |
| PATCH | `/api/messages/edit/:id` | Edit message |
| DELETE | `/api/messages/delete/:id` | Delete message |
| POST | `/api/messages/mark-seen` | Mark as read |

### WebSocket Events
| Event | Direction | Description |
|-------|-----------|-------------|
| `message:new` | Server → Client | New message received |
| `message:edited` | Server → Client | Message was edited |
| `message:deleted` | Server → Client | Message was deleted |
| `typing:start` | Bidirectional | User started typing |
| `typing:stop` | Bidirectional | User stopped typing |
| `presence:online` | Server → Client | User came online |
| `presence:offline` | Server → Client | User went offline |
| `call:incoming` | Server → Client | Incoming call |
| `call:offer` | Client → Server | WebRTC SDP offer |
| `call:answer` | Client → Server | WebRTC SDP answer |
| `call:ice-candidate` | Bidirectional | ICE candidate exchange |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS |
| State | Zustand |
| Routing | React Router v6 |
| HTTP | Axios with interceptors |
| Realtime | Socket.IO client |
| Video/Voice | WebRTC (native browser API) |
| Backend | Node.js, Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + Refresh Tokens |
| Realtime | Socket.IO server |
| Files | Multer |
| Email | Nodemailer |
| Logging | Winston + Morgan |
| Validation | express-validator |
| Security | Helmet, CORS, Rate Limiting |

---

## 📦 Production Deployment

```bash
# Build frontend
cd frontend && npm run build

# Start backend in production
cd backend
NODE_ENV=production npm start
```

For production, serve the frontend `dist/` folder via nginx or a CDN, and deploy the backend to any Node.js host (Railway, Render, AWS, etc.).

---

## 🔒 Security Notes

- All routes protected with JWT + refresh token rotation
- Rate limiting on auth and message endpoints  
- File upload size & type validation
- Helmet for HTTP security headers
- Input validation with express-validator
- Passwords hashed with bcryptjs (12 rounds)
