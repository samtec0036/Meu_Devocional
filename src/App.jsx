import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import NoteList from './components/NoteList';
import NoteEditor from './components/NoteEditor';
import PdfPanel from './components/PdfPanel';
import { getFolders, getNotes, createNote, saveNote, deleteNote } from './lib/api';
import './App.css';

export default function App() {
  const [folders, setFolders] = useState([]);
  const [activeFolder, setActiveFolder] = useState(null);
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [tab, setTab] = useState('notes');
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchFolders(); }, []);
  useEffect(() => { if (activeFolder) fetchNotes(activeFolder); }, [activeFolder]);

  const fetchFolders = async () => {
    const data = await getFolders();
    setFolders(data);
    if (!activeFolder && data.length > 0) setActiveFolder(data[0].id);
  };

  const fetchNotes = async (folderId) => {
    setLoading(true);
    const data = await getNotes(folderId);
    setNotes(data);
    setActiveNote(null);
    setLoading(false);
  };

  const handleCreate = async () => {
    const note = await createNote(activeFolder);
    setNotes(prev => [note, ...prev]);
    setActiveNote(note);
    fetchFolders();
  };

  const handleSave = async (note) => {
    const updated = await saveNote(note);
    setNotes(prev => prev.map(n => n.id === updated.id ? updated : n));
    setActiveNote(updated);
  };

  const handleDelete = async (noteId) => {
    await deleteNote(noteId);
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
      <Sidebar folders={folders} activeFolder={activeFolder} onSelect={selectFolder} />
      <div className="main">
        <div className="main-header">
          <div className="folder-label">
            {folders.find(f => f.id === activeFolder)?.label || '—'}
          </div>
          <div className="tabs">
            <button className={`tab-btn ${tab === 'notes' ? 'active' : ''}`} onClick={() => setTab('notes')}>
              ANOTAÇÕES
            </button>
            <button className={`tab-btn ${tab === 'pdfs' ? 'active' : ''}`} onClick={() => setTab('pdfs')}>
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
              onCreate={handleCreate}
              onDelete={handleDelete}
            />
            <NoteEditor note={activeNote} onSave={handleSave} />
          </div>
        ) : (
          <PdfPanel folder={activeFolder} onUpdate={fetchFolders} />
        )}
      </div>
    </div>
  );
}
