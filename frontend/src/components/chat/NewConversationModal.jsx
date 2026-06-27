import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal, { ModalBody, ModalFooter } from '../common/Modal';
import Input from '../common/Input';
import Avatar from '../common/Avatar';
import Button from '../common/Button';
import { chatService } from '../../services/chatService';
import { useChatStore } from '../../store/chatStore';
import { RiSearch2Line } from 'react-icons/ri';
import toast from 'react-hot-toast';

export default function NewConversationModal({ onClose }) {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [searching, setSearching] = useState(false);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const { addConversation } = useChatStore();

  const handleSearch = async (q) => {
    setQuery(q);
    if (q.length < 2) { setUsers([]); return; }
    setSearching(true);
    try {
      const { data } = await chatService.searchUsers(q);
      setUsers(data.data.users);
    } catch (_) {} finally { setSearching(false); }
  };

  const handleCreate = async () => {
    if (!selected) return;
    setCreating(true);
    try {
      const { data } = await chatService.createConversation({
        type: 'direct',
        participantIds: [selected._id],
      });
      const conversation = data.data.conversation;
      addConversation(conversation);
      navigate(`/channels/@me/${conversation._id}`);
      onClose();
    } catch {
      toast.error('Failed to start conversation');
    } finally {
      setCreating(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title="New Message">
      <ModalBody>
        <Input
          value={query}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search for a user..."
          icon={<RiSearch2Line size={16} />}
          autoFocus
        />
        {selected && (
          <div className="mt-3 flex items-center gap-3 p-3 bg-brand-500/10 border border-brand-500/30 rounded-lg">
            <Avatar user={selected} size="sm" showStatus />
            <div className="flex-1">
              <p className="text-sm font-medium text-dark-100">{selected.displayName || selected.username}</p>
              <p className="text-xs text-dark-500">@{selected.username}</p>
            </div>
            <button
              className="text-dark-400 hover:text-dark-200 text-lg"
              onClick={() => setSelected(null)}
            >×</button>
          </div>
        )}
        <div className="mt-3 space-y-1 max-h-60 overflow-y-auto scrollbar-thin">
          {searching && <p className="text-xs text-dark-500 text-center py-3">Searching...</p>}
          {!searching && users.map(u => (
            <div
              key={u._id}
              className="flex items-center gap-3 p-2 hover:bg-dark-750 rounded-lg cursor-pointer transition-colors"
              onClick={() => setSelected(u)}
            >
              <Avatar user={u} size="sm" showStatus />
              <div>
                <p className="text-sm font-medium text-dark-100">{u.displayName || u.username}</p>
                <p className="text-xs text-dark-500">@{u.username}</p>
              </div>
            </div>
          ))}
          {!searching && query.length >= 2 && users.length === 0 && (
            <p className="text-xs text-dark-500 text-center py-3">No users found</p>
          )}
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleCreate} disabled={!selected} loading={creating}>
          Open Chat
        </Button>
      </ModalFooter>
    </Modal>
  );
}
