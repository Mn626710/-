<template>
  <div class="resource-h5-appreciation">
    <!-- 导航栏 -->
    <NavigationBar />
    
    <div class="container">
      <!-- 面包屑导航 -->
      <div class="breadcrumb">
        <el-breadcrumb separator=">">
          <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item>资源</el-breadcrumb-item>
          <el-breadcrumb-item>H5赏析</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <DecorativeTitle title="H5赏析" />
      <div class="h5-appreciation-grid">
        <!-- H5赏析内容将通过API动态加载 -->
        <el-card v-for="item in h5Items" :key="item.id" class="h5-item-card">
          <template #cover>
            <img :src="item.thumbnailUrl" :alt="item.title" />
          </template>
          <h3>{{ item.title }}</h3>
          <p>{{ item.description }}</p>
          <div class="h5-item-footer">
            <el-tag>{{ item.category }}</el-tag>
            <el-button type="primary" size="small" @click="openH5(item.url)">查看详情</el-button>
          </div>
        </el-card>
      </div>
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-icon class="loading-spinner">
          <Loading />
        </el-icon>
      </div>
      <!-- 无数据状态 -->
      <div v-else-if="h5Items.length === 0" class="empty-state">
        <el-empty description="暂无H5赏析内容" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElEmpty } from 'element-plus';
import { ElIcon } from 'element-plus';
import { Loading } from '@element-plus/icons-vue';
import NavigationBar from './NavigationBar.vue';
import DecorativeTitle from './DecorativeTitle.vue';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.info(`[ResourceH5Appreciation] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[ResourceH5Appreciation] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[ResourceH5Appreciation] ${message}`, error);
  }
};

log.info('组件初始化');

// 数据类型定义
interface H5Item {
  id: number;
  title: string;
  description: string;
  thumbnailUrl: string;
  url: string;
  category: string;
}

// 响应式数据
const h5Items = ref<H5Item[]>([]);
const loading = ref(false);

// 获取H5赏析数据
const fetchH5Items = async () => {
  loading.value = true;
  try {
    // 模拟API请求
    // const response = await axios.get('/api/resource/h5');
    // h5Items.value = response.data;
    
    // 模拟数据
    h5Items.value = [
      {
        id: 1,
        title: '中国传统节日H5',
        description: '介绍中国传统节日的起源和习俗',
        thumbnailUrl: 'https://picsum.photos/400/200?random=20',
        url: '#',
        category: '民俗'
      },
      {
        id: 2,
        title: '非遗技艺展示H5',
        description: '通过H5形式展示传统技艺的制作过程',
        thumbnailUrl: 'https://picsum.photos/400/200?random=21',
        url: '#',
        category: '传统技艺'
      },
      {
        id: 3,
        title: '非遗传承人故事H5',
        description: '讲述非遗传承人的精彩故事',
        thumbnailUrl: 'https://picsum.photos/400/200?random=22',
        url: '#',
        category: '传承人'
      }
    ];
    
    log.info('获取H5赏析数据成功', { count: h5Items.value.length });
  } catch (error) {
    log.error('获取H5赏析数据失败', error);
    ElMessage.error('获取H5赏析数据失败，请稍后重试');
  } finally {
    loading.value = false;
  }
};

// 打开H5
const openH5 = (url: string) => {
  log.info('打开H5链接', { url });
  window.open(url, '_blank');
};

// 组件挂载时获取数据
onMounted(() => {
  fetchH5Items();
});
</script>

<style scoped>
.resource-h5-appreciation {
  padding: 20px 0;
  background-color: #f5f7fa;
  min-height: calc(100vh - 160px);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 面包屑导航样式 */
.breadcrumb {
  margin-bottom: 15px;
  padding: 10px 0;
  font-size: 14px;
  color: #666;
}

h1 {
  font-size: 28px;
  color: #333;
  margin-bottom: 30px;
  text-align: center;
}

.h5-appreciation-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 30px;
  margin-bottom: 40px;
}

.h5-item-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.h5-item-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.h5-item-card .el-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.h5-item-card h3 {
  font-size: 18px;
  color: #333;
  margin-bottom: 10px;
}

.h5-item-card p {
  font-size: 14px;
  color: #666;
  margin-bottom: 20px;
  line-height: 1.5;
  flex: 1;
}

.h5-item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .h5-appreciation-grid {
    grid-template-columns: 1fr;
  }
}
</style>