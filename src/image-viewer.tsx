import { useLayoutEffect, useRef, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';

const steps = [1, 1.5, 2, 3, 4];

export default function ImageViewer({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [ratio, setRatio] = useState(1);
  const zoom = steps[step];
  const change = (delta: number) => setStep(i => Math.max(0, Math.min(steps.length - 1, i + delta)));

  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  useLayoutEffect(() => {
    const box = viewport.current!;
    box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2;
    box.scrollTop = (box.scrollHeight - box.clientHeight) / 2;
  }, [zoom, ratio]);

  return <dialog ref={dialog} className="image-dialog" aria-label={alt}
    onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    onKeyDown={e => {
      e.stopPropagation();
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '+' || e.key === '=') change(1);
      if (e.key === '-') change(-1);
      if (e.key === '0') setStep(0);
    }}>
    <div className="viewer-toolbar">
      <strong>{alt}</strong>
      <button type="button" aria-label="Uitzoomen" disabled={!step} onClick={() => change(-1)}><Minus size={20} /></button>
      <button type="button" title="Afbeelding passend maken" aria-label="Afbeelding passend maken" onClick={() => setStep(0)}>
        <span aria-live="polite">{Math.round(zoom * 100)}%</span>
      </button>
      <button type="button" aria-label="Inzoomen" disabled={step === steps.length - 1} onClick={() => change(1)}><Plus size={20} /></button>
      <button type="button" className="image-dialog-close" onClick={onClose}><X size={20} /> Sluiten</button>
    </div>
    <div className="viewer-viewport" ref={viewport} tabIndex={0} role="region" aria-label="Vergrote afbeelding">
      <img src={src} alt={alt} onLoad={e => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
        style={{ width: `min(${zoom * 100}cqw, ${zoom * ratio * 100}cqh)` }} />
    </div>
  </dialog>;
}
