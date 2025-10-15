import api from './axios'

export const templatesAPI = {
  getTemplates: (params = {}) => api.get('/templates', { params }),
  getTemplate: (id) => api.get(`/templates/${id}`),
  getCategories: () => api.get('/templates/categories'),
  trackDownload: (id) => api.post(`/templates/${id}/download`),
  trackGeneration: (id) => api.post(`/templates/${id}/generate`),
  getPreview: (id) => api.get(`/templates/${id}/preview`),
  getThumbnail: (id) => api.get(`/templates/${id}/thumbnail`)
}

