import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

// Routes
import Login from './app/routes/Login';
import Register from './app/routes/Register';
import Dashboard from './app/routes/Dashboard';
import Chat from './app/routes/Chat';
import Profile from './app/routes/Profile';
import Settings from './app/routes/Settings';
import Threads from './app/routes/Threads';
import Mentions from './app/routes/Mentions';
import Saved from './app/routes/Saved';
import Files from './app/routes/Files';
import People from './app/routes/People';import CallHistory from './app/routes/CallHistory';import Apps from './app/routes/Apps';
import NotFound from './app/routes/NotFound';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected */}
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/" element={<Navigate to="/channels/@me" replace />} />
                <Route path="/channels/@me" element={<Dashboard />} />
                <Route path="/channels/@me/:conversationId" element={<Chat />} />
                <Route path="/channels/:channelId" element={<Chat />} />
                <Route path="/profile/:userId" element={<Profile />} />
                <Route path="/settings/:section?" element={<Settings />} />
                <Route path="/threads" element={<Threads />} />
                <Route path="/mentions" element={<Mentions />} />
                <Route path="/saved" element={<Saved />} />
                <Route path="/files" element={<Files />} />
                <Route path="/people" element={<People />} />
                <Route path="/call-history" element={<CallHistory />} />
                <Route path="/apps" element={<Apps />} />
              </Route>
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
