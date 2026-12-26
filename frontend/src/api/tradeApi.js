import client from './client';

export const tradeApi = {
  list: (params) => client.get('/trades', { params }).then((r) => r.data.data),
  meta: () => client.get('/trades/meta').then((r) => r.data.data),
  get: (id) => client.get(`/trades/${id}`).then((r) => r.data.data),
  create: (payload) => client.post('/trades', payload).then((r) => r.data.data),
  update: (id, payload) => client.put(`/trades/${id}`, payload).then((r) => r.data.data),
  remove: (id) => client.delete(`/trades/${id}`).then((r) => r.data.data),
  exportCsv: (params) =>
    client
      .get('/trades/export', { params, responseType: 'blob' })
      .then((r) => r.data),
};
