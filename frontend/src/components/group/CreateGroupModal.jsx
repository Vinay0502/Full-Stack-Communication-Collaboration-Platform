import { useState } from 'react';
import Modal, { ModalBody, ModalFooter } from '../common/Modal';
import Input from '../common/Input';
import Button from '../common/Button';
import Avatar from '../common/Avatar';
import { chatService } from '../../services/chatService';
import { useChatStore } from '../../store/chatStore';
import { RiSearch2Line, RiCloseLine } from 'react-icons/ri';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function CreateGroupModal({ onClose }) {
  const [step, setStep] = useState(1); // 1: name, 2: members
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const { addConversation } = useChatStore();
  const navigate = useNavigate();

  const handleSearch = async (q) => {
    setQuery(q);
    if (q.length < 2) { setUsers([]); return; }
    try {
      const { data } = await chatService.searchUsers(q);
      setUsers(data.data.users.filter(u => !selected.find(s => s._id === u._id)));
    } catch (_) {}
  };

  const toggleSelect = (user) => {
    setSelected(prev =>
      prev.find(u => u._id === user._id)
        ? prev.filter(u => u._id !== user._id)
        : [...prev, user]
    );
  };

  const handleCreate = async () => {
    if (!name.trim()) return toast.error('Group name is required');
    setLoading(true);
    try {
      const { data } = await chatService.createGroup({
        name: name.trim(),
        description,
        memberIds: selected.map(u => u._id),
      });
      addConversation(data.data.group);
      navigate(`/channels/@me/${data.data.group._id}`);
      onClose();
      toast.success('Group created!');
    } catch {
      toast.error('Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="Create Group">
      <ModalBody>
        {step === 1 ? (
          <div className="space-y-4">
            <Input
              label="Group Name"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Team Standup"
              autoFocus
            />
            <Input
              label="Description (optional)"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="What's this group about?"
            />
          </div>
        ) : (
          <div>
            <Input
              value={query}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search members..."
              icon={<RiSearch2Line size={16} />}
              autoFocus
            />
            {selected.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {selected.map(u => (
                  <div key={u._id} className="flex items-center gap-1.5 bg-brand-500/20 text-brand-300 px-2.5 py-1 rounded-full text-xs">
                    {u.displayName || u.username}
                    <button onClick={() => toggleSelect(u)}><RiCloseLine size={13} /></button>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-3 space-y-1 max-h-48 overflow-y-auto scrollbar-thin">
              {users.map(u => (
                <div
                  key={u._id}
                  className="flex items-center gap-3 p-2 hover:bg-dark-750 rounded-lg cursor-pointer"
                  onClick={() => toggleSelect(u)}
                >
                  <Avatar user={u} size="sm" />
                  <span className="text-sm text-dark-200">{u.displayName || u.username}</span>
                  {selected.find(s => s._id === u._id) && (
                    <span className="ml-auto text-brand-400 text-xs">✓</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </ModalBody>
      <ModalFooter>
        {step === 2 && <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>}
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        {step === 1 ? (
          <Button onClick={() => setStep(2)} disabled={!name.trim()}>Next</Button>
        ) : (
          <Button onClick={handleCreate} loading={loading}>Create Group</Button>
        )}
      </ModalFooter>
    </Modal>
  );
}
