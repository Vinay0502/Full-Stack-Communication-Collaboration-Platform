import { useState } from 'react';
import Modal, { ModalBody, ModalFooter } from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import GroupMembers from './GroupMembers';
import { chatService } from '../../services/chatService';
import { useAuth } from '../../contexts/AuthContext';
import { useChatStore } from '../../store/chatStore';
import { RiSettings4Line, RiGroupLine, RiDeleteBinLine } from 'react-icons/ri';
import toast from 'react-hot-toast';
import { classNames } from '../../utils/helpers';

export default function GroupSettings({ conversation, onClose }) {
  const { user } = useAuth();
  const { updateConversation } = useChatStore();
  const [tab, setTab] = useState('settings');
  const [name, setName] = useState(conversation?.name || '');
  const [description, setDescription] = useState(conversation?.description || '');
  const [saving, setSaving] = useState(false);

  const isAdmin = conversation?.participants?.find(
    p => (p.user?._id || p.user) === user?._id
  )?.role === 'admin';

  const handleSave = async () => {
    setSaving(true);
    try {
      await chatService.updateGroup({ groupId: conversation._id, name, description });
      updateConversation(conversation._id, { name, description });
      toast.success('Group updated!');
      onClose();
    } catch {
      toast.error('Failed to update group');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this group?')) return;
    try {
      await chatService.deleteGroup(conversation._id);
      toast.success('Group deleted');
      onClose();
    } catch {
      toast.error('Failed to delete group');
    }
  };

  const tabs = [
    { id: 'settings', label: 'Settings', icon: RiSettings4Line },
    { id: 'members', label: `Members (${conversation?.participants?.length || 0})`, icon: RiGroupLine },
  ];

  return (
    <Modal isOpen onClose={onClose} title="Group Settings" size="lg">
      {/* Tabs */}
      <div className="flex border-b border-dark-700 px-6">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={classNames(
              'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px',
              tab === id
                ? 'border-brand-500 text-brand-400'
                : 'border-transparent text-dark-400 hover:text-dark-200'
            )}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      <ModalBody>
        {tab === 'settings' && (
          <div className="space-y-4">
            <Input
              label="Group Name"
              value={name}
              onChange={e => setName(e.target.value)}
              disabled={!isAdmin}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-dark-200">Description</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                disabled={!isAdmin}
                rows={3}
                className="w-full bg-dark-800 border border-dark-600 text-dark-100 placeholder-dark-500
                           rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 resize-none
                           disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
            {isAdmin && (
              <div className="pt-4 border-t border-dark-700">
                <p className="text-xs font-semibold text-red-400 mb-3 uppercase tracking-wide">Danger Zone</p>
                <Button
                  variant="danger"
                  icon={<RiDeleteBinLine size={14} />}
                  onClick={handleDelete}
                >
                  Delete Group
                </Button>
              </div>
            )}
          </div>
        )}

        {tab === 'members' && (
          <GroupMembers
            conversation={conversation}
            onAddMember={() => {}}
          />
        )}
      </ModalBody>

      {tab === 'settings' && isAdmin && (
        <ModalFooter>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} loading={saving}>Save Changes</Button>
        </ModalFooter>
      )}
    </Modal>
  );
}
