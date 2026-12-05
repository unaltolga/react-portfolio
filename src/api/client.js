import { clearSession, getSession } from '../auth/session.js';

// Talks to the portfolio backend.
// The address can be changed with VITE_API_URL in a .env file. Without it the live
// server is used, so the deployed site works with no extra settings.
export const API_URL = (
  import.meta.env.VITE_API_URL || 'https://portfolio-backend-sand-three.vercel.app'
).replace(/\/+$/, '');

// Every answer from the backend is JSON: { success, message, data }.
// add, getAll and getById return "data"; update and delete only return the message.
// Sign in returns { success, message, token, user }.
//
// "auth": send the sign in token in the Authorization header. Adding, editing and
// deleting need it, so it is on for every request that is not a GET.
async function request(path, { method = 'GET', body, auth = method !== 'GET' } = {}) {
  const headers = {};
  const options = { method, headers };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const session = auth ? getSession() : null;
  if (session) {
    headers.Authorization = `Bearer ${session.token}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  let result = null;
  try {
    result = await response.json();
  } catch {
    result = null;
  }

  // The backend did not accept our token (expired, or the account was deleted):
  // sign out here, and the admin pages send the user to the sign in page.
  if (response.status === 401 && session) {
    clearSession();
    throw new Error('Your session has expired. Please sign in again.');
  }

  if (!response.ok || !result || result.success === false) {
    throw new Error(result?.message || `The request failed (status ${response.status}).`);
  }

  return result;
}

const item = (resource, id) => `/api/${resource}/${encodeURIComponent(id)}`;

// One function per CRUD operation. "resource" is projects, services, references or users.
export const api = {
  list: (resource) => request(`/api/${resource}`).then((result) => result.data),
  get: (resource, id) => request(item(resource, id)).then((result) => result.data),
  create: (resource, values) =>
    request(`/api/${resource}`, { method: 'POST', body: values }).then((result) => result.data),
  update: (resource, id, values) => request(item(resource, id), { method: 'PUT', body: values }),
  remove: (resource, id) => request(item(resource, id), { method: 'DELETE' }),

  // Sign up creates a user; the backend leaves this endpoint open.
  signUp: (values) =>
    request('/api/users', { method: 'POST', body: values, auth: false }).then(
      (result) => result.data
    ),
  signIn: (email, password) =>
    request('/auth/signin', {
      method: 'POST',
      body: { email, password },
      auth: false
    }),
  signOut: () => request('/auth/signout')
};
