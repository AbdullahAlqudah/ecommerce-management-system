import axios from 'axios';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
  headers: { Accept: 'application/json' },
  timeout: 15000,
});

function crud(path) {
  return {
    list: (page = 1, perPage = 10) => http.get(path, { params: { page, per_page: perPage } }),
    get: (id) => http.get(`${path}/${id}`),
    create: (data) => http.post(path, data),
    update: (id, data) => {
      // PHP handles multipart POST; Laravel's method spoofing routes it to PATCH.
      if (data instanceof FormData) {
        data.set('_method', 'PATCH');
        return http.post(`${path}/${id}`, data);
      }
      return http.patch(`${path}/${id}`, data);
    },
    remove: (id) => http.delete(`${path}/${id}`),
  };
}

export const api = {
  users: crud('/users'),
  categories: crud('/categories'),
  products: crud('/products'),
  orders: crud('/orders'),
  orderItems: crud('/order-items'),
  dashboard: () => http.get('/dashboard'),
};

export async function allRecords(resource) {
  const first = await api[resource].list(1, 100);
  const rows = [...first.data.data];
  for (let page = 2; page <= first.data.meta.last_page; page++) {
    const response = await api[resource].list(page, 100);
    rows.push(...response.data.data);
  }
  return rows;
}

export function errorMessage(error) {
  const errors = error.response?.data?.errors;
  return errors ? Object.values(errors).flat().join(' ') : error.response?.data?.message || error.message || 'An unexpected error occurred.';
}
