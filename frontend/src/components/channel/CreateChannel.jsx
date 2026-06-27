import { useState } from 'react';
import Modal, { ModalBody, ModalFooter } from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import { chatService } from '../../services/chatService';
import { useChatStore } from '../../store/chatStore';
import { RiLockLine, RiHashtag } from 'react-icons/ri';
import toast from 'react-hot-toast';

export default function CreateChannel({ onClose }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [loading, setLoading] = useState(false);
  const { addConversation } = useChatStore();

  const handleCreate = async () => {
    if (!name.trim()) return toast.error('Channel name is required');
    setLoading(true);
    try {
      const { data } = await chatService.createChannel({ name: name.trim(), description, isPrivate });
      addConversation(data.data.channel);
      onClose();
      toast.success(`#${name} channel created!`);
    } catch {
      toast.error('Failed to create channel');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Create Channel">
      <ModalBody className="space-y-4">
        <Input
          label="Channel Name"
          value={name}
          onChange={e => setName(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
          placeholder="e.g. general-chat"
          icon={<RiHashtag size={16} />}
          autoFocus
        />
        <Input
          label="Description (optional)"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="What's this channel for?"
        />
        <label className="flex items-center justify-between p-3 bg-dark-800 rounded-lg cursor-pointer hover:bg-dark-750 transition-colors">
          <div className="flex items-center gap-3">
            <RiLockLine size={18} className="text-dark-400" />
            <div>
              <p className="text-sm font-medium text-dark-200">Private Channel</p>
              <p className="text-xs text-dark-500">Only invited members can join</p>
            </div>
          </div>
          <div
            className={`w-11 h-6 rounded-full transition-colors ${isPrivate ? 'bg-brand-500' : 'bg-dark-600'}`}
            onClick={() => setIsPrivate(!isPrivate)}
          >
            <div className={`w-5 h-5 bg-white rounded-full mt-0.5 transition-transform shadow ${isPrivate ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
          </div>
        </label>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleCreate} loading={loading} disabled={!name.trim()}>
          Create Channel
        </Button>
      </ModalFooter>
    </Modal>
  );
}
