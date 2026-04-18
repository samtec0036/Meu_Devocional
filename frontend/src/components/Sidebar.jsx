import './Sidebar.css';

export default function Sidebar({ folders, activeFolder, onSelect }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-text">PLX</span>
        <span className="logo-sub">NOTAS</span>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-label">PASTAS</div>
        {folders.map(folder => (
          <button
            key={folder.id}
            className={`folder-item ${activeFolder === folder.id ? 'active' : ''}`}
            onClick={() => onSelect(folder.id)}
          >
            <div className="folder-icon">
              {activeFolder === folder.id ? '▶' : '▷'}
            </div>
            <div className="folder-info">
              <span className="folder-name">{folder.label}</span>
              <span className="folder-counts">
                {folder.notesCount} nota{folder.notesCount !== 1 ? 's' : ''} · {folder.pdfsCount} PDF{folder.pdfsCount !== 1 ? 's' : ''}
              </span>
            </div>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="footer-line">v1.0</div>
      </div>
    </aside>
  );
}
