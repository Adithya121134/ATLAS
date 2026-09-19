import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    QRCode?: any;
  }
}

interface QrCodeProps {
  value: string;
  size?: number;
}

export const QrCode: React.FC<QrCodeProps> = ({ value, size = 190 }) => {
  const nodeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = nodeRef.current;
    if (!node || !value) return;
    node.innerHTML = '';

    const render = () => {
      if (!window.QRCode || !nodeRef.current) return false;
      nodeRef.current.innerHTML = '';
      new window.QRCode(nodeRef.current, {
        text: value,
        width: size,
        height: size,
        colorDark: '#0f172a',
        colorLight: '#ffffff',
        correctLevel: window.QRCode.CorrectLevel?.M,
      });
      return true;
    };

    if (render()) return;
    const timer = window.setInterval(() => {
      if (render()) window.clearInterval(timer);
    }, 100);
    return () => window.clearInterval(timer);
  }, [value, size]);

  return <div ref={nodeRef} className="inline-flex items-center justify-center rounded-xl bg-white p-3 border border-slate-200" />;
};
