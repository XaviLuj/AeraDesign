import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) loadProfile(session.user);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) loadProfile(session.user);
      else { setUser(null); setLoading(false); }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadProfile(authUser) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single();

    setUser({
      id: authUser.id,
      email: authUser.email,
      name: profile?.name || authUser.email,
      role: profile?.role || 'Designer',
      avatar: profile?.avatar_url || `https://i.pravatar.cc/150?u=${authUser.email}`,
    });
    setLoading(false);
  }

  async function login(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  }

  async function signup(name, email, password, role, avatarData) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw new Error(error.message);

    const userId = data.user?.id;
    if (!userId) throw new Error('Sign up failed. Please try again.');

    // Upload avatar if provided
    let avatar_url = `https://i.pravatar.cc/150?u=${email}`;

    if (avatarData) {
      try {
        const base64 = avatarData.split(',')[1];
        const mimeMatch = avatarData.match(/data:([^;]+);/);
        const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
        const ext = mime.includes('png') ? 'png' : mime.includes('gif') ? 'gif' : mime.includes('webp') ? 'webp' : 'jpg';
        const fileName = `${userId}.${ext}`;
        const byteArr = Uint8Array.from(atob(base64), c => c.charCodeAt(0));

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, byteArr, { contentType: mime, upsert: true });

        if (uploadError) {
          console.error('Avatar upload failed:', uploadError.message);
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from('avatars')
            .getPublicUrl(fileName);
          avatar_url = publicUrl;
        }
      } catch (err) {
        console.error('Avatar processing error:', err);
      }
    }

    // Insert profile row
    const { error: profileError } = await supabase.from('profiles').upsert({
      id: userId,
      name,
      role: role || 'Designer',
      avatar_url,
    });

    if (profileError) {
      console.error('Profile insert failed:', profileError.message);
    }
  }

  async function resetPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (error) throw new Error(error.message);
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
