import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import { AUTH_EVENT, clearSession, getSession, saveSession } from './session.js';

const AuthContext = createContext(null);

// Shares "who is signed in" with the whole app.
export function AuthProvider({ children }) {
  // Read the stored token right away, so a refresh on an admin page does not
  // send a signed in user to the sign in page.
  const [session, setSession] = useState(getSession);

  // Follow changes made elsewhere: the API client signs out after a 401,
  // and another browser tab can sign in or out.
  useEffect(() => {
    const sync = () => setSession(getSession());
    window.addEventListener(AUTH_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(AUTH_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  // Sends the email and password to the backend and stores the token it returns.
  const signIn = useCallback(async (email, password) => {
    const result = await api.signIn(email, password);
    saveSession({ token: result.token, user: result.user });
    return result.user;
  }, []);

  // The token only lives in this browser, so deleting it signs the user out.
  // The backend is told as well, but the answer is not needed.
  const signOut = useCallback(() => {
    clearSession();
    api.signOut().catch(() => {});
  }, []);

  const value = useMemo(
    () => ({
      user: session ? session.user : null,
      isAuthenticated: Boolean(session),
      signIn,
      signOut
    }),
    [session, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
