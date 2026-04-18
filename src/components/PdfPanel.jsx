import { useState, useEffect, useRef } from 'react';
import { getPdfs, uploadPdf, deletePdf } from '../lib/api';
import './PdfPanel.css';

export default function PdfPanel({ folder, onUpdate }) {
  const [pdfs, setPdfs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef(null);

  useEffect(() => { if (folder) fetchPdfs(); }, [folder]);

  const fetchPdfs = async () => {
    const data = await getPdfs(folder);
    setPdfs(data);
    setSelected(null);
  };

  const handleUpload = async (file) => {
    if (!file || file.type !== 'application/pdf') { alert('Apenas arquivos PDF são permitidos.'); return; }
    setUploading(true);
    try {
      const data = await uploadPdf(folder, file);
      setPdfs(prev => [data, ...prev]);
      onUpdate();
    } catch (e) {
      alert('Erro ao enviar PDF: ' + e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (pdf) => {
    if (!confirm(`Excluir "${pdf.display_name}"?`)) return;
    await deletePdf(pdf);
    setPdfs(prev => prev.filter(p => p.id !== pdf.id));
    if (selected?.id === pdf.id) setSelected(null);
    onUpdate();
  };

  return (
    <div className="pdf-panel">
      <div className="pdf-sidebar">
        <div className="pdf-sidebar-header">
          <span className="pdf-count">{pdfs.length} PDF{pdfs.length !== 1 ? 's' : ''}</span>
          <button className="btn-upload" onClick={() => fileInput.current.click()} disabled={uploading}>
            {uploading ? '...' : '+ UPLOAD'}
          </button>
          <input ref={fileInput} type="file" accept="application/pdf" style={{ display: 'none' }}
            onChange={(e) => { handleUpload(e.target.files[0]); e.target.value = ''; }} />
        </div>

        <div
          className={`pdf-drop-zone ${dragOver ? 'drag-over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files[0]); }}
        >
          {dragOver ? 'Solte aqui' : 'Arraste um PDF aqui'}
        </div>

        <div className="pdf-list">
          {pdfs.length === 0 && <div className="pdf-empty">Nenhum PDF nesta pasta.</div>}
          {pdfs.map(pdf => (
            <div
              key={pdf.id}
              className={`pdf-item ${selected?.id === pdf.id ? 'active' : ''}`}
              onClick={() => setSelected(pdf)}
            >
              <div className="pdf-icon">PDF</div>
              <div className="pdf-name" title={pdf.display_name}>{pdf.display_name}</div>
              <button className="pdf-delete" onClick={(e) => { e.stopPropagation(); handleDelete(pdf); }}>✕</button>
            </div>
          ))}
        </div>
      </div>

      <div className="pdf-viewer">
        {selected ? (
          <iframe key={selected.id} src={selected.url} title={selected.display_name} className="pdf-frame" />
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
