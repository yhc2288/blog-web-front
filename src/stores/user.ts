import { defineStore } from 'pinia'
import { ref } from 'vue'
import request from '@/api/request'
import { getToken, setToken, removeToken, getUser, setUser, removeUser } from '@/utils/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref<string | null>(getToken())
  const userInfo = ref<Record<string, any> | null>(getUser())
  const isLoggedIn = ref<boolean>(!!token.value)

  async function login(username: string, password: string) {
    const data = await request.post('/login', { username, password })
    token.value = data.token
    isLoggedIn.value = true
    setToken(data.token)

    // 登录后顺便拉一下用户资料存起来
    try {
      const profile = await request.get('/user/profile')
      userInfo.value = profile
      setUser(profile)
    } catch {
      /* profile 拉不到不影响登录 */
    }
    return data
  }

  function logout() {
    token.value = null
    userInfo.value = null
    isLoggedIn.value = false
    removeToken()
    removeUser()
  }

  async function fetchProfile() {
    const profile = await request.get('/user/profile')
    userInfo.value = profile
    setUser(profile)
    return profile
  }

  return { token, userInfo, isLoggedIn, login, logout, fetchProfile }
})
