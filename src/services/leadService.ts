import { supabase } from '../lib/supabase';
import type { Lead, LeadInput, LeadStatus } from '../types/lead';

export async function fetchLeads(): Promise<Lead[]> {
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Lead[];
}

export async function fetchLeadById(id: string): Promise<Lead | null> {
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as Lead | null;
}

export async function createLead(input: LeadInput): Promise<Lead> {
  const notes = input.notes?.trim()
    ? [{ text: input.notes.trim(), createdAt: new Date().toISOString() }]
    : [];
  const { data, error } = await supabase
    .from('leads')
    .insert({
      name: input.name,
      email: input.email,
      phone: input.phone,
      company: input.company,
      source: input.source,
      status: input.status,
      notes,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Lead;
}

export async function updateLead(id: string, input: Partial<LeadInput>): Promise<Lead> {
  const { data, error } = await supabase
    .from('leads')
    .update({
      name: input.name,
      email: input.email,
      phone: input.phone,
      company: input.company,
      source: input.source,
      status: input.status,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Lead;
}

export async function deleteLead(id: string): Promise<void> {
  const { error } = await supabase.from('leads').delete().eq('id', id);
  if (error) throw error;
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<void> {
  const { error } = await supabase
    .from('leads')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function addLeadNote(id: string, text: string): Promise<void> {
  const { data: lead, error: fetchErr } = await supabase
    .from('leads')
    .select('notes')
    .eq('id', id)
    .maybeSingle();
  if (fetchErr) throw fetchErr;
  if (!lead) throw new Error('Lead not found');

  const newNote = { text, createdAt: new Date().toISOString() };
  const updatedNotes = [...(lead.notes ?? []), newNote];

  const { error: updateErr } = await supabase
    .from('leads')
    .update({ notes: updatedNotes, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (updateErr) throw updateErr;
}
