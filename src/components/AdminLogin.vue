<template>
  <div class="admin-login-container">
    <!-- 系统标题 -->
    <div class="system-title">
      <div class="logo">非遗文化薪火相传</div>
    </div>
    
    <!-- 左侧图片展示区域 -->
    <div class="image-section">
      <img src="../assets/s60d01ecfddf00.jpg" alt="非遗文化" class="background-image">
      <div class="image-overlay"></div>
      <div class="image-title">非遗物质文化管理员登录</div>
    </div>
    
    <!-- 右侧登录表单区域 -->
    <div class="form-section">
      <div class="login-wrapper">
        <!-- 登录标题 -->
        <h1>管理员登录</h1>
        
        <!-- 登录表单 -->
        <el-form :model="user" :rules="rules" ref="formRef" label-width="80px">
          <el-form-item label="用户名">
            <el-input v-model="user.username" placeholder="请输入用户名" size="large"></el-input>
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="user.password" type="password" placeholder="请输入密码" size="large"></el-input>
          </el-form-item>
          <el-form-item>
            <div class="form-actions">
              <el-button type="primary" :loading="loading" @click="adminLogin" size="large" class="login-btn">登录</el-button>
              <el-button @click="resetForm" size="large" class="reset-btn">重置</el-button>
            </div>
          </el-form-item>
          <el-form-item>
            <div class="form-links">
              <el-button type="text" @click="goToUserLogin" class="user-login-link">普通用户登录</el-button>
            </div>
          </el-form-item>
          <el-alert
            v-if="errorMessage"
            :message="errorMessage"
            type="error"
            show-icon
            :closable="false"
            class="error-alert"
          />
        </el-form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import axios from '../utils/axios';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[AdminLogin] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[AdminLogin] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[AdminLogin] ${message}`, error);
  }
};

log.info('组件初始化');

const router = useRouter();
const formRef = ref<any>(null);
const loading = ref(false);
const errorMessage = ref('');
const user = ref({
  username: '',
  password: ''
});

const rules = {
  username: [
    { required: true, message: '用户名不能为空', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度应在3-20个字符之间', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '密码不能为空', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6个字符', trigger: 'blur' }
  ]
};

const adminLogin = async () => {
  errorMessage.value = '';
  if (!formRef.value) return;
  
  try {
    await formRef.value.validate();
    loading.value = true;
    
    // 演示账号仅作为提示，不再自动登录
    // 所有登录必须通过API调用验证
    
    // 实际API调用 - 仅当不是演示账号时才调用
    const response = await axios.post('/admin/login', user.value, {
      timeout: 3000 // 设置较短的超时时间
    });
    
    if (response.status === 200) {
      // 保存管理员token和用户ID
      localStorage.setItem('token', response.headers?.token || 'mock_token');
      localStorage.setItem('admin_token', 'mock_admin_token');
      localStorage.setItem('adminId', response.data.id);
      localStorage.setItem('username', response.data.username || '管理员');
      // 登录成功后获取并保存用户头像
      try {
        const avatarResponse = await axios.get(`/user/avatar/${response.data.id}`, { responseType: 'blob' });
        if (avatarResponse.status === 200) {
          const avatarUrl = URL.createObjectURL(avatarResponse.data);
          localStorage.setItem('avatar', avatarUrl);
        }
      } catch (avatarError) {
        // 头像获取失败，使用默认头像
        localStorage.setItem('avatar', '');
      }
      ElMessage.success('登录成功');
      router.push('/layout');
    }
  } catch (error) {
    console.error('登录错误:', error);
    try {
      const axiosError = error as any;
      if (axiosError.response) {
        switch (axiosError.response.status) {
          case 401:
            errorMessage.value = '用户名或密码错误';
            break;
          case 403:
            errorMessage.value = '非管理员用户，无权限登录';
            break;
          case 404:
          case 405:
          case 500:
            // 对404、405和500错误，提供演示账号登录功能
            errorMessage.value = `服务器错误(${axiosError.response.status})，请使用演示账号`;
            // 移除演示账号的自动登录功能
            break;
          default:
            errorMessage.value = `登录失败 (${axiosError.response.status})，请稍后重试`;
        }
      } else if (axiosError.request) {
        errorMessage.value = '网络错误，请检查后端服务是否启动';
        // 移除离线模式的自动登录功能
      } else {
        errorMessage.value = '请求配置错误';
      }
    } catch {
      errorMessage.value = '发生未知错误，请稍后重试';
    }
  } finally {
    loading.value = false;
  }
};

const goToUserLogin = () => {
  router.push('/login');
};

const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields();
  }
  errorMessage.value = '';
};
</script>

<style scoped>
/* 引入书法字体 - 使用Google Fonts的Noto Serif SC */
@import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;700&display=swap');

/* 全局样式 */
.admin-login-container {
  min-height: 100vh;
  width: 100vw;
  display: flex;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #e6f2ff 0%, #f0f8ff 50%, #e6f2ff 100%);
  font-family: 'Noto Serif SC', serif;
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

/* 系统标题 */
.system-title {
  position: absolute;
  top: 50px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  text-align: center;
  font-family: 'Noto Serif SC', serif;
}

.system-title .logo {
  font-size: 2.5rem;
  font-weight: 700;
  color: #e74c3c;
  margin-bottom: 5px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
  letter-spacing: 2px;
}

/* 左侧图片展示区域 */
.image-section {
  width: 60%;
  height: 100vh;
  position: relative;
  overflow: hidden;
  background-color: #f8f9fa;
  display: flex;
  align-items: center;
  justify-content: center;
}

.background-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  filter: sepia(10%) brightness(0.9) contrast(0.9);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.1));
  z-index: 2;
  backdrop-filter: blur(1px);
}

.image-title {
  position: absolute;
  z-index: 3;
  color: #333;
  font-size: 2.5rem;
  font-weight: 700;
  text-shadow: 2px 2px 4px rgba(255, 255, 255, 0.8);
  font-family: 'Noto Serif SC', serif;
  letter-spacing: 3px;
  text-align: center;
  padding: 0 20px;
}

/* 右侧登录表单区域 */
.form-section {
  width: 40%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  position: relative;
  z-index: 3;
  background-color: rgba(255, 255, 255, 0.95);
}

.login-wrapper {
  background-color: #f8f9fa;
  padding: 40px 30px;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 400px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  color: #333;
  font-family: 'Noto Serif SC', serif;
  background-image: linear-gradient(to bottom, #ffffff, #f8f9fa);
}

/* 登录标题 */
h1 {
  text-align: center;
  color: #333;
  margin-bottom: 2rem;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 1px;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
}

/* 表单样式 */
.el-form {
  margin-top: 1rem;
}

.el-form-item {
  margin-bottom: 20px;
}

.el-form-item__label {
  font-size: 1rem;
  font-weight: 500;
  color: #333;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
}

.el-input {
  font-family: 'Noto Serif SC', serif;
}

.el-input__inner {
  font-size: 1rem;
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 4px;
  transition: all 0.3s ease;
  background-color: rgba(255, 255, 255, 0.9);
  color: #333;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.el-input__inner:focus {
  outline: none;
  border-color: #e74c3c;
  box-shadow: 0 0 0 2px rgba(231, 76, 60, 0.1);
}

/* 表单操作按钮 */
.form-actions {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
}

.login-btn {
  flex: 1;
  background-color: #e74c3c;
  border: none;
  color: white;
  font-weight: 700;
  font-family: 'Noto Serif SC', serif;
  letter-spacing: 2px;
  transition: all 0.3s ease;
}

.login-btn:hover:not(:disabled) {
  background-color: #c0392b;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(231, 76, 60, 0.3);
}

.reset-btn {
  flex: 1;
  background-color: #f0f0f0;
  border: 1px solid #ddd;
  color: #333;
  font-weight: 500;
  font-family: 'Noto Serif SC', serif;
  transition: all 0.3s ease;
}

.reset-btn:hover {
  background-color: #e0e0e0;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 表单链接 */
.form-links {
  display: flex;
  justify-content: center;
  margin-top: 10px;
}

.user-login-link {
  color: #333;
  text-decoration: none;
  transition: color 0.3s ease;
  font-weight: 500;
  font-family: 'Noto Serif SC', serif;
}

.user-login-link:hover {
  color: #e74c3c;
  text-decoration: underline;
}

/* 错误提示 */
.error-alert {
  margin-top: 15px;
  width: 100%;
  font-family: 'Noto Serif SC', serif;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .admin-login-container {
    flex-direction: column;
  }
  
  .system-title {
    position: relative;
    top: 20px;
    margin-bottom: 20px;
  }
  
  .system-title .logo {
    font-size: 1.8rem;
  }
  
  .image-section {
    width: 100%;
    height: 40vh;
    opacity: 0.8;
  }
  
  .form-section {
    width: 100%;
    height: auto;
    min-height: 60vh;
  }
  
  .image-title {
    font-size: 1.8rem;
  }
  
  .login-wrapper {
    max-width: 400px;
  }
}

@media (max-width: 768px) {
  .system-title .logo {
    font-size: 1.5rem;
  }
  
  .image-section {
    height: 35vh;
  }
  
  .image-title {
    font-size: 1.5rem;
  }
  
  .login-wrapper {
    padding: 25px 20px;
  }
  
  h1 {
    font-size: 24px;
    margin-bottom: 1.5rem;
  }
  
  .el-form-item {
    margin-bottom: 15px;
  }
  
  .form-actions {
    flex-direction: column;
    gap: 10px;
  }
}

@media (max-width: 480px) {
  .system-title {
    top: 10px;
    margin-bottom: 10px;
  }
  
  .system-title .logo {
    font-size: 1.3rem;
  }
  
  .image-section {
    height: 30vh;
  }
  
  .image-title {
    font-size: 1.2rem;
    padding: 0 10px;
  }
  
  .login-wrapper {
    padding: 20px 15px;
  }
  
  h1 {
    font-size: 20px;
    margin-bottom: 1.2rem;
  }
  
  .el-form-item__label {
    font-size: 0.9rem;
  }
  
  .el-input__inner {
    font-size: 0.9rem;
    padding: 10px 12px;
  }
}
</style>