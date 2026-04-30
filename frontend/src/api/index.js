import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

export const employeeAPI = {
  getAll:     ()        => api.get('/employees'),
  getOne:     (id)      => api.get(`/employees/${id}`),
  create:     (data)    => api.post('/employees', data),
  update:     (id, data)=> api.put(`/employees/${id}`, data),
  delete:     (id)      => api.delete(`/employees/${id}`),
  highestPaid:()        => api.get('/employees/stats/highest-paid'),
};

export const departmentAPI = {
  getAll:        ()        => api.get('/departments'),
  getOne:        (id)      => api.get(`/departments/${id}`),
  create:        (data)    => api.post('/departments', data),
  update:        (id, data)=> api.put(`/departments/${id}`, data),
  delete:        (id)      => api.delete(`/departments/${id}`),
  employeeCount: ()        => api.get('/departments/stats/count'),
  avgSalary:     ()        => api.get('/departments/stats/avg-salary'),
};

export default api;
