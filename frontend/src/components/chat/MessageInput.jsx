import { useState, useRef, useCallback } from 'react';
import {
  RiAddLine, RiEmotionLine, RiMicLine, RiSendPlane2Line,
  RiImageLine, RiAttachment2, RiMicOffLine, RiFileGifLine,
} from 'react-icons/ri';
import EmojiPicker from 'emoji-picker-react';
import { chatService } from '../../services/chatService';
import { classNames } from '../../utils/helpers';
import SmartReply from '../ai/SmartReply';
import toast from 'react-hot-toast';

export default function MessageInput({
  conversationId, onSend, onTyping, onStopTyping, sending, placeholder
}) {
  const [content, setContent] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [uploading, setUploading] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const handleInput = (e) => {
    setContent(e.target.value);
    // Auto-resize textarea
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 150) + 'px';
    onTyping?.();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = useCallback(() => {
    const trimmed = content.trim();
    if (!trimmed || sending) return;
    onSend({ content: trimmed, type: 'text' });
    setContent('');
    onStopTyping?.();
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.focus();
    }
  }, [content, sending, onSend, onStopTyping]);

  const handleEmojiSelect = (emojiData) => {
    setContent(prev => prev + emojiData.emoji);
    setShowEmoji(false);
    textareaRef.current?.focus();
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setShowAttachMenu(false);
    try {
      const { data } = await chatService.uploadImage(file);
      onSend({ content: '', type: 'image', media: data.data });
    } catch {
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setShowAttachMenu(false);
    try {
      const { data } = await chatService.uploadFile(file);
      onSend({ content: content.trim(), type: 'file', media: data.data });
      setContent('');
    } catch {
      toast.error('Failed to upload file');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      mediaRecorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach(t => t.stop());
        setUploading(true);
        try {
          const { data } = await chatService.uploadVoice(blob);
          onSend({ content: '', type: 'audio', media: data.data });
        } catch {
          toast.error('Failed to send voice message');
        } finally {
          setUploading(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch {
      toast.error('Microphone access denied');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  return (
    <div className="px-4 pb-4">
      <div className="bg-dark-750 rounded-xl border border-dark-700 focus-within:border-dark-600 transition-colors">
        {/* Textarea */}
        <div className="flex items-end gap-2 px-3 pt-3 pb-2">
          <button
            className="btn-ghost p-1.5 text-dark-400 shrink-0 mb-0.5"
            onClick={() => setShowAttachMenu(!showAttachMenu)}
          >
            <RiAddLine size={20} />
          </button>

          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || 'Type a message...'}
            rows={1}
            disabled={uploading}
            className="flex-1 bg-transparent text-dark-100 placeholder-dark-500 text-sm
                       outline-none resize-none leading-relaxed py-0.5 max-h-[150px]
                       scrollbar-thin disabled:opacity-50"
          />

          <div className="flex items-center gap-0.5 shrink-0 mb-0.5">
            <button
              className="btn-ghost p-1.5 text-dark-400"
              onClick={() => setShowEmoji(!showEmoji)}
            >
              <RiFileGifLine size={18} />
            </button>
            <button
              className="btn-ghost p-1.5 text-dark-400"
              onClick={() => setShowEmoji(!showEmoji)}
            >
              <RiEmotionLine size={18} />
            </button>
            <div className="hidden sm:flex items-center ml-2">
              <SmartReply
                messageContent={content.trim()}
                onSelect={(text) => setContent(prev => prev ? `${prev} ${text}` : text)}
              />
            </div>
            {content.trim() ? (
              <button
                className="ml-1 bg-brand-500 hover:bg-brand-600 p-1.5 rounded-lg text-white transition-colors disabled:opacity-50"
                onClick={handleSend}
                disabled={sending || uploading}
              >
                {sending ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <RiSendPlane2Line size={18} />
                )}
              </button>
            ) : (
              <button
                className={classNames(
                  'ml-1 p-1.5 rounded-lg transition-colors',
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'btn-ghost text-dark-400'
                )}
                onClick={isRecording ? stopRecording : startRecording}
                disabled={uploading}
              >
                {isRecording ? <RiMicOffLine size={18} /> : <RiMicLine size={18} />}
              </button>
            )}
          </div>
        </div>

        {/* Upload progress */}
        {uploading && (
          <div className="px-4 pb-2">
            <div className="flex items-center gap-2 text-xs text-dark-400">
              <div className="w-3 h-3 border border-brand-500 border-t-transparent rounded-full animate-spin" />
              Uploading...
            </div>
          </div>
        )}
      </div>

      {/* Emoji picker */}
      {showEmoji && (
        <div className="absolute bottom-24 right-8 z-50 shadow-2xl">
          <EmojiPicker
            onEmojiClick={handleEmojiSelect}
            theme="dark"
            height={380}
            width={340}
            searchDisabled={false}
            skinTonesDisabled
            previewConfig={{ showPreview: false }}
          />
        </div>
      )}

      {/* Attach menu */}
      {showAttachMenu && (
        <div className="absolute bottom-24 left-16 z-50 bg-dark-800 border border-dark-700 rounded-xl p-2 shadow-2xl">
          <button
            className="flex items-center gap-3 px-4 py-2.5 hover:bg-dark-750 rounded-lg w-full text-sm text-dark-200 transition-colors"
            onClick={() => imageInputRef.current?.click()}
          >
            <RiImageLine size={18} className="text-blue-400" />
            Image / Video
          </button>
          <button
            className="flex items-center gap-3 px-4 py-2.5 hover:bg-dark-750 rounded-lg w-full text-sm text-dark-200 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <RiAttachment2 size={18} className="text-green-400" />
            File
          </button>
          <input ref={imageInputRef} type="file" accept="image/*,video/*" hidden onChange={handleImageUpload} />
          <input ref={fileInputRef} type="file" hidden onChange={handleFileUpload} />
        </div>
      )}

      {/* Click outside handler */}
      {(showEmoji || showAttachMenu) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => { setShowEmoji(false); setShowAttachMenu(false); }}
        />
      )}
    </div>
  );
}
