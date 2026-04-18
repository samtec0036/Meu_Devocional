import './NoteList.css';

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });
}

function excerpt(text, len = 60) {
  if (!text) return '—';
  return text.length > len ? text.slice(0, len) + '…' : text;
}

export default function NoteList({ notes, activeNote, loading, onSelect, onCreate, onDelete }) {
  return (
    <div className="note-list">
      <div className="note-list-header">
        <span className="note-list-count">{notes.length} nota{notes.length !== 1 ? 's' : ''}</span>
        <button className="btn-new" onClick={onCreate} title="Nova anotação">
          + NOVA
        </button>
      </div>

      <div className="note-list-items">
        {loading && <div className="note-empty">Carregando...</div>}
        {!loading && notes.length === 0 && (
          <div className="note-empty">
            <p>Nenhuma anotação.</p>
            <p>Clique em + NOVA para começar.</p>
          </div>
        )}
        {notes.map(note => (
          <div
            key={note.id}
            className={`note-item ${activeNote?.id === note.id ? 'active' : ''}`}
            onClick={() => onSelect(note)}
          >
            <div className="note-item-header">
              <span className="note-item-title">{note.title || 'Sem título'}</span>
              <button
                className="btn-delete"
                onClick={(e) => { e.stopPropagation(); onDelete(note.id); }}
                title="Excluir"
              >
                ✕
              </button>
            </div>
            <div className="note-item-excerpt">{excerpt(note.content)}</div>
            <div className="note-item-date">{formatDate(note.updatedAt)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
