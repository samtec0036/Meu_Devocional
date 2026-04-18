import { supabase } from './supabase';

export const FOLDERS = [
  { id: 'MINHAS', label: 'MINHAS' },
  { id: 'ANOTACOES', label: 'ANOTAÇÕES' },
  { id: 'OUTROS', label: 'OUTROS' },
  { id: 'SEGMENTO_TNS', label: 'SEGMENTO TNS' },
];

export const getFolders = async () => {
  const results = await Promise.all(
    FOLDERS.map(async ({ id, label }) => {
      const [{ count: notesCount }, { count: pdfsCount }] = await Promise.all([
        supabase.from('notes').select('*', { count: 'exact', head: true }).eq('folder', id),
        supabase.from('pdfs').select('*', { count: 'exact', head: true }).eq('folder', id),
      ]);
      return { id, label, notesCount: notesCount || 0, pdfsCount: pdfsCount || 0 };
    })
  );
  return results;
};

export const getNotes = async (folder) => {
  const { data } = await supabase
    .from('notes')
    .select('*')
    .eq('folder', folder)
    .order('updated_at', { ascending: false });
  return data || [];
};

export const createNote = async (folder) => {
  const { data } = await supabase
    .from('notes')
    .insert({ folder, title: 'Nova anotação', content: '' })
    .select()
    .single();
  return data;
};

export const saveNote = async (note) => {
  const { data } = await supabase
    .from('notes')
    .update({ title: note.title, content: note.content, updated_at: new Date().toISOString() })
    .eq('id', note.id)
    .select()
    .single();
  return data;
};

export const deleteNote = async (id) => {
  await supabase.from('notes').delete().eq('id', id);
};

export const getPdfs = async (folder) => {
  const { data } = await supabase
    .from('pdfs')
    .select('*')
    .eq('folder', folder)
    .order('created_at', { ascending: false });
  return (data || []).map(p => ({
    ...p,
    url: supabase.storage.from('pdf_palavra').getPublicUrl(p.storage_path).data.publicUrl,
  }));
};

export const uploadPdf = async (folder, file) => {
  const path = `${folder}/${Date.now()}-${file.name}`;
  const { error } = await supabase.storage.from('pdf_palavra').upload(path, file);
  if (error) throw new Error(error.message);
  const { data } = await supabase
    .from('pdfs')
    .insert({ folder, name: file.name, display_name: file.name, storage_path: path })
    .select()
    .single();
  const url = supabase.storage.from('pdf_palavra').getPublicUrl(path).data.publicUrl;
  return { ...data, url };
};

export const deletePdf = async (pdf) => {
  await Promise.all([
    supabase.storage.from('pdf_palavra').remove([pdf.storage_path]),
    supabase.from('pdfs').delete().eq('id', pdf.id),
  ]);
};
