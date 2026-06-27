import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import MobileSidebar from './MobileSidebar';
import { useSocketEvents } from '../../hooks/useSocket';
import IncomingCallModal from '../call/IncomingCallModal';
import { useCallStore } from '../../store/callStore';
import VideoCall from '../call/VideoCall';
import CallStatusIndicator from '../call/CallStatusIndicator';

export default function AppLayout() {
  // Register global socket event handlers
  useSocketEvents();
  const { incomingCall } = useCallStore();
  const { activeCall, isCallOpen } = useCallStore();

  return (
    <div className="flex h-screen bg-dark-900 overflow-hidden">
      {/* Left sidebar — navigation */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        <Outlet />
      </div>

      {/* Incoming call modal */}
      {incomingCall && <IncomingCallModal />}
      {/* Active call UI (caller or ongoing) */}
      {isCallOpen && activeCall && (
        <VideoCall call={activeCall} targetUser={activeCall.targetUser} />
      )}
      {/* Small floating call status indicator */}
      <CallStatusIndicator />
    </div>
  );
}
