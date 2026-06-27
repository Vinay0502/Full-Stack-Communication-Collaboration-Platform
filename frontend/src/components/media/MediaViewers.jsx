import { useState } from 'react';
import { createPortal } from 'react-dom';
import { RiCloseLine, RiDownloadLine, RiZoomInLine, RiZoomOutLine } from 'react-icons/ri';
import { API_URL } from '../../utils/constants';
import { formatFileSize } from '../../utils/helpers';

// ─── Image Viewer ─────────────────────────────────────────────────────────────
export function ImageViewer({ src, alt, onClose }) {
  const [zoom, setZoom] = useState(1);
  const url = src.startsWith('http') ? src : `${API_URL}${src}`;

  return createPortal(
    <div
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <button
          className="btn-ghost bg-dark-800/60 p-2 text-white rounded-lg"
          onClick={(e) => { e.stopPropagation(); setZoom(z => Math.min(z + 0.25, 3)); }}
        >
          <RiZoomInLine size={18} />
        </button>
        <button
          className="btn-ghost bg-dark-800/60 p-2 text-white rounded-lg"
          onClick={(e) => { e.stopPropagation(); setZoom(z => Math.max(z - 0.25, 0.5)); }}
        >
          <RiZoomOutLine size={18} />
        </button>
        <a
          href={url}
          download
          className="btn-ghost bg-dark-800/60 p-2 text-white rounded-lg"
          onClick={e => e.stopPropagation()}
        >
          <RiDownloadLine size={18} />
        </a>
        <button className="btn-ghost bg-dark-800/60 p-2 text-white rounded-lg" onClick={onClose}>
          <RiCloseLine size={18} />
        </button>
      </div>
      <img
        src={url}
        alt={alt || 'Image'}
        style={{ transform: `scale(${zoom})`, transition: 'transform 0.2s ease' }}
        className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg"
        onClick={e => e.stopPropagation()}
      />
    </div>,
    document.body
  );
}

// ─── Video Viewer ─────────────────────────────────────────────────────────────
export function VideoViewer({ src, onClose }) {
  const url = src.startsWith('http') ? src : `${API_URL}${src}`;
  return createPortal(
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="relative max-w-4xl w-full mx-4" onClick={e => e.stopPropagation()}>
        <button className="absolute -top-10 right-0 btn-ghost text-white" onClick={onClose}>
          <RiCloseLine size={22} />
        </button>
        <video src={url} controls autoPlay className="w-full rounded-xl shadow-2xl" />
      </div>
    </div>,
    document.body
  );
}

// ─── Audio Player ─────────────────────────────────────────────────────────────
export function AudioPlayer({ src, name, duration }) {
  const url = src.startsWith('http') ? src : `${API_URL}${src}`;
  return (
    <div className="flex items-center gap-3 p-3 bg-dark-800 rounded-xl max-w-xs">
      <div className="w-9 h-9 bg-brand-500/20 rounded-full flex items-center justify-center shrink-0">
        🎵
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-dark-300 truncate mb-1">{name || 'Voice Message'}</p>
        <audio controls src={url} className="w-full h-7" style={{ filter: 'invert(0.8)' }} />
      </div>
    </div>
  );
}

// ─── File Preview ─────────────────────────────────────────────────────────────
export function FilePreview({ url, name, size, mimeType }) {
  const fullUrl = url.startsWith('http') ? url : `${API_URL}${url}`;
  const icon = mimeType?.includes('pdf') ? '📄' :
    mimeType?.includes('word') ? '📝' :
    mimeType?.includes('sheet') || mimeType?.includes('excel') ? '📊' :
    mimeType?.includes('zip') ? '🗜️' : '📎';

  return (
    <a
      href={fullUrl}
      target="_blank"
      rel="noopener noreferrer"
      download={name}
      className="flex items-center gap-3 p-3 bg-dark-800 hover:bg-dark-750 rounded-xl max-w-xs transition-colors group"
    >
      <div className="w-10 h-10 bg-brand-500/10 rounded-xl flex items-center justify-center text-xl shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-dark-200 truncate group-hover:text-dark-100">{name}</p>
        {size && <p className="text-xs text-dark-500">{formatFileSize(size)}</p>}
      </div>
      <RiDownloadLine size={16} className="text-dark-500 group-hover:text-dark-300 shrink-0" />
    </a>
  );
}
