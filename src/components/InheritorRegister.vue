<template>
  <div class="inheritor-register-container">
    <div class="register-form">
      <h1>非遗传承人注册</h1>
      <form @submit.prevent="handleRegister">
        <div class="form-item">
          <label>用户名: </label>
          <input 
            v-model="user.username" 
            type="text" 
            placeholder="请输入用户名" 
            required
            minlength="3"
            maxlength="20"
          >
          <span v-if="errors.username" class="error-text">{{ errors.username }}</span>
        </div>
        <div class="form-item">
          <label>密码: </label>
          <input 
            v-model="user.password" 
            type="password" 
            placeholder="请输入密码" 
            required
            minlength="6"
          >
          <span v-if="errors.password" class="error-text">{{ errors.password }}</span>
        </div>
        <div class="form-actions">
          <button type="submit" :disabled="loading">{{ loading ? '注册中...' : '注册' }}</button>
          <button type="button" @click="goToInheritorLogin">已有账号？去登录</button>
        </div>
        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
        <div v-if="successMessage" class="success-message">
          {{ successMessage }}
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import axios from '../utils/axios';
import { ElMessage } from 'element-plus';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[InheritorRegister] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[InheritorRegister] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[InheritorRegister] ${message}`, error);
  }
};

log.info('组件初始化');

const router = useRouter();
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const user = ref({
  username: '',
  password: ''
});
const errors = ref({
  username: '',
  password: ''
});

// 简单的客户端验证
const validateForm = (): boolean => {
  let isValid = true;
  
  // 重置错误信息
  errors.value.username = '';
  errors.value.password = '';
  
  // 验证用户名
  if (!user.value.username.trim()) {
    errors.value.username = '用户名不能为空';
    isValid = false;
  } else if (user.value.username.length < 3 || user.value.username.length > 20) {
    errors.value.username = '用户名长度应在3-20个字符之间';
    isValid = false;
  }
  
  // 验证密码
  if (!user.value.password) {
    errors.value.password = '密码不能为空';
    isValid = false;
  } else if (user.value.password.length < 6) {
    errors.value.password = '密码长度不能少于6个字符';
    isValid = false;
  }
  
  return isValid;
};

const handleRegister = async () => {
  // 清除之前的消息
  errorMessage.value = '';
  successMessage.value = '';
  
  // 客户端验证
  if (!validateForm()) {
    return;
  }
  
  loading.value = true;
  
  try {
    // 添加超时设置
    const response = await axios.post('/inheritor/register', user.value, {
      timeout: 5000 // 设置超时时间为5秒
    });
    
    // 后端注册成功返回201状态码和'注册成功'消息
    if (response.status === 201) {
      // 使用后端返回的消息或默认消息
      successMessage.value = response.data || '注册成功，即将跳转到登录页...';
      
      // 3秒后跳转到传承人登录页
      setTimeout(() => {
        router.push('/inheritor/login');
      }, 3000);
    } else {
      errorMessage.value = '注册失败，请稍后重试';
    }
  } catch (error) {
    console.error('注册错误:', error);
    
    if (axios.isAxiosError(error)) {
      if (error.response) {
        // 后端返回的错误消息
        if (error.response.data && typeof error.response.data === 'string') {
          errorMessage.value = error.response.data;
        } else {
          // 根据后端InheritorController的错误处理进行适配
          switch (error.response.status) {
            case 500:
              errorMessage.value = '注册失败，请稍后重试';
              break;
            default:
              errorMessage.value = `注册失败，请稍后重试`;
          }
        }
      } else if (error.request) {
        errorMessage.value = '网络错误，请检查后端服务是否启动（端口8082）';
      }
    } else {
      errorMessage.value = '发生未知错误，请稍后重试';
    }
  } finally {
    loading.value = false;
  }
};

const goToInheritorLogin = () => {
  router.push('/inheritor/login');
};
</script>

<style scoped>
.inheritor-register-container {
  min-height: 100vh;
  width: 100vw;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #8b4513 0%, #a0522d 50%, #8b4513 100%);
  position: relative;
  padding: 20px;
  overflow: hidden;
}

.inheritor-register-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.7));
  z-index: 1;
}

.register-form {
  background-color: rgba(255, 255, 255, 0.95);
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 400px;
  z-index: 2;
  backdrop-filter: blur(5px);
}

h1 {
  text-align: center;
  color: #8b4513;
  margin-bottom: 20px;
  font-size: 24px;
  font-weight: 600;
  font-family: 'Noto Serif SC', serif;
}

.form-item {
  margin-bottom: 15px;
}

.form-item label {
  display: block;
  margin-bottom: 5px;
  font-weight: 600;
  color: #34495e;
  font-family: 'Noto Serif SC', serif;
}

.form-item input {
  width: 100%;
  padding: 10px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  box-sizing: border-box;
  font-size: 14px;
  transition: border-color 0.2s;
  font-family: 'Noto Serif SC', serif;
}

.form-item input:focus {
  outline: none;
  border-color: #8b4513;
}

.error-text {
  display: block;
  color: #f56c6c;
  font-size: 12px;
  margin-top: 5px;
}

.form-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 20px;
}

.form-actions button {
  padding: 10px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: opacity 0.2s;
  font-family: 'Noto Serif SC', serif;
}

.form-actions button:hover:not(:disabled) {
  opacity: 0.9;
}

.form-actions button[type="submit"] {
  background-color: #8b4513;
  color: white;
  font-weight: 600;
}

.form-actions button[type="submit"]:disabled {
  background-color: #d2b48c;
  cursor: not-allowed;
}

.form-actions button[type="button"] {
  background-color: #f0f2f5;
  color: #34495e;
}

/* 确保在小屏幕上也能正常显示 */
@media (max-width: 768px) {
  .register-form {
    padding: 25px 20px;
  }
  
  .inheritor-register-container {
    padding: 15px;
  }
}

.error-message {
  color: #f56c6c;
  margin-top: 15px;
  padding: 10px;
  background-color: #fef0f0;
  border: 1px solid #fbc4c4;
  border-radius: 4px;
  font-size: 14px;
  font-family: 'Noto Serif SC', serif;
}

.success-message {
  color: #67c23a;
  margin-top: 15px;
  padding: 10px;
  background-color: #f0f9ff;
  border: 1px solid #95d4ff;
  border-radius: 4px;
  font-size: 14px;
  font-family: 'Noto Serif SC', serif;
}
</style>