import api from './axios'

export const portfolioAPI = {
  getPortfolio: () => api.get('/portfolio'),
  getPublicPortfolio: (username) => api.get(`/portfolio/${username}`),
  createPortfolio: (data) => api.post('/portfolio', data),
  updatePortfolio: (username, data) => api.put(`/portfolio/${username}`, data),
  deletePortfolio: (username) => api.delete(`/portfolio/${username}`),
  publishPortfolio: (username) => api.post(`/portfolio/${username}/publish`),
  unpublishPortfolio: (username) => api.post(`/portfolio/${username}/unpublish`),
  previewPortfolio: (username) => api.get(`/portfolio/${username}/preview`),
  generateFromResume: (resumeId) => api.post('/portfolio/generate-from-resume', { resumeId })
}

