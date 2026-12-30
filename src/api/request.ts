import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'
import { getToken, removeToken } from '@/utils/auth'
import router from '@/router'
import { ElMessage } from 'element-plus'

// 覆盖 axios 类型：拦截器已经把 AxiosResponse 拆成 data 返回
declare module 'axios' {
  interface AxiosInstance {
    request<T = any>(config: AxiosRequestConfig): Promise<T>
    get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
    delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
    head<T = any>(url: string, config?: AxiosRequestConfig): Promise<T>
    post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
    put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
    patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T>
  }
}

const request = axios.create({
  baseURL: '/api', // Vite dev server 代理 /api → http://localhost:8082
  timeout: 15000,
})

// ============ 请求拦截器：自动带 token ============
request.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers.token = token
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ============ 响应拦截器 ============
// 后端返回统一格式：{ code: 1, data: ..., msg: '' }  成功 code=1，失败 code≠1
request.interceptors.response.use(
  (response) => {
    const res = response.data

    // 不是标准 { code, data } 结构（比如文件下载），直接返回
    if (res.code === undefined) return res

    if (res.code === 1) {
      return res.data
    }

    // 401 未登录 / token 过期
    if (res.code === 401) {
      removeToken()
      ElMessage.error('登录已过期，请重新登录')
      // 管理端入口是 /admin.html（hash 路由），游客端入口是首页
      if (window.location.pathname.includes('admin')) {
        window.location.href = '/admin.html#/login'
      }
      return Promise.reject(new Error(res.msg || '未授权'))
    }

    ElMessage.error(res.msg || '请求失败')
    return Promise.reject(new Error(res.msg || '请求失败'))
  },
  (error) => {
    if (error.response?.status === 401) {
      removeToken()
      ElMessage.error('登录已过期，请重新登录')
      if (window.location.pathname.includes('admin')) {
        window.location.href = '/admin.html#/login'
      } else {
        router.push('/login')
      }
    } else {
      ElMessage.error(error.message || '网络错误')
    }
    return Promise.reject(error)
  }
)

export default request
