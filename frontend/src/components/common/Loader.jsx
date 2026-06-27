export default function Loader({ fullscreen = false, size = 'md', text }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };

  const spinner = (
    <div className={`${sizes[size]} border-2 border-dark-600 border-t-brand-500 rounded-full animate-spin`} />
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 bg-dark-900 flex flex-col items-center justify-center gap-4 z-50">
        <div className="w-16 h-16 border-3 border-dark-700 border-t-brand-500 rounded-full animate-spin" />
        {text && <p className="text-dark-400 text-sm">{text}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-2 p-4">
      {spinner}
      {text && <p className="text-dark-400 text-xs">{text}</p>}
    </div>
  );
}
