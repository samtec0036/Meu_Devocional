import { useState, useEffect, useRef } from 'react';
import './NoteEditor.css';

export default function NoteEditor({ note, onSave }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saved, setSaved] = useState(true);
  const saveTimer = useRef(null);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setSaved(true);
    }
  }, [note?.id]);

  const scheduleSave = (updatedTitle, updatedContent) => {
    setSaved(false);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      onSave({ ...note, title: updatedTitle, content: updatedContent });
      setSaved(true);
    }, 800);
  };

  const handleTitle = (e) => {
    setTitle(e.target.value);
    scheduleSave(e.target.value, content);
  };

  const handleContent = (e) => {
    setContent(e.target.value);
    scheduleSave(title, e.target.value);
  };

  const handleManualSave = () => {
    clearTimeout(saveTimer.current);
    onSave({ ...note, title, content });
    setSaved(true);
  };

  if (!note) {
    return (
      <div className="editor-empty">
        <div className="editor-empty-inner">
          <div className="editor-empty-icon">✎</div>
          <p>Selecione uma anotação ou crie uma nova</p>
        </div>
      </div>
    );
  }

  return (
    <div className="editor">
      <div className="editor-toolbar">
        <input
          className="editor-title"
          value={title}
          onChange={handleTitle}
          placeholder="Título da anotação"
          maxLength={120}
        />
        <div className="editor-status">
          {saved
            ? <span className="status-saved">✓ Salvo</span>
            : <span className="status-pending">● Editando</span>
          }
          <button className="btn-save" onClick={handleManualSave}>SALVAR</button>
        </div>
      </div>

      <div className="editor-divider" />

      <textarea
        className="editor-body"
        value={content}
        onChange={handleContent}
        placeholder="Escreva sua anotação aqui..."
        spellCheck={false}
      />

      <div className="editor-footer">
        <span>{content.length} caracteres · {content.split(/\s+/).filter(Boolean).length} palavras</span>
      </div>
    </div>
  );
}
