import api from './axios'

export const resumesAPI = {
  getResumes: () => api.get('/resumes'),
  getResume: (id) => api.get(`/resumes/${id}`),
  createResume: (data) => api.post('/resumes', data),
  updateResume: (id, data) => api.put(`/resumes/${id}`, data),
  deleteResume: (id) => api.delete(`/resumes/${id}`),
  generatePDF: (id) => api.post(`/resumes/${id}/generate`),
  downloadPDF: (id) => api.get(`/resumes/${id}/download`),
  duplicateResume: (id, title) => api.post(`/resumes/${id}/duplicate`, { title }),
  getPublicResume: (username) => api.get(`/resumes/public/${username}`)
}

