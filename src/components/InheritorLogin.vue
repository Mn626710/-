<template>
  <div class="inheritor-login-container">
    <!-- 飘雪动画容器 -->
    <div class="snow-container">
      <div v-for="i in 100" :key="i" class="snowflake"></div>
    </div>
    
    <!-- 背景装饰元素 -->
    <div class="background-decoration">
      <div class="poem">
        <p>传承非遗文化，弘扬民族精神</p>
        <p>匠心独运，薪火相传</p>
        <p>技艺精湛，文化瑰宝</p>
        <p>传承有道，创新无疆</p>
      </div>
    </div>
    
    <!-- 系统标题 -->
    <div class="system-title">
      <div class="logo">非遗传承人登录</div>
    </div>
    
    <!-- 左侧视频播放区域 -->
    <div class="video-section">
      <!-- 视频播放区域 -->
      <video
        class="background-video"
        autoplay
        loop
        playsinline
        preload="auto"
      >
        <source :src="videoUrl" type="video/mp4">
        您的浏览器不支持视频播放
      </video>
      <div class="video-overlay"></div>
      <div class="video-title">匠心传承</div>
    </div>
    
    <!-- 右侧登录表单区域 -->
    <div class="login-section">
      <div class="login-wrapper">
        <!-- 登录方式切换 -->
        <div class="login-tabs">
          <div class="tab-item scan-login">扫码登录</div>
          <div class="tab-item active account-login">账户登录</div>
        </div>
        
        <form @submit.prevent="handleLogin">
          <div class="form-item">
            <input v-model="user.username" type="text" placeholder="传承人账号" required>
          </div>
          <div class="form-item">
            <input v-model="user.password" type="password" placeholder="密码" required>
          </div>
          
          <!-- 自动登录和忘记密码 -->
          <div class="login-options">
            <label class="auto-login">
              <input type="checkbox" v-model="autoLogin"> 自动登录
            </label>
            <a href="#" class="forgot-password">忘记密码</a>
          </div>
          
          <!-- 登录按钮 -->
          <div class="login-button">
            <button type="submit" :disabled="loading">{{ loading ? '登录中...' : '登录' }}</button>
          </div>
          
          <!-- 立即注册 -->
          <div class="register-link">
            <span>还没有传承人账号？</span>
            <a href="#" @click.prevent="goToInheritorRegister" class="register-btn">立即注册</a>
          </div>
          
          <!-- 普通用户登录 -->
          <div class="user-login-link">
            <a href="#" @click.prevent="goToUserLogin">返回普通用户登录</a>
          </div>
          
          <!-- 错误提示 -->
          <div v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from '../utils/axios';
import { ElMessage } from 'element-plus';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[InheritorLogin] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[InheritorLogin] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[InheritorLogin] ${message}`, error);
  }
};

log.info('组件初始化');

const router = useRouter();
const loading = ref(false);
const errorMessage = ref('');
const autoLogin = ref(false);
const user = ref({
  username: '',
  password: ''
});

// 视频相关状态
const videoUrl = ref('/fyship/古琴.不染.mp4'); // 指定路径的视频URL

// 组件挂载时设置视频URL和雪花随机位置
onMounted(() => {
  log.info('组件挂载，设置视频URL', { url: videoUrl.value });
  
  // 设置雪花随机位置
  const snowflakes = document.querySelectorAll('.snowflake');
  snowflakes.forEach((snowflake, index) => {
    const flake = snowflake as HTMLElement;
    // 设置随机left位置（0-100%）
    const randomLeft = Math.random() * 100;
    flake.style.left = `${randomLeft}%`;
    
    // 设置随机动画延迟（0-5秒）
    const randomDelay = Math.random() * 5;
    flake.style.animationDelay = `${randomDelay}s`;
    
    // 设置随机初始top位置（-50px到-100px）
    const randomTop = Math.random() * -50 - 50;
    flake.style.top = `${randomTop}px`;
  });
  
  // 确保视频有声音
  const video = document.querySelector('.background-video') as HTMLVideoElement;
  if (video) {
    video.muted = false;
    // 尝试播放视频（处理浏览器自动播放策略）
    video.play().catch(error => {
      console.warn('视频自动播放失败，可能是浏览器策略限制：', error);
    });
  }
});

// 组件卸载时清理资源
onUnmounted(() => {
  log.info('组件卸载');
});

const handleLogin = async () => {
  errorMessage.value = '';
  loading.value = true;
  
  try {
    // 调用传承人登录接口
    const response = await axios.post('/inheritor/login', user.value);

    if (response.status === 200) {
        // 保存token到localStorage
        localStorage.setItem('token', response.headers?.token || 'mock_token');
        
        // 保存用户ID到localStorage
        const loggedInUser = response.data;
        localStorage.setItem('userId', loggedInUser.id);
        localStorage.setItem('username', loggedInUser.username || '传承人');
        // 登录成功后获取并保存用户头像
        try {
          const avatarResponse = await axios.get(`/user/avatar/${loggedInUser.id}`, { responseType: 'blob' });
          if (avatarResponse.status === 200) {
            const avatarUrl = URL.createObjectURL(avatarResponse.data);
            localStorage.setItem('avatar', avatarUrl);
          }
        } catch (avatarError) {
          // 头像获取失败，使用默认头像
          localStorage.setItem('avatar', '');
        }
        
        // 传承人登录成功，跳转到传承人仪表盘
        router.push('/inheritor/dashboard');
    }
  } catch (error) {
    try {
      const axiosError = error as any;
      if (axiosError.response) {
        switch (axiosError.response.status) {
          case 401:
            errorMessage.value = '用户名或密码错误';
            break;
          case 403:
            errorMessage.value = '非传承人用户无法登录';
            break;
          case 404:
          case 405:
          case 500:
            errorMessage.value = `服务器错误(${axiosError.response.status})，请稍后重试`;
            break;
          default:
            errorMessage.value = `登录失败 (${axiosError.response.status})，请稍后重试`;
        }
      } else if (axiosError.request) {
        errorMessage.value = '网络错误，请检查后端服务是否启动';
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

const goToInheritorRegister = () => {
  router.push('/inheritor/register');
};

const goToUserLogin = () => {
  router.push('/login');
};

const resetForm = () => {
  user.value.username = '';
  user.value.password = '';
  errorMessage.value = '';
};
</script>

<style scoped>
/* 引入书法字体 - 使用Google Fonts的Noto Serif SC（思源宋体，具有书法风格） */
@import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;700&display=swap');

/* 全局样式 */
.inheritor-login-container {
  min-height: 100vh;
  width: 100vw;
  display: flex;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #f0e6d2 0%, #e6d2b8 50%, #f0e6d2 100%);
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  font-family: 'Noto Serif SC', serif;
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

/* 背景装饰元素 */
.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  overflow: hidden;
}



/* 诗词元素 */
.poem {
  position: absolute;
  top: 30%;
  left: 15%;
  z-index: 2;
  color: #8b4513;
  font-size: 1.2rem;
  line-height: 2;
  text-shadow: 1px 1px 2px rgba(255, 255, 255, 0.8);
  font-family: 'Noto Serif SC', serif;
  letter-spacing: 1px;
  font-weight: 400;
}

/* 系统标题 */
.system-title {
  position: absolute;
  top: 50px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 3;
  text-align: center;
  font-family: 'Noto Serif SC', serif;
}

.system-title .logo {
  font-size: 2.5rem;
  font-weight: 700;
  color: #8b4513;
  margin-bottom: 5px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
  letter-spacing: 2px;
}

.system-title h2 {
  font-size: 1.8rem;
  color: #333;
  margin: 0;
  text-shadow: 1px 1px 2px rgba(255, 255, 255, 0.8);
  font-weight: 400;
}

/* 左侧视频播放区域 */
.video-section {
  width: 60%;
  height: 100vh;
  position: relative;
  overflow: hidden;
  opacity: 0.7;
  background-color: #f8f9fa;
}

.background-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  filter: sepia(10%) brightness(0.9) contrast(0.9);
}

.video-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.1));
  z-index: 2;
  backdrop-filter: blur(1px);
}

.video-title {
  position: absolute;
  bottom: 50px;
  left: 50px;
  z-index: 3;
  color: #8b4513;
  font-size: 2.5rem;
  font-weight: 700;
  text-shadow: 2px 2px 4px rgba(255, 255, 255, 0.8);
  font-family: 'Noto Serif SC', serif;
  letter-spacing: 3px;
}

/* 右侧登录表单区域 */
.login-section {
  width: 40%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  position: relative;
  z-index: 3;
}

.login-wrapper {
  background-image: url('/fyship/古琴登录页面背景图.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-color: #f8f9fa;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 380px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  color: #333;
  font-family: 'Noto Serif SC', serif;
}

/* 登录方式切换 */
.login-tabs {
  display: flex;
  margin-bottom: 25px;
  border-bottom: 1px solid #eee;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 10px 0;
  cursor: pointer;
  color: #666;
  font-size: 1rem;
  transition: all 0.3s ease;
  border-bottom: 2px solid transparent;
  font-weight: 400;
}

.tab-item.active {
  color: #8b4513;
  border-bottom-color: #8b4513;
  font-weight: 700;
}

.tab-item:hover {
  color: #8b4513;
}

/* 表单样式 */
.form-item {
  margin-bottom: 20px;
}

.form-item input {
  width: 100%;
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
  font-size: 1rem;
  transition: all 0.3s ease;
  background-color: rgba(255, 255, 255, 0.9);
  color: #333;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  font-family: 'Noto Serif SC', serif;
}

.form-item input:focus {
  outline: none;
  border-color: #8b4513;
  box-shadow: 0 0 0 2px rgba(139, 69, 19, 0.1);
}

/* 登录选项 */
.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  font-size: 0.95rem;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
}

.auto-login {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: #333;
  font-weight: 500;
}

.auto-login input {
  margin-right: 5px;
}

.forgot-password {
  color: #8b4513;
  text-decoration: none;
  transition: color 0.3s ease;
  font-weight: 700;
}

.forgot-password:hover {
  color: #654321;
  text-decoration: underline;
}

/* 登录按钮 */
.login-button {
  margin-bottom: 20px;
}

.login-button button {
  width: 100%;
  padding: 12px;
  background-color: #8b4513;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: 700;
  transition: all 0.3s ease;
  font-family: 'Noto Serif SC', serif;
  letter-spacing: 2px;
}

.login-button button:hover:not(:disabled) {
  background-color: #654321;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(139, 69, 19, 0.3);
}

.login-button button:disabled {
  background-color: #d2b48c;
  color: #654321;
  cursor: not-allowed;
}

/* 注册链接 */
.register-link {
  text-align: center;
  margin-bottom: 15px;
  font-size: 0.95rem;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
}

.register-link span {
  color: #333;
  font-weight: 500;
}

.register-btn {
  color: #8b4513;
  text-decoration: none;
  font-weight: 700;
  transition: color 0.3s ease;
}

.register-btn:hover {
  color: #654321;
  text-decoration: underline;
}

/* 普通用户登录链接 */
.user-login-link {
  text-align: center;
  font-size: 0.9rem;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8);
}

.user-login-link a {
  color: #333;
  text-decoration: none;
  transition: color 0.3s ease;
  font-weight: 500;
}

.user-login-link a:hover {
  color: #8b4513;
  text-decoration: underline;
}

/* 错误提示 */
.error-message {
  color: #8b4513;
  margin-top: 15px;
  padding: 10px;
  background-color: #f8e6d2;
  border: 1px solid #d2b48c;
  border-radius: 4px;
  font-size: 0.9rem;
  text-align: center;
  font-weight: 500;
}

/* 飘雪动画样式 */
.snow-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 10;
  pointer-events: none;
}

.snowflake {
  position: absolute;
  width: 10px;
  height: 10px;
  background-color: white;
  border-radius: 50%;
  opacity: 0.8;
  animation: fall linear infinite;
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.8);
}

/* 雪花飘落动画 */
@keyframes fall {
  0% {
    transform: translateY(-100px) translateX(0) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 0.8;
  }
  90% {
    opacity: 0.8;
  }
  100% {
    transform: translateY(100vh) translateX(100px) rotate(360deg);
    opacity: 0;
  }
}

/* 为雪花添加随机样式，实现自然飘雪效果 */
.snowflake {
  /* 使用随机left值 */
  left: 0;
}

/* 使用不同的nth-child选择器创建随机效果 */
.snowflake:nth-child(odd) {
  width: 6px;
  height: 6px;
  animation-duration: 8s;
  animation-delay: 0s;
}

.snowflake:nth-child(even) {
  width: 8px;
  height: 8px;
  animation-duration: 10s;
  animation-delay: 0.5s;
}

.snowflake:nth-child(3n) {
  width: 5px;
  height: 5px;
  animation-duration: 12s;
  animation-delay: 1s;
}

.snowflake:nth-child(4n) {
  width: 7px;
  height: 7px;
  animation-duration: 9s;
  animation-delay: 1.5s;
}

.snowflake:nth-child(5n) {
  width: 9px;
  height: 9px;
  animation-duration: 11s;
  animation-delay: 2s;
}

.snowflake:nth-child(6n) {
  width: 6px;
  height: 6px;
  animation-duration: 13s;
  animation-delay: 2.5s;
}

.snowflake:nth-child(7n) {
  width: 8px;
  height: 8px;
  animation-duration: 10s;
  animation-delay: 3s;
}

.snowflake:nth-child(8n) {
  width: 5px;
  height: 5px;
  animation-duration: 12s;
  animation-delay: 3.5s;
}

.snowflake:nth-child(9n) {
  width: 7px;
  height: 7px;
  animation-duration: 9s;
  animation-delay: 4s;
}

.snowflake:nth-child(10n) {
  width: 10px;
  height: 10px;
  animation-duration: 14s;
  animation-delay: 4.5s;
}

.snowflake:nth-child(11n) {
  width: 6px;
  height: 6px;
  animation-duration: 8s;
  animation-delay: 5s;
}

.snowflake:nth-child(12n) {
  width: 8px;
  height: 8px;
  animation-duration: 10s;
  animation-delay: 5.5s;
}

.snowflake:nth-child(13n) {
  width: 5px;
  height: 5px;
  animation-duration: 12s;
  animation-delay: 6s;
}

.snowflake:nth-child(14n) {
  width: 7px;
  height: 7px;
  animation-duration: 9s;
  animation-delay: 6.5s;
}

.snowflake:nth-child(15n) {
  width: 9px;
  height: 9px;
  animation-duration: 11s;
  animation-delay: 7s;
}

/* 使用JavaScript动态设置随机位置 */

/* 响应式设计 */
@media (max-width: 1200px) {
  .poem {
    font-size: 1rem;
    left: 10%;
  }
}

@media (max-width: 1024px) {
  .inheritor-login-container {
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
  
  .system-title h2 {
    font-size: 1.3rem;
  }
  
  .video-section {
    width: 100%;
    height: 40vh;
    opacity: 0.8;
  }
  
  .login-section {
    width: 100%;
    height: auto;
    min-height: 60vh;
  }
  
  .poem {
    top: 15%;
    left: 50%;
    transform: translateX(-50%);
    text-align: center;
  }
  
  .video-title {
    font-size: 1.8rem;
    bottom: 30px;
    left: 30px;
  }
  
  .login-wrapper {
    max-width: 400px;
  }
}

@media (max-width: 768px) {
  .system-title .logo {
    font-size: 1.5rem;
  }
  
  .system-title h2 {
    font-size: 1.2rem;
  }
  
  .video-section {
    height: 35vh;
  }
  
  .poem {
    display: none;
  }
  
  .login-wrapper {
    padding: 25px 20px;
  }
  
  .video-title {
    font-size: 1.5rem;
    bottom: 20px;
    left: 20px;
  }
  
  .login-tabs {
    margin-bottom: 20px;
  }
  
  .form-item {
    margin-bottom: 15px;
  }
  
  .form-item input {
    padding: 10px 12px;
    font-size: 0.9rem;
  }
  
  .login-options {
    margin-bottom: 20px;
    font-size: 0.85rem;
  }
  
  .login-button button {
    padding: 10px;
    font-size: 0.95rem;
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
  
  .system-title h2 {
    font-size: 1rem;
  }
  
  .video-section {
    height: 30vh;
  }
  
  .video-title {
    font-size: 1.2rem;
    bottom: 15px;
    left: 15px;
  }
  
  .login-wrapper {
    padding: 20px 15px;
  }
  
  .tab-item {
    font-size: 0.9rem;
  }
}
</style>