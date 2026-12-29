
import { supabase, isSupabaseConfigured } from './supabase.js';

function checkConnection() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('La conexión con Supabase no está configurada.');
  }
}

export async function registerUser(email, password, name) {
  checkConnection();

  return await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: name
      },
      emailRedirectTo: 'https://proyecto-web40.vercel.app/index/index.html'
    }
  });
}

export async function loginUser(email, password) {
  checkConnection();

  return await supabase.auth.signInWithPassword({
    email,
    password
  });
}

export async function logoutUser() {
  checkConnection();
  return await supabase.auth.signOut();
}

export async function getCurrentSession() {
  checkConnection();

  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  return data.session;
}

export async function getCurrentUser() {
  checkConnection();

  const { data, error } = await supabase.auth.getUser();

  if (error) throw error;

  return data.user;
}
