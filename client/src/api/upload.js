import api from './axios'

export const uploadAPI = {
  uploadImage: (file) => {
    const formData = new FormData()
    formData.append('image', file)
    return api.post('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  uploadImages: (files) => {
    const formData = new FormData()
    files.forEach(file => {
      formData.append('images', file)
    })
    return api.post('/upload/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  uploadProfilePicture: (file) => {
    const formData = new FormData()
    formData.append('profilePicture', file)
    return api.post('/upload/profile-picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  deleteImage: (publicId) => api.delete(`/upload/${publicId}`),
  transformImage: (publicId, transformations) => api.post('/upload/transform', {
    publicId,
    transformations
  }),
  getUsage: () => api.get('/upload/usage')
}

