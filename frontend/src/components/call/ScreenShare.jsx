import { useState, useRef } from 'react';
import { RiScreenShareLine, RiScreenShareStopLine } from 'react-icons/ri';
import { useSocket } from '../../contexts/SocketContext';
import toast from 'react-hot-toast';

export default function ScreenShare({ targetUserId, peerConnection }) {
  const [isSharing, setIsSharing] = useState(false);
  const streamRef = useRef(null);
  const { emit } = useSocket();

  const startShare = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      streamRef.current = stream;
      setIsSharing(true);

      // Replace video track in peer connection
      if (peerConnection) {
        const videoTrack = stream.getVideoTracks()[0];
        const sender = peerConnection.getSenders().find(s => s.track?.kind === 'video');
        if (sender) sender.replaceTrack(videoTrack);
      }

      stream.getVideoTracks()[0].addEventListener('ended', stopShare);
      emit('screenshare:start', { targetUserId });
      toast.success('Screen sharing started');
    } catch (err) {
      if (err.name !== 'NotAllowedError') toast.error('Failed to start screen share');
    }
  };

  const stopShare = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    setIsSharing(false);
    emit('screenshare:stop', { targetUserId });
    toast.success('Screen sharing stopped');
  };

  return (
    <button
      onClick={isSharing ? stopShare : startShare}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        isSharing
          ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
          : 'bg-dark-700 text-dark-300 hover:bg-dark-600 hover:text-dark-100'
      }`}
    >
      {isSharing ? <RiScreenShareStopLine size={16} /> : <RiScreenShareLine size={16} />}
      {isSharing ? 'Stop Sharing' : 'Share Screen'}
    </button>
  );
}
