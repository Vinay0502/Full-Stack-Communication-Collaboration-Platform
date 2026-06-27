import ChatList from '../../components/chat/ChatList';

export default function Mentions() {
  return (
    <>
      <ChatList />
      <div className="flex-1 flex flex-col items-center justify-center bg-dark-900 gap-5">
      <div className="w-24 h-24 bg-brand-500/10 rounded-3xl flex items-center justify-center">
        <span className="text-5xl">@</span>
      </div>
      <div className="text-center">
        <h2 className="text-xl font-semibold text-dark-200 mb-1">Mentions</h2>
        <p className="text-dark-500 text-sm max-w-xs">
          All messages where you were mentioned will appear here.
        </p>
      </div>
    </div>
    </>
  );
}
