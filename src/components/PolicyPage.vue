<template>
  <div class="policy-page">
    <!-- 导航栏 -->
    <el-header class="header">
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
          <el-menu :default-active="activeIndex" mode="horizontal" class="nav-menu">
            <el-menu-item index="1" @click="navigateTo('/home')">首页</el-menu-item>
            <el-menu-item index="2" @click="navigateTo('/org')">机构</el-menu-item>
            <el-menu-item index="3" @click="navigateTo('/policy')">政策</el-menu-item>
            <el-menu-item index="4" @click="navigateTo('/news')">资讯</el-menu-item>
            <el-menu-item index="5" @click="navigateTo('/list')">清单</el-menu-item>
            <el-sub-menu 
              index="6" 
              class="resource-menu-item"
            >
              <template #title>
                <span @click="navigateTo('/resource')">资源</span>
              </template>
              <el-menu-item index="6-1" @click="navigateTo('/resource/exhibition')">展览</el-menu-item>
              <el-menu-item index="6-2" @click="navigateTo('/resource/audiovisual')">影音</el-menu-item>
              <el-menu-item index="6-3" @click="navigateTo('/resource/gallery')">图集</el-menu-item>
              <el-menu-item index="6-4" @click="navigateTo('/resource/h5')">H5赏析</el-menu-item>
            </el-sub-menu>
            <el-menu-item index="7" @click="navigateTo('/academic')">学术</el-menu-item>
            <el-menu-item index="8" @click="navigateTo('/encyclopedia')">百科</el-menu-item>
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
    </el-header>

    <!-- 页面内容 -->
    <main class="main-content">
      <div class="container">
        <h1 class="page-title">非遗政策</h1>
        <div class="policies-grid">
          <el-card v-for="policy in heritagePolicies" :key="policy.id" class="policy-card">
            <div class="policy-header">
              <h3>{{ policy.title }}</h3>
              <el-tag :type="getPolicyTagType(policy.category)">{{ policy.category }}</el-tag>
            </div>
            <p class="policy-date">{{ policy.date }}</p>
            <p class="policy-summary">{{ policy.summary }}</p>
            <div class="policy-footer">
              <el-button type="primary" size="small" @click="navigateTo(policy.link)">查看详情</el-button>
            </div>
          </el-card>
        </div>
      </div>
    </main>

    <!-- 页脚 -->
    <el-footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-info">
            <p>中国非物质文化遗产网 © 2025 版权所有</p>
            <p>京ICP备xxxxxxxx号</p>
          </div>
          <div class="footer-links">
            <el-button type="text">关于我们</el-button>
            <el-button type="text">联系我们</el-button>
            <el-button type="text">隐私政策</el-button>
            <el-button type="text">使用条款</el-button>
          </div>
        </div>
      </div>
    </el-footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from '../utils/axios';
import { ElMessage } from 'element-plus';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.info(`[PolicyPage] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[PolicyPage] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[PolicyPage] ${message}`, error);
  }
};

log.info('组件初始化');

// 路由
const router = useRouter();

// 数据类型定义
interface Policy {
  id: number;
  title: string;
  date: string;
  summary: string;
  category: string;
  link: string;
}

// 响应式数据
const activeIndex = ref('3');
const isLoggedIn = ref(false);
const isAdmin = ref(false);
const username = ref('');
const userAvatar = ref('');
const heritagePolicies = ref<Policy[]>([
  {
    id: 1,
    title: '国家级非物质文化遗产代表性项目保护资金管理办法',
    date: '2025-03-15',
    summary: '为规范和加强国家级非物质文化遗产代表性项目保护资金的管理，提高资金使用效益，根据国家有关规定，制定本办法。',
    category: '资金管理',
    link: '/policy/funding-management'
  },
  {
    id: 2,
    title: '国家级非物质文化遗产代表性传承人认定与管理办法',
    date: '2025-01-10',
    summary: '为传承和弘扬中华优秀传统文化，加强国家级非物质文化遗产代表性传承人的认定与管理，根据《中华人民共和国非物质文化遗产法》等有关法律法规，制定本办法。',
    category: '传承人管理',
    link: '/policy/inheritor-management'
  },
  {
    id: 3,
    title: '非物质文化遗产数字化保护工程实施方案',
    date: '2024-12-05',
    summary: '为全面推进非物质文化遗产数字化保护工作，根据《中华人民共和国非物质文化遗产法》和国家有关规划，制定本实施方案。',
    category: '数字化保护',
    link: '/policy/digital-protection'
  },
  {
    id: 4,
    title: '关于进一步加强非物质文化遗产传播工作的意见',
    date: '2024-11-20',
    summary: '为进一步加强非物质文化遗产传播工作，提高全社会对非物质文化遗产的认知度、认同感和参与感，传承和弘扬中华优秀传统文化，现提出如下意见。',
    category: '传播推广',
    link: '/policy/communication-promotion'
  },
  {
    id: 5,
    title: '非物质文化遗产进校园实施指南',
    date: '2024-10-12',
    summary: '为深入贯彻落实中共中央办公厅、国务院办公厅《关于进一步加强非物质文化遗产保护工作的意见》，推动非物质文化遗产进校园活动规范开展，制定本指南。',
    category: '传承教育',
    link: '/policy/education'
  },
  {
    id: 6,
    title: '非物质文化遗产代表性项目保护单位管理办法',
    date: '2024-09-08',
    summary: '为规范和加强国家级非物质文化遗产代表性项目保护单位的管理，根据《中华人民共和国非物质文化遗产法》等有关法律法规，制定本办法。',
    category: '保护单位管理',
    link: '/policy/protection-unit-management'
  }
]);

// 获取政策标签类型
const getPolicyTagType = (category: string): string => {
  const tagTypes: Record<string, string> = {
    '资金管理': 'primary',
    '传承人管理': 'success',
    '数字化保护': 'warning',
    '传播推广': 'danger',
    '传承教育': 'info',
    '保护单位管理': 'purple'
  };
  return tagTypes[category] || 'default';
};

// 获取非遗政策数据
const fetchHeritagePolicies = async () => {
  try {
    // 模拟API请求
    // const response = await axios.get('/api/heritage-policies');
    // heritagePolicies.value = response.data;
    log.info('获取非遗政策数据成功', { count: heritagePolicies.value.length });
  } catch (error) {
    log.error('获取非遗政策数据失败', error);
  }
};

// 检查登录状态
const checkLoginStatus = () => {
  isLoggedIn.value = !!localStorage.getItem('token');
  isAdmin.value = !!localStorage.getItem('admin_token');
  username.value = localStorage.getItem('username') || '用户';
  userAvatar.value = localStorage.getItem('avatar') || '';
  // 如果没有头像数据，尝试从API获取
  if (isLoggedIn.value && !userAvatar.value) {
    fetchUserAvatar();
  }
};

// 从API获取用户头像
const fetchUserAvatar = async () => {
  try {
    const userId = localStorage.getItem('userId') || localStorage.getItem('adminId');
    if (!userId) return;
    
    const response = await axios.get(`/user/avatar/${userId}`, { responseType: 'blob' });
    if (response.status === 200) {
      const avatarUrl = URL.createObjectURL(response.data);
      userAvatar.value = avatarUrl;
      localStorage.setItem('avatar', avatarUrl);
    }
  } catch (error) {
    log.error('获取用户头像失败', error);
    // 头像获取失败，设置为空字符串，以便下次重新尝试获取
    userAvatar.value = '';
    localStorage.setItem('avatar', '');
  }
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
const navigateTo = async (path: string) => {
  log.info('导航到路径', { path });
  try {
    await router.push(path);
    log.info('导航成功');
  } catch (error) {
    log.error('导航失败', error);
    ElMessage.error('导航失败，请稍后重试');
  }
};

// 组件挂载时获取数据
onMounted(() => {
  checkLoginStatus();
  fetchHeritagePolicies();
});
</script>

<style scoped>
.policy-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 导航栏样式 */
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

.username {
  cursor: pointer;
  margin-right: 10px;
}

.username:hover {
  color: #409eff;
}

.avatar {
  transition: transform 0.2s;
}

.avatar:hover {
  transform: scale(1.1);
}

/* 页面内容样式 */
.main-content {
  flex: 1;
  padding: 40px 0;
  background: white;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.page-title {
  text-align: center;
  font-size: 32px;
  margin-bottom: 40px;
  color: #333;
}

/* 非遗政策样式 */
.policies-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
}

.policy-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.policy-card .el-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.policy-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10px;
}

.policy-header h3 {
  font-size: 18px;
  margin: 0;
  color: #333;
  flex: 1;
  margin-right: 10px;
  line-height: 1.3;
}

.policy-date {
  font-size: 12px;
  color: #909399;
  margin: 0 0 15px 0;
}

.policy-summary {
  font-size: 14px;
  color: #606266;
  margin: 0 0 20px 0;
  line-height: 1.6;
  flex: 1;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}

.policy-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: auto;
}

/* 页脚样式 */
.footer {
  background: #333;
  color: white;
  padding: 40px 0;
  margin-top: auto;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-info p {
  margin: 5px 0;
  font-size: 14px;
}

.footer-links .el-button {
  color: white;
  margin-left: 20px;
}

/* 资源菜单样式 */
.resource-menu-item {
  position: relative;
}

/* 自定义导航栏样式 */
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

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    height: auto;
    padding: 10px 20px;
  }
  
  .nav-menu {
    margin: 10px 0;
  }
  
  .policies-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .footer-content {
    flex-direction: column;
    gap: 20px;
    text-align: center;
  }
  
  .footer-links .el-button {
    margin: 0 10px;
  }
}
</style>
