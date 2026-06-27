import { useState } from 'react';
import { RiMenuLine, RiCloseLine } from 'react-icons/ri';
import Sidebar from './Sidebar';
import { classNames } from '../../utils/helpers';

export default function MobileSidebar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        className="lg:hidden fixed top-4 left-4 z-40 btn-ghost p-2 bg-dark-800 rounded-lg"
        onClick={() => setIsOpen(true)}
      >
        <RiMenuLine size={20} />
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 z-40 animate-fade-in"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer */}
      <div className={classNames(
        'lg:hidden fixed left-0 top-0 bottom-0 z-50 transition-transform duration-300',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <Sidebar />
        <button
          className="absolute top-4 right-4 btn-ghost text-dark-300"
          onClick={() => setIsOpen(false)}
        >
          <RiCloseLine size={20} />
        </button>
      </div>
    </>
  );
}
