/**
 * API Client 테스트
 * TDD Red 단계: 구현 전 테스트 작성
 */

import { adminApiCall, adminApi } from '../api-client'

describe('Admin API Client', () => {
  beforeEach(() => {
    // fetch를 mock으로 설정
    global.fetch = jest.fn()
  })

  afterEach(() => {
    // 각 테스트 후 mock 정리
    jest.restoreAllMocks()
  })

  describe('adminApiCall', () => {
    it('should include credentials: include in fetch options', async () => {
      // Arrange
      ;(global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({}),
      })

      // Act
      await adminApiCall('/api/admin/test')

      // Assert
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/admin/test',
        expect.objectContaining({
          credentials: 'include',
        })
      )
    })

    it('should merge custom options with credentials', async () => {
      // Arrange
      ;(global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({}),
      })

      // Act
      await adminApiCall('/api/admin/test', {
        method: 'POST',
        headers: { 'X-Custom': 'value' },
      })

      // Assert
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/admin/test',
        expect.objectContaining({
          method: 'POST',
          headers: { 'X-Custom': 'value' },
          credentials: 'include',
        })
      )
    })
  })

  describe('adminApi.post', () => {
    it('should send POST request with JSON body and credentials', async () => {
      // Arrange
      ;(global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      })

      const testData = { username: 'admin', password: '1234' }

      // Act
      await adminApi.post('/api/admin/login', testData)

      // Assert
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/admin/login',
        expect.objectContaining({
          method: 'POST',
          credentials: 'include',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify(testData),
        })
      )
    })

    it('should handle POST without body', async () => {
      // Arrange
      ;(global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      })

      // Act
      await adminApi.post('/api/admin/logout')

      // Assert
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/admin/logout',
        expect.objectContaining({
          method: 'POST',
          credentials: 'include',
          body: undefined,
        })
      )
    })
  })

  describe('adminApi.get', () => {
    it('should send GET request with credentials', async () => {
      // Arrange
      ;(global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ data: [] }),
      })

      // Act
      await adminApi.get('/api/admin/settings')

      // Assert
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/admin/settings',
        expect.objectContaining({
          method: 'GET',
          credentials: 'include',
        })
      )
    })
  })

  describe('adminApi.put', () => {
    it('should send PUT request with JSON body and credentials', async () => {
      // Arrange
      ;(global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      })

      const updateData = { regular_price: 10000, discounted_price: 5000 }

      // Act
      await adminApi.put('/api/admin/settings', updateData)

      // Assert
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/admin/settings',
        expect.objectContaining({
          method: 'PUT',
          credentials: 'include',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify(updateData),
        })
      )
    })

    it('should handle PUT without body', async () => {
      // Arrange
      ;(global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      })

      // Act
      await adminApi.put('/api/admin/settings')

      // Assert
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/admin/settings',
        expect.objectContaining({
          method: 'PUT',
          credentials: 'include',
          body: undefined,
        })
      )
    })
  })

  describe('adminApi.delete', () => {
    it('should send DELETE request with credentials', async () => {
      // Arrange
      ;(global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      })

      // Act
      await adminApi.delete('/api/admin/reviews/123')

      // Assert
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/admin/reviews/123',
        expect.objectContaining({
          method: 'DELETE',
          credentials: 'include',
        })
      )
    })
  })

  describe('Error handling', () => {
    it('should propagate fetch errors', async () => {
      // Arrange
      const errorMessage = 'Network error'
      ;(global.fetch as jest.Mock).mockRejectedValue(new Error(errorMessage))

      // Act & Assert
      await expect(adminApi.get('/api/admin/test')).rejects.toThrow(errorMessage)
    })
  })

  describe('Response handling', () => {
    it('should return Response object', async () => {
      // Arrange
      const mockResponse = {
        ok: true,
        status: 200,
        json: async () => ({ data: 'test' }),
      }
      ;(global.fetch as jest.Mock).mockResolvedValue(mockResponse)

      // Act
      const response = await adminApi.get('/api/admin/test')

      // Assert
      expect(response).toHaveProperty('ok', true)
      expect(response).toHaveProperty('status', 200)
    })
  })
})
