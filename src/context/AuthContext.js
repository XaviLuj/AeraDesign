import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const MOCK_USERS = [
  {
    id: 'u1',
    name: 'Marvin Schwaibold',
    email: 'marvin@design.co',
    password: 'password',
    avatar: 'https://i.pravatar.cc/150?img=11',
    role: 'Manager, Design',
  },
  {
    id: 'u2',
    name: 'Sofia Reyes',
    email: 'sofia@design.co',
    password: 'password',
    avatar: 'https://i.pravatar.cc/150?img=5',
    role: 'Senior Designer',
  },
  {
    id: 'u3',
    name: 'Leo Kimura',
    email: 'leo@design.co',
    password: 'password',
    avatar: 'https://i.pravatar.cc/150?img=60',
    role: 'UX Researcher',
  },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState(MOCK_USERS);

  useEffect(() => {
    const stored = localStorage.getItem('dsw_user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  function login(email, password) {
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) throw new Error('Invalid email or password');
    const { password: _, ...safe } = found;
    setUser(safe);
    localStorage.setItem('dsw_user', JSON.stringify(safe));
    return safe;
  }

  function signup(name, email, password) {
    if (users.find(u => u.email === email)) throw new Error('Email already in use');
    const newUser = {
      id: 'u' + Date.now(),
      name,
      email,
      password,
      avatar: `https://i.pravatar.cc/150?u=${email}`,
      role: 'Designer',
    };
    setUsers(prev => [...prev, newUser]);
    const { password: _, ...safe } = newUser;
    setUser(safe);
    localStorage.setItem('dsw_user', JSON.stringify(safe));
    return safe;
  }

  function logout() {
    setUser(null);
    localStorage.removeItem('dsw_user');
  }

  return (
    <AuthContext.Provider value={{ user, users, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
