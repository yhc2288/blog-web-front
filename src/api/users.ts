import request from './request'
import type { LoginResult, UserProfile } from '@/types/blog'

/** 登录，POST /login，data 为 { token } */
export function login(payload: { username: string; password: string }) {
  return request.post<LoginResult>('/login', payload)
}

/** 获取当前登录用户资料，GET /user/profile */
export function getProfile() {
  return request.get<UserProfile>('/user/profile')
}

/** 修改当前登录用户资料，PUT /user/profile */
export function updateProfile(data: Partial<UserProfile>) {
  return request.put<void>('/user/profile', data)
}
