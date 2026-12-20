const BASE_URL = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const message = data?.error || `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data;
}

export const moviesApi = {
  list(params = {}) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'ALL') {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    return request(`/movies${qs ? `?${qs}` : ''}`);
  },

  getById(id) {
    return request(`/movies/${encodeURIComponent(id)}`);
  },

  create(payload) {
    return request('/movies', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id, payload) {
    return request(`/movies/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  remove(id) {
    return request(`/movies/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  getStatistics() {
    return request('/statistics');
  },
};
