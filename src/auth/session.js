// Keeps the sign in token and the signed in user in localStorage, so the user
// stays signed in after a refresh. Every change fires the AUTH_EVENT on window,
// so the AuthProvider (and so the whole app) can update at once.

const STORAGE_KEY = 'portfolio-auth';
export const AUTH_EVENT = 'portfolio-auth-change';

// A JSON Web Token has three parts. The middle one is JSON with "exp",
// the expiry time in seconds.
function isExpired(token) {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(part));
    return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

// Returns { token, user } or null when nobody is signed in or the token expired.
export function getSession() {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (session && session.token && !isExpired(session.token)) {
      return session;
    }
  } catch {
    // A value that cannot be read counts as signed out.
  }
  return null;
}

export function saveSession(session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event(AUTH_EVENT));
}
