import { useState, useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import './NoteEditor.css';

function HeadingDropdown({ editor }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const current = editor?.isActive('heading', { level: 1 }) ? 'H1'
    : editor?.isActive('heading', { level: 2 }) ? 'H2'
    : editor?.isActive('heading', { level: 3 }) ? 'H3'
    : 'Normal';

  const options = [
    { label: 'Normal', action: () => editor.chain().focus().setParagraph().run() },
    { label: 'H1', action: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
    { label: 'H2', action: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: 'H3', action: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
  ];

  return (
    <div className="tb-dropdown" ref={ref}>
      <button className={`tb-btn ${current !== 'Normal' ? 'active' : ''}`} onClick={() => setOpen(o => !o)}>
        {current} <span className="tb-chevron">▾</span>
      </button>
      {open && (
        <div className="tb-menu">
          {options.map(o => (
            <button key={o.label} className={`tb-menu-item ${current === o.label ? 'active' : ''}`}
              onClick={() => { o.action(); setOpen(false); }}>
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ListDropdown({ editor }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const isBullet = editor?.isActive('bulletList');
  const isOrdered = editor?.isActive('orderedList');

  return (
    <div className="tb-dropdown" ref={ref}>
      <button className={`tb-btn ${isBullet || isOrdered ? 'active' : ''}`} onClick={() => setOpen(o => !o)}>
        ≡ <span className="tb-chevron">▾</span>
      </button>
      {open && (
        <div className="tb-menu">
          <button className={`tb-menu-item ${isBullet ? 'active' : ''}`}
            onClick={() => { editor.chain().focus().toggleBulletList().run(); setOpen(false); }}>
            • Lista
          </button>
          <button className={`tb-menu-item ${isOrdered ? 'active' : ''}`}
            onClick={() => { editor.chain().focus().toggleOrderedList().run(); setOpen(false); }}>
            1. Numerada
          </button>
        </div>
      )}
    </div>
  );
}

export default function NoteEditor({ note, onSave }) {
  const [title, setTitle] = useState('');
  const [saved, setSaved] = useState(true);
  const saveTimer = useRef(null);
  const lastNoteId = useRef(null);

  const editor = useEditor({
    extensions: [StarterKit],
    content: '',
    onUpdate: ({ editor }) => {
      if (lastNoteId.current !== note?.id) return;
      scheduleSave(title, editor.getHTML());
    },
  });

  useEffect(() => {
    if (note && editor) {
      lastNoteId.current = note.id;
      setTitle(note.title);
      editor.commands.setContent(note.content || '');
      setSaved(true);
    }
  }, [note?.id]);

  const scheduleSave = (t, c) => {
    setSaved(false);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      onSave({ ...note, title: t, content: c });
      setSaved(true);
    }, 800);
  };

  const handleTitle = (e) => {
    setTitle(e.target.value);
    scheduleSave(e.target.value, editor?.getHTML() || '');
  };

  const handleManualSave = () => {
    clearTimeout(saveTimer.current);
    onSave({ ...note, title, content: editor?.getHTML() || '' });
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

  const wordCount = editor ? editor.getText().split(/\s+/).filter(Boolean).length : 0;
  const charCount = editor ? editor.getText().length : 0;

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

      <div className="editor-format-bar">
        {editor && <HeadingDropdown editor={editor} />}
        <div className="tb-divider" />
        {editor && <ListDropdown editor={editor} />}
        <div className="tb-divider" />
        <button
          className={`tb-btn ${editor?.isActive('bold') ? 'active' : ''}`}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <strong>B</strong>
        </button>
        <button
          className={`tb-btn ${editor?.isActive('italic') ? 'active' : ''}`}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <em>I</em>
        </button>
      </div>

      <EditorContent editor={editor} className="editor-body" />

      <div className="editor-footer">
        {charCount} caracteres · {wordCount} palavras
      </div>
    </div>
  );
}
