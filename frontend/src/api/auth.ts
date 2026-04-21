import client from './client'
import type { User } from '../types'

export const authApi = {
  register: (data: { email: string; password: string; nickname: string }) =>
    client.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    client.post('/auth/login', data),

  logout: () => client.post('/auth/logout'),

  verify: (token: string) => client.get(`/auth/verify?token=${token}`),

  me: () => client.get<User>('/auth/me'),
}
