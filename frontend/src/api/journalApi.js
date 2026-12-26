import client from './client';

export const journalApi = {
  list: (params) => client.get('/journal', { params }).then((r) => r.data.data),
  get: (id) => client.get(`/journal/${id}`).then((r) => r.data.data),
  create: (payload) => client.post('/journal', payload).then((r) => r.data.data),
  update: (id, payload) => client.put(`/journal/${id}`, payload).then((r) => r.data.data),
  remove: (id) => client.delete(`/journal/${id}`).then((r) => r.data.data),
};
