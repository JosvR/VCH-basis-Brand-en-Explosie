import { useEffect, useState } from 'react';
import ImageViewer from './image-viewer';
import { Check, ZoomIn } from 'lucide-react';
import questionData from './questions.json';
type Question = typeof questionData[number] & { reviewImage?: {src:string; caption:string} };
const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
const hasKey = (key: string | undefined, letter: string) => !!key?.split(',').map(v => v.trim()).includes(letter);
export function answerHeading(q: Question) {
  const keys = q.key.split(',').map(key => key.trim());
  return q.multi ? 'Juiste antwoorden: ' + keys.slice(0, -1).join(', ') + ' en ' + keys.at(-1) : 'Juist antwoord: ' + q.key;
}
export default function QuestionView({ q, choice, onChoose, onPending, disabled, revealed, large = false }: { q: Question; choice?: number; onChoose?: (n: number) => void; onPending?: (pending: boolean) => void; disabled?: boolean; revealed?: boolean; large?: boolean }) {
  const [draft, setDraft] = useState(choice || 0);
  const [expanded, setExpanded] = useState<string | null>(null);
  const pictures = q.images.map((src, i) => ({
    src, caption: q.captions[i],
    alt: q.imageDescriptions?.[i] || q.captions[i] || q.title,
  }));
  if (revealed && q.reviewImage) {
    pictures.push({ ...q.reviewImage, alt: q.reviewImage.caption });
  }
  const selected = pictures.find(picture => picture.src === expanded);
  useEffect(() => { setDraft(choice || 0); }, [q.n, choice]);
  useEffect(() => { setExpanded(null); }, [q.n, revealed]);
  useEffect(() => { onPending?.(q.multi && draft !== (choice || 0)); }, [draft, choice, q.n, q.multi, onPending]);
  const visibleChoice = q.multi && onChoose ? draft : (choice || 0);
  const gallery = <div className={pictures.length > 1 ? 'question-gallery' : ''}>
    {pictures.map(({src, alt, caption}) => <figure key={src} className={src === q.reviewImage?.src ? 'review-figure' : undefined}>
      <button type="button" className="image-button" aria-label={`Vergroot ${alt}`} onClick={() => setExpanded(src)}>
        <img src={src} className="full-image" alt={alt} />
        <span className="image-zoom"><ZoomIn size={16} /> Vergroten</span>
      </button>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>)}
  </div>;
  return <article className={`question-view ${large ? 'large' : ''}`}>
    <div className="question-text"><p className="eyebrow">VRAAG {q.n} VAN 12 <span>· {q.title}</span></p><h2>{q.stem}</h2>
      {q.multi && onChoose && <p className="multi-hint">Vink alle juiste antwoorden aan. Sla daarna je keuze op.</p>}
      <div className="options" role={onChoose ? q.multi ? 'group' : 'radiogroup' : undefined} aria-label="Antwoordmogelijkheden">{q.options.map((option, i) => {
        const isChosen = !!(visibleChoice & (1 << i)), isCorrect = revealed && hasKey(q.key, letters[i]);
        const content = <><span className="option-letter">{letters[i]}</span><span className="option-text">{option}</span><span className="option-mark">{isCorrect ? <Check size={21} aria-label="Juist antwoord" /> : isChosen ? <span className="chosen-dot" /> : null}</span></>;
        const cls = `option ${isChosen ? 'chosen' : ''} ${isCorrect ? 'correct' : ''} ${revealed && isChosen && !isCorrect ? 'incorrect' : ''}`;
        return onChoose ? <button key={i} type="button" role={q.multi ? 'checkbox' : 'radio'} aria-checked={isChosen} className={cls} disabled={disabled} onClick={() => q.multi ? setDraft(v => v ^ (1 << i)) : onChoose(1 << i)}>{content}</button> : <div key={i} className={cls}>{content}</div>;
      })}</div>
      {q.multi && onChoose && <div className="multi-save"><button className="btn primary" disabled={disabled || !draft || draft === choice} onClick={() => onChoose(draft)}><Check size={18} /> Antwoorden opslaan</button><span role="status">{draft === choice ? 'Je keuze is opgeslagen.' : 'Je keuze is nog niet opgeslagen.'}</span>{draft !== (choice || 0) && <button className="text-btn" onClick={() => setDraft(choice || 0)}>Wijziging ongedaan maken</button>}</div>}
      {revealed && q.explain && <div className="answer-explanation"><p><Check size={19} /> {answerHeading(q)}</p><div>{q.explain}</div></div>}
    </div>
    <aside className="question-media" data-question={q.n}>
      {gallery}
      {revealed && q.safetyNote && <p className="safety-note">{q.safetyNote}</p>}
    </aside>
    {selected && <ImageViewer key={selected.src} src={selected.src} alt={selected.alt} onClose={() => setExpanded(null)} />}
  </article>;
}


