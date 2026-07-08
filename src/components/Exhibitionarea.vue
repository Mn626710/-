<template>
  <div class="full-page" @click="handleClick">
    <!-- 新增展览图展示区域 -->
    <div class="exhibition-list-container">
      <h2>非遗展览（{{ exhibitionList.length }}）</h2>
      <div class="exhibition-list">
        <el-card v-for="exhibition in exhibitionList" :key="exhibition.id" class="exhibition-card">
          <el-image
            :src="exhibition.image ? `data:image/jpeg;base64,${exhibition.image}` : ''"
            :preview-src-list="exhibition.image ? [`data:image/jpeg;base64,${exhibition.image}`] : []"
            fit="cover"
            class="exhibition-poster"
            :fallback="'/src/assets/default-image.png'"
            @error="(e) => handleImageError(e, exhibition)"
          />
          <div class="exhibition-info">
            <h3>{{ exhibition.title }}</h3>
            <p class="viewers">{{ exhibition.viewers || 0 }}人参观</p>
            <p class="date">{{ formatDate(exhibition.startDate) }} 至 {{ formatDate(exhibition.endDate) }}</p>
          </div>
        </el-card>
      </div>
    </div>

    <!-- 点击动画元素 -->
    <div v-for="(circle, index) in clickCircles" :key="index" :style="{ left: circle.x + 'px', top: circle.y + 'px' }" class="click-circle"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from '../utils/axios';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[Exhibitionarea] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[Exhibitionarea] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[Exhibitionarea] ${message}`, error);
  }
};

log.info('组件初始化');

// 定义展览数据类型
interface Exhibition {
  id: number;
  title: string;
  viewers: number;
  startDate: string;
  endDate: string;
  image?: string; // Base64编码的图片
}

// 定义点击圆圈类型
interface ClickCircle {
  x: number;
  y: number;
}

const router = useRouter();
const clickCircles = ref<ClickCircle[]>([]);
// 新增展览图数据
const exhibitionList = ref<Exhibition[]>([]);
const isLoadingExhibition = ref(false);

const goToLogin = () => {
  router.push('/login');
};

const goToRegister = () => {
  router.push('/register');
};

const handleClick = (event: MouseEvent) => {
  const newCircle = {
    x: event.clientX,
    y: event.clientY
  };
  clickCircles.value.push(newCircle);

  // 移除动画元素
  setTimeout(() => {
    clickCircles.value.shift();
  }, 1000);
};

// 获取展览图数据
const getExhibitionData = async () => {
  isLoadingExhibition.value = true;
  try {
    const response = await axios.get('/exhibition');
    exhibitionList.value = response.data;
    log.info('成功获取展览数据', { count: exhibitionList.value.length });
  } catch (error) {
    ElMessage.error(`获取展览数据失败: ${(error as Error).message}`);
    log.error('获取展览数据失败', error);
  } finally {
    isLoadingExhibition.value = false;
  }
};

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

// 处理图片加载错误
const handleImageError = (e: Event, exhibition: Exhibition) => {
  log.warn(`展览图片加载失败: ${exhibition.id}`, e);
};

onMounted(() => {
  getExhibitionData(); // 新增获取展览图数据
});
</script>

<style scoped>
/* 全局样式：让页面铺满整个窗口 */
html,
body {
  margin: 0;
  padding: 0;
  height: 100%;
  width: 100%;
}

.full-page {
  min-height: 100vh; /* 确保容器占满视口高度 */
  display: flex;
  flex-direction: column; /* 垂直排列子元素（导航栏和内容区） */
  position: relative;
}

/* 移除白色背景导航栏样式 */
.white-nav {
  color: #2c3e50;
  display: flex;
  align-items: center;
  justify-content: flex-end; /* 将子元素靠右排列 */
  position: sticky;
  position: relative; /* 为小黄人图片的绝对定位提供参考 */
}

/* 小黄人图片样式 */
.minion-logo {
  position: absolute;
  top: -25px; 
  left: 0;
  width: 200px; 
  height: 100px; 
}

/* 动态小黄人样式 */
.running-minion {
  width: 50px; 
  height: 50px; 
  margin-left: 210px; 
  animation: run 1s steps(8) infinite; 
}

@keyframes run {
  from {
    background-position: 0 0;
  }
  to {
    background-position: -400px 0; 
  }
}

/* 欢迎文字样式 */
.welcome-text {
  color: black;
  font-size: 20px; 
  font-weight: bold;
  margin-left: 20px; 
  position: relative; 
  z-index: 1; 
  font-family: Inter, 'Helvetica Neue', Helvetica, 'PingFang SC',
  'Hiragino Sans GB', 'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
}

/* 移除海洋蓝导航栏背景颜色 */
.full-page .background1 {
  color: white;
  display: flex;
  align-items: center;
  position: sticky;
}

/* 海洋蓝导航栏鼠标悬浮样式 */
.full-page .background1 .el-menu-item:hover {
  background-color: #005fa3 !important;
}

/* 使用更具体的选择器 */
.full-page .background1 .el-menu-item.is-active,
.full-page .background1 .el-menu-item {
  color: #ffffff !important;
}

.right-menu-items {
  margin-left: auto;
}

/* 展览图样式 */
.exhibition-list-container {
  margin-top: 20px;
  padding: 20px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  max-width: 1200px;
  margin: 20px auto;
}

.exhibition-list-container h2 {
  margin: 0 0 20px 0;
  font-size: 24px;
  color: #303133;
  text-align: center;
}

.exhibition-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
}

.exhibition-card {
  width: 220px;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
  overflow: hidden;
  border-radius: 8px;
}

.exhibition-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.exhibition-poster {
  width: 100%;
  height: 165px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.exhibition-card:hover .exhibition-poster {
  transform: scale(1.05);
}

.exhibition-info {
  padding: 12px;
}

.exhibition-info h3 {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  height: 40px;
}

.exhibition-info .viewers {
  margin: 0 0 4px 0;
  font-size: 14px;
  color: #606266;
}

.exhibition-info .date {
  margin: 0;
  font-size: 13px;
  color: #909399;
}

/* 点击动画样式 */
.click-circle {
  position: absolute;
  width: 50px;
  height: 50px;
  border: 2px solid #fff;
  border-radius: 50%;
  opacity: 1;
  animation: clickEffect 2s ease-out;
  pointer-events: none;
}

@keyframes clickEffect {
  from {
    transform: scale(0);
    opacity: 1;
  }
  to {
    transform: scale(3);
    opacity: 0;
  }
}

.el-upload__tip {
  font-size: 12px;
  color: #999;
  margin-top: 8px;
}

.avatar {
  width: 120px;
  height: 120px;
  display: block;
  object-fit: cover;
  border-radius: 4px;
  margin-bottom: 10px;
}
</style>