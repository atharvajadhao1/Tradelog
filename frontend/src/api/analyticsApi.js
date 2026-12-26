import client from './client';

export const analyticsApi = {
  dashboard: (params) => client.get('/analytics/dashboard', { params }).then((r) => r.data.data),
  performance: (params) =>
    client.get('/analytics/performance', { params }).then((r) => r.data.data),
  risk: (params) => client.get('/analytics/risk', { params }).then((r) => r.data.data),
  calendar: (year, month) =>
    client.get('/analytics/calendar', { params: { year, month } }).then((r) => r.data.data),
};
