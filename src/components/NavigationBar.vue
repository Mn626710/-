<template>
  <div class="header">
    <div class="header-content">
      <div class="logo">
        <!-- 动态中国龙 -->
        <svg class="dragon-svg" viewBox="0 0 160 60" width="160" height="60" style="margin: 0 15px;">
          <defs>
            <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#ffd700" />
              <stop offset="100%" stop-color="#d4af37" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          <!-- 祥云 -->
          <g class="clouds" filter="url(#glow)">
            <path d="M30,15 Q35,10 40,15 Q45,10 50,15 Q55,10 60,15 Q55,20 50,15 Q45,20 40,15 Q35,20 30,15" fill="url(#gold)" opacity="0.6"/>
            <path d="M80,15 Q85,10 90,15 Q95,10 100,15 Q105,10 110,15 Q105,20 100,15 Q95,20 90,15 Q85,20 80,15" fill="url(#gold)" opacity="0.6"/>
          </g>
          <path class="dragon-body" d="M10,30 C20,25 30,35 40,30 C50,25 60,35 70,30 C80,25 90,35 100,30 C105,28 110,32 115,30"
                fill="none" stroke="url(#gold)" stroke-width="4" filter="url(#glow)"/>
          <!-- 龙爪 -->
          <g class="dragon-claws" filter="url(#glow)">
            <!-- 左前爪 -->
            <path d="M40,30 L35,40 L37,40 L33,45 L39,40 L41,45 L45,40 L43,40 L40,30" fill="url(#gold)"/>
            <!-- 右前爪 -->
            <path d="M70,30 L75,40 L73,40 L77,45 L71,40 L69,45 L65,40 L67,40 L70,30" fill="url(#gold)"/>
            <!-- 左后爪 -->
            <path d="M20,30 L15,40 L17,40 L13,45 L19,40 L21,45 L25,40 L23,40 L20,30" fill="url(#gold)"/>
            <!-- 右后爪 -->
            <path d="M90,30 L95,40 L93,40 L97,45 L91,40 L89,45 L85,40 L87,40 L90,30" fill="url(#gold)"/>
          </g>
          <!-- 增强版龙头 -->
          <g class="dragon-head" filter="url(#glow)">
            <path d="M115,30 L125,25 L120,30 L125,35 L115,30" fill="url(#gold)"/>
            <path d="M125,25 L130,23 L125,30 L130,27 Z" fill="url(#gold)"/>
            <path d="M125,35 L130,33 L125,30 L130,37 Z" fill="url(#gold)"/>
            <!-- 眼睛 -->
            <circle cx="122" cy="27" r="2" fill="black"/>
            <circle cx="122" cy="33" r="2" fill="black"/>
            <!-- 牙齿 -->
            <path d="M125,30 L130,29 L130,31 L125,30" fill="white"/>
          </g>
          <path class="dragon-tail" d="M10,30 L5,28 L5,32 Z" fill="url(#gold)" filter="url(#glow)"/>
        </svg>
        <span>中国非物质文化遗产网</span>
      </div>
      <div class="nav-container">
        <el-menu :default-active="activeIndex" mode="horizontal" router class="nav-menu">
          <el-menu-item index="/home">首页</el-menu-item>
          <el-menu-item index="/org">非遗项目</el-menu-item>
          <el-menu-item index="/policy">政策</el-menu-item>
          <el-menu-item index="/news">资讯</el-menu-item>
          <el-menu-item index="/list">清单</el-menu-item>
          <el-sub-menu 
            index="resource" 
            class="resource-menu-item"
          >
            <template #title>资源</template>
            <el-menu-item index="/resource/exhibition">展览</el-menu-item>
            <el-menu-item index="/resource/audiovisual">影音</el-menu-item>
            <el-menu-item index="/resource/gallery">图集</el-menu-item>
            <el-menu-item index="/resource/h5">H5赏析</el-menu-item>
          </el-sub-menu>
          <el-menu-item index="/academic">学术</el-menu-item>
          <el-menu-item index="/encyclopedia">百科</el-menu-item>
        </el-menu>
      </div>
      <div class="user-info">
        <div v-if="isLoggedIn" class="logged-in-info">
          <div class="user-avatar" @click="navigateTo('/profile')">
            <el-avatar :size="32" :src="userAvatar" class="avatar">
              {{ username.charAt(0).toUpperCase() }}
            </el-avatar>
          </div>
          <el-button type="text" @click="logout">退出登录</el-button>
        </div>
        <div v-else>
          <el-button type="text" @click="navigateTo('/login')">登录</el-button>
          <el-button type="text" @click="navigateTo('/register')">注册</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

// 路由
const router = useRouter();

// 响应式数据
const activeIndex = ref('/home');
const isLoggedIn = ref(false);
const username = ref('');
const userAvatar = ref('');

// 监听路由变化，更新activeIndex
router.afterEach((to) => {
  activeIndex.value = to.path;
});

// 检查登录状态
const checkLoginStatus = () => {
  isLoggedIn.value = !!localStorage.getItem('token');
  username.value = localStorage.getItem('username') || '用户';
  userAvatar.value = localStorage.getItem('avatar') || '';
};

// 退出登录
const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('admin_token');
  localStorage.removeItem('userId');
  localStorage.removeItem('adminId');
  localStorage.removeItem('username');
  localStorage.removeItem('avatar');
  checkLoginStatus();
  router.push('/login');
};

// 导航方法
const navigateTo = (path: string) => {
  router.push(path);
};

// 组件挂载时检查登录状态
onMounted(() => {
  checkLoginStatus();
});
</script>

<style scoped>
.header {
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 80px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: bold;
}

.logo img {
  height: 50px;
}

/* 龙身体摆动动画 */
.dragon-body {
  animation: body-wave 4s ease-in-out infinite, breath 3s ease-in-out infinite;
  transform-origin: center;
}

/* 龙头轻微晃动 */
.dragon-head {
  animation: head-nod 3s ease-in-out infinite, lift 2s ease-in-out infinite;
  transform-origin: left center;
}

/* 龙尾摆动 */
.dragon-tail {
  animation: tail-wag 5s ease-in-out infinite;
  transform-origin: right center;
}

/* 龙爪动画 */
.dragon-claws path {
  animation: claw-move 3s ease-in-out infinite;
  transform-origin: top center;
}

/* 祥云动画 */
.clouds path {
  animation: cloud-float 6s ease-in-out infinite;
  transform-origin: center;
}

.clouds path:nth-child(1) {
  animation-delay: 0s;
}

.clouds path:nth-child(2) {
  animation-delay: 2s;
}

/* 不同爪子的动画延迟，使动作更自然 */
.dragon-claws path:nth-child(1) {
  animation-delay: 0s;
}

.dragon-claws path:nth-child(2) {
  animation-delay: 0.5s;
}

.dragon-claws path:nth-child(3) {
  animation-delay: 1s;
}

.dragon-claws path:nth-child(4) {
  animation-delay: 1.5s;
}

/* 鼠标悬停加速 */
svg:hover .dragon-body {
  animation-duration: 3s, 2s;
}

/* 龙爪动画 */
@keyframes claw-move {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(5px) rotate(5deg); }
}

/* 龙身波浪动画 */
@keyframes body-wave {
  0%, 100% { d: path("M10,30 C20,25 30,35 40,30 C50,25 60,35 70,30 C80,25 90,35 100,30 C105,28 110,32 115,30"); }
  50% { d: path("M10,30 C20,35 30,25 40,30 C50,35 60,25 70,30 C80,35 90,25 100,30 C105,32 110,28 115,30"); }
}

/* 龙身呼吸动画 */
@keyframes breath {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

/* 龙头点头动画 */
@keyframes head-nod {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(5deg); }
}

/* 龙抬头动画 */
@keyframes lift {
  0% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
  100% { transform: translateY(0); }
}

/* 龙尾摆动动画 */
@keyframes tail-wag {
  0%, 100% { transform: rotate(0deg); }
  50% { transform: rotate(-8deg); }
}

/* 祥云浮动动画 */
@keyframes cloud-float {
  0%, 100% { transform: translateX(0) translateY(0); }
  50% { transform: translateX(5px) translateY(-3px); }
}

/* 手机端隐藏龙，避免拥挤 */
@media (max-width: 768px) {
  .dragon-svg {
    display: none;
  }
}

.nav-menu {
  background: transparent;
  border-bottom: none;
  flex: 1;
  max-width: 600px;
}

.nav-menu .el-menu-item {
  color: white;
}

.nav-menu .el-menu-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.user-info {
  display: flex;
  gap: 10px;
  z-index: 100;
  align-items: center;
}

.user-avatar {
  cursor: pointer;
  margin-right: 5px;
}

.avatar {
  transition: transform 0.2s;
}

.avatar:hover {
  transform: scale(1.1);
}

/* 资源菜单样式 */
.resource-menu-item {
  position: relative;
}

/* 自定义子菜单样式 */
:deep(.resource-menu-item .el-sub-menu__title) {
  color: white !important;
}

:deep(.resource-menu-item .el-sub-menu__title:hover) {
  background: rgba(255, 255, 255, 0.1) !important;
}

/* 自定义下拉菜单样式 */
:deep(.resource-menu-item .el-menu--popup) {
  background-color: white !important;
  border: 1px solid #e0e0e0 !important;
}

:deep(.resource-menu-item .el-menu--popup .el-menu-item) {
  color: #333 !important;
}

:deep(.resource-menu-item .el-menu--popup .el-menu-item:hover) {
  color: #409eff !important;
  background-color: #f5f7fa !important;
}
</style>