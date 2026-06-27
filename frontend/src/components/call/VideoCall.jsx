import { useState, useEffect, useRef } from 'react';
import {
  RiPhoneLine, RiMicLine, RiMicOffLine,
  RiVideoLine, RiCameraOffLine,
} from 'react-icons/ri';
import { useSocket } from '../../contexts/SocketContext';
import { useCallStore } from '../../store/callStore';
import Avatar from '../common/Avatar';
import { classNames } from '../../utils/helpers';

export default function VideoCall({ call, targetUser }) {
  const { socket, emit } = useSocket();
  const { endCall } = useCallStore();
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(call?.type === 'voice');
  const [callDuration, setCallDuration] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const timerRef = useRef(null);

  const defaultIceServers = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ];

  const parseIceServers = () => {
    if (!import.meta.env.VITE_ICE_SERVERS) return [];
    try {
      const servers = JSON.parse(import.meta.env.VITE_ICE_SERVERS);
      return Array.isArray(servers) ? servers : [];
    } catch (error) {
      console.warn('Invalid VITE_ICE_SERVERS JSON value', error);
      return [];
    }
  };

  const ICE_SERVERS = {
    iceServers: [...defaultIceServers, ...parseIceServers()],
  };

  useEffect(() => {
    initCall();
    return () => cleanup();
  }, []);

  useEffect(() => {
    if (isConnected) {
      timerRef.current = setInterval(() => setCallDuration(d => d + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [isConnected]);

  const initCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: call?.type === 'video',
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      const pc = new RTCPeerConnection(ICE_SERVERS);
      peerConnectionRef.current = pc;

      stream.getTracks().forEach(track => pc.addTrack(track, stream));

      pc.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
          setIsConnected(true);
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          emit('call:ice-candidate', {
            targetUserId: targetUser?._id || call?.caller,
            candidate: event.candidate,
          });
        }
      };

      // Socket listeners
      if (socket) {
        socket.on('call:answer', async ({ sdp }) => {
          if (sdp) await pc.setRemoteDescription(new RTCSessionDescription(sdp));
          setIsConnected(true);
        });

        // If we are the callee, we should handle incoming offer and reply with an answer
        socket.on('call:offer', async ({ sdp, from, fromUser }) => {
          try {
            if (!sdp) return;
            await pc.setRemoteDescription(new RTCSessionDescription(sdp));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            emit('call:answer', {
              targetUserId: from,
              sdp: answer,
            });
            setIsConnected(true);
          } catch (err) {
            console.error('Error handling incoming offer:', err);
          }
        });

        socket.on('call:ice-candidate', async ({ candidate }) => {
          if (candidate) await pc.addIceCandidate(new RTCIceCandidate(candidate));
        });

        socket.on('call:ended', () => { cleanup(); endCall(); });
      }

      // Create offer if caller
      if (call?.isCaller) {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        emit('call:offer', {
          targetUserId: targetUser?._id,
          sdp: offer,
          type: call?.type,
        });
      }
    } catch (err) {
      console.error('Call init error:', err);
    }
  };

  const cleanup = () => {
    localStreamRef.current?.getTracks().forEach(t => t.stop());
    peerConnectionRef.current?.close();
    clearInterval(timerRef.current);
    socket?.off('call:answer');
    socket?.off('call:ice-candidate');
    socket?.off('call:ended');
  };

  const toggleMute = () => {
    const audioTrack = localStreamRef.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    const videoTrack = localStreamRef.current?.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = isVideoOff;
      setIsVideoOff(!isVideoOff);
    }
  };

  const handleHangup = () => {
    emit('call:end', { targetUserId: targetUser?._id || call?.caller, callId: call?.callId });
    cleanup();
    endCall();
  };

  const formatDuration = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-dark-950 z-50 flex flex-col">
      {/* Remote video / avatar */}
      <div className="flex-1 relative flex items-center justify-center">
        {call?.type === 'video' ? (
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-4">
            <Avatar user={targetUser} size="2xl" />
            <p className="text-xl font-semibold text-white">
              {targetUser?.displayName || targetUser?.username}
            </p>
            <p className="text-dark-400 text-sm">
              {isConnected ? formatDuration(callDuration) : 'Calling...'}
            </p>
          </div>
        )}

        {/* Local video PIP */}
        {call?.type === 'video' && !isVideoOff && (
          <div className="absolute bottom-6 right-6 w-32 h-24 rounded-xl overflow-hidden border-2 border-dark-700 shadow-xl">
            <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          </div>
        )}

        {/* Duration overlay */}
        {isConnected && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/40 px-3 py-1 rounded-full">
            <span className="text-white text-sm font-mono">{formatDuration(callDuration)}</span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 py-8 bg-gradient-to-t from-dark-950 to-transparent">
        <button
          className={classNames(
            'w-14 h-14 rounded-full flex items-center justify-center transition-colors',
            isMuted ? 'bg-red-500/20 text-red-400' : 'bg-dark-700 text-white hover:bg-dark-600'
          )}
          onClick={toggleMute}
        >
          {isMuted ? <RiMicOffLine size={22} /> : <RiMicLine size={22} />}
        </button>

        <button
          className="w-16 h-16 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white transition-colors shadow-lg"
          onClick={handleHangup}
        >
          <RiPhoneLine size={26} />
        </button>

        {call?.type === 'video' && (
          <button
            className={classNames(
              'w-14 h-14 rounded-full flex items-center justify-center transition-colors',
              isVideoOff ? 'bg-red-500/20 text-red-400' : 'bg-dark-700 text-white hover:bg-dark-600'
            )}
            onClick={toggleVideo}
          >
            {isVideoOff ? <RiCameraOffLine size={22} /> : <RiVideoLine size={22} />}
          </button>
        )}
      </div>
    </div>
  );
}
