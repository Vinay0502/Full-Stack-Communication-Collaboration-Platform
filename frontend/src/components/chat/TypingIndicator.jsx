export default function TypingIndicator({ userIds, participants }) {
  const names = userIds.map(uid => {
    const p = participants?.find(p => (p.user?._id || p.user) === uid);
    return p?.user?.displayName || p?.user?.username || 'Someone';
  });

  const label = names.length === 1
    ? `${names[0]} is typing...`
    : names.length === 2
    ? `${names[0]} and ${names[1]} are typing...`
    : 'Several people are typing...';

  return (
    <div className="flex items-center gap-2 px-2 py-1">
      <div className="flex items-center gap-0.5 bg-dark-800 px-3 py-2 rounded-2xl rounded-bl-sm">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="w-2 h-2 bg-dark-400 rounded-full"
            style={{
              animation: `bounceDot 1.4s ease-in-out infinite`,
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>
      <span className="text-xs text-dark-500">{label}</span>
    </div>
  );
}
