import { useState, useEffect, useRef } from 'react';
import './PdfPanel.css';

const API = 'http://localhost:3001/api';

export default function PdfPanel({ folder, onUpdate }) {
  const [pdfs, setPdfs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef(null);

  useEffect(() => {
    if (folder) fetchPdfs();
  }, [folder]);

  const fetchPdfs = async () => {
    const res = await fetch(`${API}/pdfs/${folder}`);
    const data = await res.json();
    setPdfs(data);
    setSelected(null);
  };

  const uploadFile = async (file) => {
    if (!file || file.type !== 'application/pdf') {
      alert('Apenas arquivos PDF são permitidos.');
      return;
    }
    setUploading(true);
    const form = new FormData();
    form.append('pdf', file);
    const res = await fetch(`${API}/pdfs/${folder}`, { method: 'POST', body: form });
    const data = await res.json();
    setPdfs(prev => [...prev, data]);
    onUpdate();
    setUploading(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) uploadFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadFile(file);
  };

  const deletePdf = async (pdf) => {
    if (!confirm(`Excluir "${pdf.displayName}"?`)) return;
    await fetch(`${API}/pdfs/${folder}/${encodeURIComponent(pdf.name)}`, { method: 'DELETE' });
    setPdfs(prev => prev.filter(p => p.name !== pdf.name));
    if (selected?.name === pdf.name) setSelected(null);
    onUpdate();
  };

  return (
    <div className="pdf-panel">
      <div className="pdf-sidebar">
        <div className="pdf-sidebar-header">
          <span className="pdf-count">{pdfs.length} PDF{pdfs.length !== 1 ? 's' : ''}</span>
          <button
            className="btn-upload"
            onClick={() => fileInput.current.click()}
            disabled={uploading}
          >
            {uploading ? '...' : '+ UPLOAD'}
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/pdf"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>

        <div
          className={`pdf-drop-zone ${dragOver ? 'drag-over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
        >
          {dragOver
            ? <span>Solte aqui</span>
            : <span>Arraste um PDF aqui</span>
          }
        </div>

        <div className="pdf-list">
          {pdfs.length === 0 && (
            <div className="pdf-empty">Nenhum PDF nesta pasta.</div>
          )}
          {pdfs.map(pdf => (
            <div
              key={pdf.name}
              className={`pdf-item ${selected?.name === pdf.name ? 'active' : ''}`}
              onClick={() => setSelected(pdf)}
            >
              <div className="pdf-icon">PDF</div>
              <div className="pdf-name" title={pdf.displayName}>{pdf.displayName}</div>
              <button
                className="pdf-delete"
                onClick={(e) => { e.stopPropagation(); deletePdf(pdf); }}
                title="Excluir"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="pdf-viewer">
        {selected ? (
          <iframe
            key={selected.name}
            src={`http://localhost:3001${selected.url}`}
            title={selected.displayName}
            className="pdf-frame"
          />
        ) : (
          <div className="pdf-viewer-empty">
            <div className="pdf-viewer-icon">⬡</div>
            <p>Selecione um PDF para visualizar</p>
          </div>
        )}
      </div>
    </div>
  );
}
