import api from './api'

export const storefrontApi = {
  async getSettings() {
    const { data } = await api.get('/settings')
    return data
  },

  async getCategories() {
    const { data } = await api.get('/categories')
    return data
  },

  async getProducts(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== '' && value !== null && value !== undefined
      )
    )
    const { data } = await api.get('/products', { params: cleanParams })
    return data
  },

  async getProduct(id) {
    const { data } = await api.get(`/products/${id}`)
    return data
  },
}

export const adminApi = {
  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials)
    return data
  },

  async getMe() {
    const { data } = await api.get('/auth/me')
    return data
  },

  async logout() {
    const { data } = await api.post('/auth/logout')
    return data
  },

  async getDashboard() {
    const { data } = await api.get('/admin/dashboard')
    return data
  },

  async getAdminProducts(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== '' && value !== null && value !== undefined
      )
    )
    const { data } = await api.get('/admin/products', { params: cleanParams })
    return data
  },

  async getAdminProduct(id) {
    const { data } = await api.get(`/admin/products/${id}`)
    return data
  },

  async createProduct(payload) {
    const { data } = await api.post('/products', payload)
    return data
  },

  async updateProduct(id, payload) {
    const { data } = await api.put(`/products/${id}`, payload)
    return data
  },

  async deleteProduct(id) {
    const { data } = await api.delete(`/products/${id}`)
    return data
  },

  async reorderProductImages(productId, payload) {
    const { data } = await api.put(`/admin/products/${productId}/images/reorder`, payload)
    return data
  },

  async getAdminCategories() {
    const { data } = await api.get('/admin/categories')
    return data
  },

  async createCategory(payload) {
    const { data } = await api.post('/categories', payload)
    return data
  },

  async updateCategory(id, payload) {
    const { data } = await api.put(`/categories/${id}`, payload)
    return data
  },

  async deleteCategory(id) {
    const { data } = await api.delete(`/categories/${id}`)
    return data
  },

  async updateSettings(payload) {
    const { data } = await api.put('/settings', payload)
    return data
  },

  async uploadImage(file, { folder = 'products', productId = null, isPrimary = false } = {}) {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('folder', folder)
    if (productId !== null && productId !== undefined) {
      formData.append('product_id', String(productId))
    }
    formData.append('is_primary', String(Boolean(isPrimary)))

    const { data } = await api.post('/admin/images/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  async deleteProductImage(imageId) {
    const { data } = await api.delete(`/admin/images/${imageId}`)
    return data
  },

  async destroyUnattachedImage(publicId) {
    const { data } = await api.post('/admin/images/destroy', { public_id: publicId })
    return data
  },
}
