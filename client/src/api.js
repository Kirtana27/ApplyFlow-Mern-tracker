export async function api(path = '', options = {}) {
  const response = await fetch('/api/applications' + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers }
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'The server could not complete this request.');
    error.fields = data.errors || {};
    throw error;
  }
  return data;
}
