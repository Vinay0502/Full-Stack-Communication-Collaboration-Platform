import { RiPhoneFill, RiPhoneLine, RiVideoLine } from 'react-icons/ri';
import { useCallStore } from '../../store/callStore';
import { callService } from '../../services/callService';
import Avatar from '../common/Avatar';
import { useState } from 'react';
import VideoCall from './VideoCall';
import toast from 'react-hot-toast';

export default function IncomingCallModal() {
  const { incomingCall, clearIncoming, setActiveCall, endCall } = useCallStore();
  const [accepted, setAccepted] = useState(false);

  if (!incomingCall) return null;

  const handleAnswer = async () => {
    try {
      await callService.answerCall(incomingCall.callId);
      setActiveCall({ ...incomingCall, isCaller: false });
      setAccepted(true);
    } catch {
      toast.error('Failed to answer call');
    }
  };

  const handleReject = async () => {
    try {
      await callService.rejectCall(incomingCall.callId);
    } catch (_) {} finally {
      clearIncoming();
    }
  };

  if (accepted) {
    return (
      <VideoCall
        call={{ ...incomingCall, isCaller: false }}
        targetUser={incomingCall.callerUser}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center pb-12">
      <div className="bg-dark-850 border border-dark-700 rounded-2xl p-6 w-80 shadow-2xl animate-slide-up">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="relative">
            <Avatar user={incomingCall.callerUser} size="xl" />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
              {incomingCall.type === 'video' ? <RiVideoLine size={12} className="text-white" /> : <RiPhoneFill size={12} className="text-white" />}
            </div>
          </div>
          <div>
            <p className="font-semibold text-white text-lg">
              {incomingCall.callerUser?.displayName || 'Unknown'}
            </p>
            <p className="text-dark-400 text-sm">
              Incoming {incomingCall.type === 'video' ? 'video' : 'voice'} call...
            </p>
          </div>
          <div className="flex items-center justify-center gap-8 w-full">
            <button
              className="w-14 h-14 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white transition-colors shadow-lg"
              onClick={handleReject}
            >
              <RiPhoneLine size={22} />
            </button>
            <button
              className="w-14 h-14 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center text-white transition-colors shadow-lg"
              onClick={handleAnswer}
            >
              <RiPhoneFill size={22} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
