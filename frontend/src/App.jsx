import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import NoteList from './components/NoteList';
import NoteEditor from './components/NoteEditor';
import PdfPanel from './components/PdfPanel';
import './App.css';

const API = 'http://localhost:3001/api';

export default function App() {
  const [folders, setFolders] = useState([]);
  const [activeFolder, setActiveFolder] = useState(null);
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [tab, setTab] = useState('notes');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchFolders();
  }, []);

  useEffect(() => {
    if (activeFolder) fetchNotes(activeFolder);
  }, [activeFolder]);

  const fetchFolders = async () => {
    const res = await fetch(`${API}/folders`);
    const data = await res.json();
    setFolders(data);
    if (!activeFolder && data.length > 0) setActiveFolder(data[0].id);
  };

  const fetchNotes = async (folderId) => {
    setLoading(true);
    const res = await fetch(`${API}/notes/${folderId}`);
    const data = await res.json();
    setNotes(data);
    setActiveNote(null);
    setLoading(false);
  };

  const createNote = async () => {
    const res = await fetch(`${API}/notes/${activeFolder}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Nova anotação', content: '' }),
    });
    const note = await res.json();
    setNotes(prev => [note, ...prev]);
    setActiveNote(note);
    fetchFolders();
  };

  const saveNote = async (note) => {
    const res = await fetch(`${API}/notes/${activeFolder}/${note.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: note.title, content: note.content }),
    });
    const updated = await res.json();
    setNotes(prev => prev.map(n => n.id === updated.id ? updated : n));
    setActiveNote(updated);
  };

  const deleteNote = async (noteId) => {
    await fetch(`${API}/notes/${activeFolder}/${noteId}`, { method: 'DELETE' });
    setNotes(prev => prev.filter(n => n.id !== noteId));
    if (activeNote?.id === noteId) setActiveNote(null);
    fetchFolders();
  };

  const selectFolder = (id) => {
    setActiveFolder(id);
    setTab('notes');
    setActiveNote(null);
  };

  return (
    <div className="app">
      <Sidebar
        folders={folders}
        activeFolder={activeFolder}
        onSelect={selectFolder}
      />
      <div className="main">
        <div className="main-header">
          <div className="folder-label">
            {folders.find(f => f.id === activeFolder)?.label || '—'}
          </div>
          <div className="tabs">
            <button
              className={`tab-btn ${tab === 'notes' ? 'active' : ''}`}
              onClick={() => setTab('notes')}
            >
              ANOTAÇÕES
            </button>
            <button
              className={`tab-btn ${tab === 'pdfs' ? 'active' : ''}`}
              onClick={() => setTab('pdfs')}
            >
              PDFs
            </button>
          </div>
        </div>

        {tab === 'notes' ? (
          <div className="notes-layout">
            <NoteList
              notes={notes}
              activeNote={activeNote}
              loading={loading}
              onSelect={setActiveNote}
              onCreate={createNote}
              onDelete={deleteNote}
            />
            <NoteEditor
              note={activeNote}
              onSave={saveNote}
            />
          </div>
        ) : (
          <PdfPanel folder={activeFolder} onUpdate={fetchFolders} />
        )}
      </div>
    </div>
  );
}
