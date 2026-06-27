import { useState } from 'react';
import {
  RiMicLine, RiMicOffLine, RiVideoLine, RiCameraOffLine,
  RiPhoneLine, RiScreenShareLine, RiScreenShareStopLine,
  RiVolumeUpLine, RiVolumeMuteLine,
} from 'react-icons/ri';
import { classNames } from '../../utils/helpers';

export default function CallControls({ onHangup, showVideo = true, stream }) {
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [deafen, setDeafen] = useState(false);

  const toggleMic = () => {
    const track = stream?.getAudioTracks()[0];
    if (track) { track.enabled = muted; setMuted(!muted); }
  };

  const toggleVideo = () => {
    const track = stream?.getVideoTracks()[0];
    if (track) { track.enabled = videoOff; setVideoOff(!videoOff); }
  };

  const toggleShare = async () => {
    if (!sharing) {
      try {
        await navigator.mediaDevices.getDisplayMedia({ video: true });
        setSharing(true);
      } catch (_) {}
    } else {
      setSharing(false);
    }
  };

  const controls = [
    { icon: muted ? RiMicOffLine : RiMicLine, active: !muted, label: muted ? 'Unmute' : 'Mute', action: toggleMic },
    ...(showVideo ? [{ icon: videoOff ? RiCameraOffLine : RiVideoLine, active: !videoOff, label: videoOff ? 'Start Video' : 'Stop Video', action: toggleVideo }] : []),
    { icon: sharing ? RiScreenShareStopLine : RiScreenShareLine, active: !sharing, label: sharing ? 'Stop Share' : 'Share Screen', action: toggleShare },
    { icon: deafen ? RiVolumeMuteLine : RiVolumeUpLine, active: !deafen, label: deafen ? 'Undeafen' : 'Deafen', action: () => setDeafen(!deafen) },
  ];

  return (
    <div className="flex items-center justify-center gap-3 py-4">
      {controls.map(({ icon: Icon, active, label, action }) => (
        <button
          key={label}
          onClick={action}
          title={label}
          className={classNames(
            'w-12 h-12 rounded-full flex items-center justify-center transition-colors',
            active ? 'bg-dark-700 hover:bg-dark-600 text-white' : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
          )}
        >
          <Icon size={20} />
        </button>
      ))}
      <button
        onClick={onHangup}
        className="w-12 h-12 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white transition-colors"
        title="End Call"
      >
        <RiPhoneLine size={22} />
      </button>
    </div>
  );
}
