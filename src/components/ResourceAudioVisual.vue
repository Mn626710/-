<template>
  <div class="resource-audiovisual">
    <!-- 导航栏 -->
    <NavigationBar />
    
    <div class="container">
      <!-- 面包屑导航 -->
      <div class="breadcrumb">
        <el-breadcrumb separator=">">
          <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item>资源</el-breadcrumb-item>
          <el-breadcrumb-item>影音</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <DecorativeTitle title="影音" />
      
      <!-- 分类筛选 -->
      <div class="filter-section">
        <el-radio-group v-model="activeFilter" size="large">
          <el-radio-button label="all">全部</el-radio-button>
          <el-radio-button label="video">视频</el-radio-button>
          <el-radio-button label="audio">音频</el-radio-button>
        </el-radio-group>
        
        <div class="search-box">
          <el-input
            v-model="searchQuery"
            placeholder="搜索"
            clearable
            size="large"
            @keyup.enter="handleSearch"
          >
            <template #append>
              <el-button type="primary" @click="handleSearch">搜索</el-button>
            </template>
          </el-input>
        </div>
      </div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-loading-spinner class="loading-spinner"></el-loading-spinner>
        <p>加载中...</p>
      </div>
      
      <!-- 空状态 -->
      <div v-else-if="filteredItems.length === 0" class="empty-container">
        <el-empty description="暂无影音资料"></el-empty>
      </div>
      
      <!-- 影音列表 -->
      <div v-else class="audiovisual-grid">
        <div v-for="item in filteredItems" :key="item.id" class="audiovisual-card">
          <div class="audiovisual-image">
            <!-- 视频封面使用video标签，显示第一帧 -->
            <video 
              v-if="item.type === 'video'" 
              :src="item.fileUrl" 
              :alt="item.title" 
              preload="metadata" 
              class="video-thumbnail"
            ></video>
            <!-- 音频封面继续使用img标签 -->
            <img 
              v-else 
              :src="item.thumbnailUrl" 
              :alt="item.title" 
            />
            <div class="play-button" @click="playItem(item)">
              <i :class="item.type === 'video' ? 'el-icon-video-play' : 'el-icon-headset' "></i>
            </div>
          </div>
          <div class="audiovisual-info">
            <h3 class="audiovisual-title">{{ item.title }}</h3>
            <p class="audiovisual-meta">
              <span class="item-type" :class="item.type">{{ item.type === 'video' ? '视频' : '音频' }}</span>
              <span class="duration">{{ item.duration }}</span>
              <span class="play-count">{{ item.playCount }} 播放</span>
            </p>
          </div>
        </div>
      </div>
      
      <!-- 分页 -->
      <div v-if="filteredItems.length > 0" class="pagination">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[6, 12, 24, 48]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="filteredItems.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
      
      <!-- 播放弹窗 -->
      <el-dialog
        v-model="playDialogVisible"
        :title="currentPlayingItem?.title || '播放'"
        width="80%"
        fullscreen
      >
        <div class="play-container">
          <div v-if="currentPlayingItem?.type === 'video'" class="video-player">
            <video controls :src="currentPlayingItem?.fileUrl" style="width: 100%; height: auto;"></video>
          </div>
          <div v-else class="audio-player">
            <audio controls :src="currentPlayingItem?.fileUrl" style="width: 100%;"></audio>
          </div>
          <div class="play-info">
            <h3>{{ currentPlayingItem?.title }}</h3>
            <p>{{ currentPlayingItem?.description }}</p>
          </div>
        </div>
      </el-dialog>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import axios from '../utils/axios';
import NavigationBar from './NavigationBar.vue';
import DecorativeTitle from './DecorativeTitle.vue';

// 定义影音项接口
interface AudiovisualItem {
  id: number;
  title: string;
  type: 'video' | 'audio';
  thumbnailUrl: string;
  fileUrl: string;
  duration: string;
  playCount: number;
  description?: string;
}

// 后端返回的资料接口
interface HeritageMaterial {
  id: number;
  name: string;
  materialType: string;
  filePath: string;
  description?: string;
  uploadTime: string;
  heritageId: number;
}

// 响应式数据
const audiovisualItems = ref<AudiovisualItem[]>([]);
const allMaterials = ref<HeritageMaterial[]>([]);
const activeFilter = ref('all');
const searchQuery = ref('');
const playDialogVisible = ref(false);
const currentPlayingItem = ref<AudiovisualItem | null>(null);
const loading = ref(false);

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 6,
  total: 0
});

// 获取所有非遗资料
const fetchMaterials = async () => {
  try {
    loading.value = true;
    const response = await axios.get('/material');
    allMaterials.value = response.data;
    console.log('获取到的资料:', allMaterials.value);
    // 转换为影音项格式
    convertToAudiovisualItems();
  } catch (error) {
    console.error('获取资料失败:', error);
  } finally {
    loading.value = false;
  }
};

// 将后端资料转换为前端影音项
const convertToAudiovisualItems = () => {
  const items: AudiovisualItem[] = allMaterials.value
    .filter(material => {
      // 筛选视频和音频类型
      const type = material.materialType.toLowerCase();
      return type.includes('视频') || type.includes('音频') || type.includes('video') || type.includes('audio');
    })
    .map(material => {
      // 确定类型
      const type = material.materialType.toLowerCase();
      const isVideo = type.includes('视频') || type.includes('video');
      
      return {
        id: material.id,
        title: material.name,
        type: isVideo ? 'video' : 'audio',
        thumbnailUrl: isVideo ? '' : `https://picsum.photos/600/400?random=${material.id}`, // 音频使用随机图片，视频不使用
        fileUrl: `/api/material/file/${material.id}`, // 构建文件访问URL
        duration: '00:00', // 默认时长
        playCount: Math.floor(Math.random() * 1000) + 1, // 随机播放次数
        description: material.description || ''
      };
    });
  
  audiovisualItems.value = items;
  pagination.total = items.length;
};

// 计算过滤后的影音项
const filteredItems = computed(() => {
  let items = [...audiovisualItems.value];
  
  // 分类过滤
  if (activeFilter.value !== 'all') {
    items = items.filter(item => item.type === activeFilter.value);
  }
  
  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    items = items.filter(item => item.title.toLowerCase().includes(query));
  }
  
  return items;
});

// 播放影音项
const playItem = (item: AudiovisualItem) => {
  currentPlayingItem.value = item;
  playDialogVisible.value = true;
};

// 搜索处理
const handleSearch = () => {
  console.log('搜索:', searchQuery.value);
  // 搜索逻辑通过 computed 属性自动处理
};

// 分页处理
const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
};

const handleCurrentChange = (page: number) => {
  pagination.currentPage = page;
};

// 组件挂载时获取数据
onMounted(() => {
  console.log('Audiovisual page mounted');
  fetchMaterials();
});
</script>

<style scoped>
.resource-audiovisual {
  padding: 20px 0;
  background-color: #fafafa;
  min-height: 100vh;
}

.container {
  max-width: 100%;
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

.section-title {
  text-align: center;
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 30px;
  padding: 20px 0;
  border-bottom: 2px solid #409eff;
  display: inline-block;
  width: 100%;
}

.filter-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  background-color: white;
  padding: 15px 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  width: 100%;
}

.search-box {
  flex: 1;
  max-width: 400px;
  margin-left: 20px;
}

.audiovisual-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 25px;
  margin-bottom: 30px;
}

.audiovisual-card {
  background-color: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
}

.audiovisual-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.15);
}

.audiovisual-image {
  position: relative;
  width: 100%;
  padding-top: 66.67%; /* 3:2 aspect ratio */
  overflow: hidden;
}

.audiovisual-image img,
.audiovisual-image video {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

/* 视频封面样式 */
.video-thumbnail {
  /* 隐藏视频控件 */
  pointer-events: none;
  /* 确保视频显示正常 */
  display: block;
  background-color: #000;
}

.audiovisual-card:hover .video-thumbnail {
  transform: scale(1.05);
}

.audiovisual-card:hover .audiovisual-image img {
  transform: scale(1.05);
}

.play-button {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  background-color: rgba(0, 0, 0, 0.6);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 24px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.audiovisual-card:hover .play-button {
  opacity: 1;
}

.audiovisual-info {
  padding: 15px;
}

.audiovisual-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  height: 48px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.audiovisual-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #999;
}

.item-type {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
}

.item-type.video {
  background-color: #fef0f0;
  color: #f56c6c;
}

.item-type.audio {
  background-color: #f0f9eb;
  color: #67c23a;
}

.duration, .play-count {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

/* 加载状态样式 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.loading-spinner {
  font-size: 48px;
  margin-bottom: 16px;
}

.loading-container p {
  color: #666;
  font-size: 16px;
}

/* 空状态样式 */
.empty-container {
  padding: 60px 0;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.play-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.video-player, .audio-player {
  width: 100%;
  background-color: #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
}

video, audio {
  width: 100%;
}

.play-info {
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
}

.play-info h3 {
  margin-bottom: 10px;
  color: #333;
}

.play-info p {
  color: #666;
  line-height: 1.6;
}
</style>