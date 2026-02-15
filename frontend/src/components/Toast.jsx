import React, { useEffect, useState } from 'react';
import './Toast.css';

const ICONS = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };

const Toast = ({ message, type = 'info', onClose, duration = 3500 }) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setExiting(true), duration - 350);
    const t2 = setTimeout(onClose, duration);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, [duration, onClose]);

  const handleClose = () => { setExiting(true); setTimeout(onClose, 350); };

  return (
    <div className={`toast toast-${type}${exiting ? ' toast-exit' : ''}`}>
      <span className="toast-icon">{ICONS[type]}</span>
      <span className="toast-msg">{message}</span>
      <button className="toast-close" onClick={handleClose} aria-label="Fermer">×</button>
      <div className="toast-progress" style={{ animationDuration: `${duration}ms` }} />
    </div>
  );
};

export default Toast;
