import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
  AxiosRequestHeaders,
} from 'axios'
import { ElMessage } from 'element-plus'
import NProgress from '@/config/nprogress'
import { UserStore } from '@/stores/modules/user'
import { getApiBaseUrl, normalizeMediaPayload } from '@/utils/media'
import 'nprogress/nprogress.css'

// 请求去重：存储进行中的请求
const pendingRequests = new Map<string, Promise<unknown>>()

// 生成请求唯一key
const generateRequestKey = (method: string, url: string, params?: unknown, data?: unknown): string => {
  return `${method.toUpperCase()}:${url}:${JSON.stringify(params)}:${JSON.stringify(data)}`
}

const instance: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 20000,
  headers: {
    Accept: 'application/json, text/plain, */*',
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  withCredentials: false,
})

instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    NProgress.start()

    if (config.url?.includes('/user/login')) {
      return config
    }

    const userStore = UserStore()
    const token = userStore.userInfo?.token

    if (token) {
      if (!config.headers) {
        config.headers = {} as AxiosRequestHeaders
      }
      config.headers.Authorization = token
    }

    return config
  },
  (error) => {
    console.error('Request error:', error)
    return Promise.reject(error)
  }
)

instance.interceptors.response.use(
  (response) => {
    NProgress.done()
    return normalizeMediaPayload(response.data)
  },
  (error) => {
    NProgress.done()

    if (error.response) {
      switch (error.response.status) {
        case 401:
          if (!error.config.url?.includes('/user/login')) {
            const userStore = UserStore()
            userStore.clearUserInfo()
            ElMessage.error('Login expired, please sign in again.')
          } else {
            ElMessage.error('Incorrect email or password.')
          }
          break
        case 403:
          ElMessage.error('Permission denied.')
          break
        case 404:
          ElMessage.error('Requested resource was not found.')
          break
        case 500:
          ElMessage.error('Server error.')
          break
        default:
          ElMessage.error('Network error.')
      }
    } else {
      ElMessage.error('Unable to reach the server.')
    }

    return Promise.reject(error)
  }
)

export const http = <T>(
  method: 'get' | 'post' | 'put' | 'delete' | 'patch',
  url: string,
  config?: Omit<AxiosRequestConfig, 'method' | 'url'>
): Promise<T> => {
  return instance({ method, url, ...config })
}

export const httpGet = <T>(url: string, params?: object): Promise<T> => {
  const key = generateRequestKey('get', url, params)

  // 如果有相同的请求正在进行，直接返回该Promise
  if (pendingRequests.has(key)) {
    return pendingRequests.get(key) as Promise<T>
  }

  const promise = instance.get<T>(url, { params }).then(res => res.data).finally(() => {
    pendingRequests.delete(key)
  }) as Promise<T>

  pendingRequests.set(key, promise)
  return promise
}

export const httpPost = <T>(
  url: string,
  data?: object,
  header?: object
): Promise<T> => instance.post(url, data, { headers: header })

export const httpUpload = <T>(
  url: string,
  formData: FormData,
  header?: object
): Promise<T> => {
  return instance.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      ...header,
    },
  })
}
