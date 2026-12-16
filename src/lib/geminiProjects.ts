import { supabase, isSupabaseConfigured } from './supabase';
import type { ShowcaseProject } from '../data/catalog';

export interface GeminiProjectRecord {
  id: string;
  title: string;
  description: string | null;
  category: string;
  branch: string | null;
  location: string | null;
  area_sqm: string | null;
  image_url: string | null;
  before_image_url: string | null;
  is_pinned: boolean;
  completed_date: string | null;
  sort_order: number;
  created_at: string;
}

export interface GeminiProjectInput {
  title: string;
  description: string;
  category: string;
  branch: string;
  location: string;
  area_sqm: string;
  image_url: string;
  before_image_url: string;
  is_pinned: boolean;
  completed_date: string | null;
}

function mapToShowcase(row: GeminiProjectRecord): ShowcaseProject {
  return {
    id: row.id,
    title: row.title || 'Gemini Architectural Installation',
    location: row.location?.trim() || row.branch || 'Northern Luzon',
    system: (row.category || 'PVC & Wall System').toUpperCase(),
    area:
      row.area_sqm?.trim() ||
      (row.completed_date ? `Completed ${row.completed_date}` : 'Turnkey Fit-Out'),
    duration: row.is_pinned ? 'Flagship' : row.branch || 'Certified Crew',
    image: row.image_url || '/images/hero-interior.jpg',
    beforeImage: row.before_image_url || undefined,
    story: row.description || undefined,
  };
}

export async function fetchGeminiProjects(): Promise<{
  projects: ShowcaseProject[];
  raw: GeminiProjectRecord[];
  connected: boolean;
  tableMissing: boolean;
}> {
  if (!isSupabaseConfigured) {
    return { projects: [], raw: [], connected: false, tableMissing: false };
  }

  try {
    const { data, error } = await supabase
      .from('gemini_projects')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      const missing =
        error.code === '42P01' ||
        error.code === 'PGRST205' ||
        error.message.toLowerCase().includes('gemini_projects');
      return { projects: [], raw: [], connected: false, tableMissing: missing };
    }

    const rows = (data || []) as GeminiProjectRecord[];
    return {
      projects: rows.map(mapToShowcase),
      raw: rows,
      connected: true,
      tableMissing: false,
    };
  } catch {
    return { projects: [], raw: [], connected: false, tableMissing: false };
  }
}

export async function uploadGeminiProjectImage(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `gemini/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from('project-images')
    .upload(fileName, file, { cacheControl: '3600', upsert: false });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from('project-images').getPublicUrl(fileName);
  return data.publicUrl;
}

function buildPayload(input: GeminiProjectInput) {
  return {
    title: input.title.trim(),
    description: input.description.trim() || null,
    category: input.category,
    branch: input.branch,
    location: input.location.trim() || null,
    area_sqm: input.area_sqm.trim() || null,
    image_url: input.image_url.trim() || null,
    before_image_url: input.before_image_url.trim() || null,
    is_pinned: input.is_pinned,
    completed_date: input.completed_date || null,
  };
}

export async function createGeminiProject(
  input: GeminiProjectInput
): Promise<GeminiProjectRecord> {
  const { data, error } = await supabase
    .from('gemini_projects')
    .insert([buildPayload(input)])
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data as GeminiProjectRecord;
}

export async function updateGeminiProject(
  id: string,
  input: GeminiProjectInput
): Promise<GeminiProjectRecord> {
  const { data, error } = await supabase
    .from('gemini_projects')
    .update(buildPayload(input))
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return data as GeminiProjectRecord;
}

export async function togglePinGeminiProject(
  id: string,
  nextPinned: boolean
): Promise<void> {
  const { error } = await supabase
    .from('gemini_projects')
    .update({ is_pinned: nextPinned })
    .eq('id', id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteGeminiProject(id: string): Promise<void> {
  const { error } = await supabase.from('gemini_projects').delete().eq('id', id);
  if (error) {
    throw new Error(error.message);
  }
}
