import React from 'react';
import { useCallStore } from '../../store/callStore';
import Avatar from '../common/Avatar';

export default function CallStatusIndicator() {
  const { incomingCall, activeCall, isCallOpen } = useCallStore();
  if (!incomingCall && !isCallOpen) return null;

  let title = '';
  let subtitle = '';
  let user = null;

  if (incomingCall) {
    title = incomingCall.type === 'video' ? 'Incoming video' : 'Incoming call';
    user = incomingCall.callerUser;
    subtitle = user?.displayName || user?.username || 'Unknown';
  } else if (isCallOpen && activeCall) {
    title = activeCall.isCaller ? 'Calling...' : 'In call';
    user = activeCall.targetUser;
    subtitle = user?.displayName || user?.username || '';
  }

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="flex items-center gap-3 bg-dark-800/80 border border-dark-700 px-3 py-2 rounded-full shadow-lg">
        {user ? <Avatar user={user} size="sm" /> : <div className="w-8 h-8 bg-dark-700 rounded-full" />}
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold text-white">{title}</span>
          <span className="text-xs text-dark-400">{subtitle}</span>
        </div>
      </div>
    </div>
  );
}
