import { createClient } from '@supabase/supabase-js';
import type { Official } from '@/types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

function mapToOfficial(row: any): Official {
  return {
    id: row.id,
    slug: row.slug || '',
    name: [row.first_name, row.last_name].filter(Boolean).join(' '),
    title: row.job_title || '',
    department: row.department || '',
    phone: row.phone || '',
    email: row.email || '',
    address: '',
    linkedinUrl: row.linkedin_url || '',
    photoUrl: row.photo_url || '',
    logoUrl: row.logo_url || '',
    qrCode: '',
    isActive: row.is_active ?? true,
  };
}

function mapToDbCard(card: Partial<Official>): Record<string, unknown> {
  const parts = (card.name || '').trim().split(/\s+/);
  const dbCard: Record<string, unknown> = {};

  if (card.slug !== undefined) dbCard.slug = card.slug;
  if (card.name !== undefined) {
    dbCard.first_name = parts.slice(0, -1).join(' ');
    dbCard.last_name = parts.at(-1) || '';
  }
  if (card.title !== undefined) dbCard.job_title = card.title;
  if (card.department !== undefined) dbCard.department = card.department;
  if (card.phone !== undefined) dbCard.phone = card.phone;
  if (card.email !== undefined) dbCard.email = card.email;
  if (card.linkedinUrl !== undefined) dbCard.linkedin_url = card.linkedinUrl;
  if (card.photoUrl !== undefined) dbCard.photo_url = card.photoUrl;
  if (card.logoUrl !== undefined) dbCard.logo_url = card.logoUrl;
  if (card.isActive !== undefined) dbCard.is_active = card.isActive;

  return dbCard;
}

export async function fetchBusinessCards(): Promise<Official[]> {
  const { data, error } = await supabase
    .from('business_cards')
    .select('*')
    .eq('is_active', true)
    .order('created_at');

  if (error) throw error;
  return (data || []).map(mapToOfficial);
}

export async function fetchBusinessCardById(id: string): Promise<Official | null> {
  const { data, error } = await supabase
    .from('business_cards')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapToOfficial(data) : null;
}

export async function fetchBusinessCardBySlug(slug: string): Promise<Official | null> {
  const { data, error } = await supabase
    .from('business_cards')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw error;
  return data ? mapToOfficial(data) : null;
}

export async function fetchAllBusinessCards(): Promise<Official[]> {
  const { data, error } = await supabase
    .from('business_cards')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(mapToOfficial);
}

export async function createBusinessCard(card: Omit<Official, 'id'>): Promise<Official> {
  const { data, error } = await supabase
    .from('business_cards')
    .insert(mapToDbCard(card))
    .select()
    .single();

  if (error) throw error;
  return mapToOfficial(data);
}

export async function updateBusinessCard(id: string, card: Partial<Official>): Promise<Official> {
  const { data, error } = await supabase
    .from('business_cards')
    .update(mapToDbCard(card))
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return mapToOfficial(data);
}

export async function deleteBusinessCard(id: string): Promise<void> {
  const { error } = await supabase
    .from('business_cards')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function toggleBusinessCardStatus(
  id: string,
  isActive: boolean
): Promise<Official> {
  return updateBusinessCard(id, { isActive });
}

export default supabase;
