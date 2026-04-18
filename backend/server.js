const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3001;
const DATA_DIR = path.join(__dirname, 'data');

const FOLDERS = [
  { id: 'MINHAS', label: 'MINHAS' },
  { id: 'ANOTACOES', label: 'ANOTAÇÕES' },
  { id: 'OUTROS', label: 'OUTROS' },
  { id: 'SEGMENTO_TNS', label: 'SEGMENTO TNS' },
];

FOLDERS.forEach(({ id }) => {
  const base = path.join(DATA_DIR, id);
  const pdfs = path.join(base, 'pdfs');
  if (!fs.existsSync(base)) fs.mkdirSync(base, { recursive: true });
  if (!fs.existsSync(pdfs)) fs.mkdirSync(pdfs, { recursive: true });
  const notesFile = path.join(base, 'notes.json');
  if (!fs.existsSync(notesFile)) fs.writeFileSync(notesFile, '[]');
});

app.use(cors());
app.use(express.json());
app.use('/files', express.static(DATA_DIR));

const readNotes = (folder) => {
  const file = path.join(DATA_DIR, folder, 'notes.json');
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8'));
};

const writeNotes = (folder, notes) => {
  fs.writeFileSync(path.join(DATA_DIR, folder, 'notes.json'), JSON.stringify(notes, null, 2));
};

const validFolder = (req, res, next) => {
  const valid = FOLDERS.map(f => f.id);
  if (!valid.includes(req.params.folder)) return res.status(400).json({ error: 'Pasta inválida' });
  next();
};

app.get('/api/folders', (req, res) => {
  const data = FOLDERS.map(({ id, label }) => {
    const notes = readNotes(id);
    const pdfsDir = path.join(DATA_DIR, id, 'pdfs');
    const pdfs = fs.readdirSync(pdfsDir).filter(f => f.endsWith('.pdf'));
    return { id, label, notesCount: notes.length, pdfsCount: pdfs.length };
  });
  res.json(data);
});

app.get('/api/notes/:folder', validFolder, (req, res) => {
  res.json(readNotes(req.params.folder));
});

app.post('/api/notes/:folder', validFolder, (req, res) => {
  const notes = readNotes(req.params.folder);
  const note = {
    id: uuidv4(),
    title: req.body.title || 'Sem título',
    content: req.body.content || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  notes.unshift(note);
  writeNotes(req.params.folder, notes);
  res.json(note);
});

app.put('/api/notes/:folder/:id', validFolder, (req, res) => {
  const notes = readNotes(req.params.folder);
  const idx = notes.findIndex(n => n.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Não encontrado' });
  notes[idx] = { ...notes[idx], ...req.body, updatedAt: new Date().toISOString() };
  writeNotes(req.params.folder, notes);
  res.json(notes[idx]);
});

app.delete('/api/notes/:folder/:id', validFolder, (req, res) => {
  let notes = readNotes(req.params.folder);
  notes = notes.filter(n => n.id !== req.params.id);
  writeNotes(req.params.folder, notes);
  res.json({ ok: true });
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(DATA_DIR, req.params.folder, 'pdfs')),
  filename: (req, file, cb) => {
    const safeName = Buffer.from(file.originalname, 'latin1').toString('utf8');
    cb(null, `${Date.now()}-${safeName}`);
  },
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => cb(null, file.mimetype === 'application/pdf'),
});

app.get('/api/pdfs/:folder', validFolder, (req, res) => {
  const dir = path.join(DATA_DIR, req.params.folder, 'pdfs');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.pdf'));
  res.json(files.map(f => ({
    name: f,
    displayName: f.replace(/^\d+-/, ''),
    url: `/files/${req.params.folder}/pdfs/${encodeURIComponent(f)}`,
  })));
});

app.post('/api/pdfs/:folder', validFolder, upload.single('pdf'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Arquivo inválido' });
  res.json({
    name: req.file.filename,
    displayName: req.file.filename.replace(/^\d+-/, ''),
    url: `/files/${req.params.folder}/pdfs/${encodeURIComponent(req.file.filename)}`,
  });
});

app.delete('/api/pdfs/:folder/:filename', validFolder, (req, res) => {
  const filePath = path.join(DATA_DIR, req.params.folder, 'pdfs', req.params.filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`PLX Backend rodando na porta ${PORT}`));
