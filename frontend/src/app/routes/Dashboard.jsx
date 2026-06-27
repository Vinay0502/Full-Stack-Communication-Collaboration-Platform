import ChatList from '../../components/chat/ChatList';

export default function Dashboard() {
  return (
    <>
      <ChatList />
      <div className="flex-1 flex flex-col items-center justify-center bg-dark-900 gap-5">
        <div className="w-24 h-24 bg-brand-500/10 rounded-3xl flex items-center justify-center">
          <span className="text-5xl">💬</span>
        </div>
        <div className="text-center">
          <h2 className="text-xl font-semibold text-dark-200 mb-1">Your Messages</h2>
          <p className="text-dark-500 text-sm max-w-xs">
            Select a conversation from the list or start a new one to begin chatting.
          </p>
        </div>
        <div className="flex flex-col items-center gap-2 text-xs text-dark-600">
          <p>💡 Tip: Press <kbd className="bg-dark-800 px-1.5 py-0.5 rounded text-dark-400">⌘K</kbd> to quickly search</p>
        </div>
      </div>
    </>
  );
}
