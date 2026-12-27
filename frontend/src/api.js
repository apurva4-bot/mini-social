// The address of our backend. On Vercel we set VITE_API_URL to the Render link.
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

const SESSION_KEY = "mini-social-session";

// The session holds the login token and user, so a refresh keeps you logged in.
export const getSession = () => {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
};
export const saveSession = (session) =>
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
export const clearSession = () => localStorage.removeItem(SESSION_KEY);

// One helper for every request: adds the token and turns failures into errors.
const request = async (path, { method = "GET", body } = {}) => {
  const token = getSession()?.token;
  const isForm = body instanceof FormData;
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !isForm) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body && !isForm ? JSON.stringify(body) : body,
    });
  } catch {
    throw new Error("Can't reach the server. Please check your internet and try again");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // The token is old or wrong, so tell the app to log out.
    if (response.status === 401 && token) window.dispatchEvent(new Event("session-expired"));
    throw new Error(data.message || "Something went wrong. Please try again");
  }
  return data;
};

export const imageLink = (path) => `${API_URL}${path}`;

export const signup = (details) => request("/api/auth/signup", { method: "POST", body: details });
export const login = (details) => request("/api/auth/login", { method: "POST", body: details });
export const getMe = () => request("/api/auth/me");

export const getPosts = (page, sort) => request(`/api/posts?page=${page}&sort=${sort}`);
export const createPost = (formData) => request("/api/posts", { method: "POST", body: formData });
export const toggleLike = (id) => request(`/api/posts/${id}/like`, { method: "POST" });
export const addComment = (id, text) =>
  request(`/api/posts/${id}/comments`, { method: "POST", body: { text } });
