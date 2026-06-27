import { useState } from 'react';
import Modal, { ModalBody, ModalFooter } from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { chatService } from '../../services/chatService';
import { useChatStore } from '../../store/chatStore';
import { RiHashtag, RiLinkM, RiDeleteBinLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

export default function ChannelSettings({ channel, onClose }) {
  const [name, setName] = useState(channel?.name || '');
  const [description, setDescription] = useState(channel?.description || '');
  const [saving, setSaving] = useState(false);
  const { updateConversation } = useChatStore();

  const handleSave = async () => {
    setSaving(true);
    try {
      await chatService.updateChannel?.({ channelId: channel._id, name, description });
      updateConversation(channel._id, { name, description });
      toast.success('Channel updated!');
      onClose();
    } catch {
      toast.error('Failed to update channel');
    } finally {
      setSaving(false);
    }
  };

  const handleLeave = async () => {
    try {
      await chatService.leaveChannel(channel._id);
      toast.success('Left channel');
      onClose();
    } catch {
      toast.error('Failed to leave channel');
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Channel Settings">
      <ModalBody className="space-y-4">
        <Input
          label="Channel Name"
          value={name}
          onChange={e => setName(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
          icon={<RiHashtag size={16} />}
        />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-dark-200">Topic / Description</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            placeholder="What's this channel about?"
            className="w-full bg-dark-800 border border-dark-600 text-dark-100 placeholder-dark-500
                       rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 resize-none"
          />
        </div>
        {channel?.inviteCode && (
          <div className="p-3 bg-dark-800 rounded-xl flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-dark-500 mb-0.5">Invite Code</p>
              <p className="text-sm font-mono text-brand-300">{channel.inviteCode}</p>
            </div>
            <button
              className="btn-ghost p-2 text-dark-400"
              onClick={() => {
                navigator.clipboard.writeText(channel.inviteCode);
                toast.success('Invite code copied!');
              }}
            >
              <RiLinkM size={16} />
            </button>
          </div>
        )}
        <div className="pt-2 border-t border-dark-700">
          <Button
            variant="danger"
            icon={<RiDeleteBinLine size={14} />}
            size="sm"
            onClick={handleLeave}
          >
            Leave Channel
          </Button>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} loading={saving}>Save Changes</Button>
      </ModalFooter>
    </Modal>
  );
}
