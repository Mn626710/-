import axios from 'axios';

// 创建axios实例
const service = axios.create({
  baseURL: '/api', // 基础URL
  timeout: 10000, // 请求超时时间
  // 不设置默认的Content-Type，让浏览器根据请求体自动设置
});

// 请求拦截器
service.interceptors.request.use(
  (config) => {
    // 添加token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // 对于FormData请求，不要设置Content-Type
    // 让浏览器自动添加正确的Content-Type，包括boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    } else if (!config.headers['Content-Type']) {
      // 对于非FormData请求，默认设置Content-Type为application/json
      config.headers['Content-Type'] = 'application/json';
    }
    
    // 添加请求日志
    console.log(`[REQUEST] ${config.method?.toUpperCase()} ${config.url}`);
    console.log(`[REQUEST HEADERS]`, config.headers);
    if (config.data instanceof FormData) {
      console.log(`[REQUEST DATA] FormData (${config.data.getAll('avatarFile') ? '包含头像文件' : '不包含头像文件'})`);
    } else {
      console.log(`[REQUEST DATA]`, config.data);
    }
    
    return config;
  },
  (error) => {
    console.error(`[REQUEST ERROR]`, error.message);
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  (response) => {
    // 添加响应日志
    console.log(`[RESPONSE] ${response.config.method?.toUpperCase()} ${response.config.url} ${response.status} ${response.statusText}`);
    console.log(`[RESPONSE HEADERS]`, response.headers);
    console.log(`[RESPONSE DATA]`, response.data);
    return response;
  },
  (error) => {
    // 添加错误响应日志
    if (error.response) {
      // 服务器返回了错误响应
      console.error(`[RESPONSE ERROR] ${error.config.method?.toUpperCase()} ${error.config.url} ${error.response.status} ${error.response.statusText}`);
      console.error(`[ERROR RESPONSE HEADERS]`, error.response.headers);
      console.error(`[ERROR RESPONSE DATA]`, error.response.data);
    } else if (error.request) {
      // 请求已发送但没有收到响应
      console.error(`[REQUEST ERROR] ${error.config.method?.toUpperCase()} ${error.config.url} 服务器无响应`);
      console.error(`[ERROR REQUEST]`, error.request);
    } else {
      // 请求配置错误
      console.error(`[REQUEST CONFIG ERROR]`, error.message);
    }
    return Promise.reject(error);
  }
);

export default service;