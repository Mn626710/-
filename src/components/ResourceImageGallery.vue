<template>
  <div class="resource-gallery">
    <!-- 导航栏 -->
    <NavigationBar />
    
    <div class="container">
      <!-- 面包屑导航 -->
      <div class="breadcrumb">
        <el-breadcrumb separator=">">
          <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item>资源</el-breadcrumb-item>
          <el-breadcrumb-item>图集</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <DecorativeTitle title="图集" />
      
      <!-- 分类筛选 -->
      <div class="filter-section">
        <el-radio-group v-model="activeFilter" size="large">
          <el-radio-button label="all">全部</el-radio-button>
          <el-radio-button label="图集">图集</el-radio-button>
          <el-radio-button label="绘画">绘画</el-radio-button>
          <el-radio-button label="摄影">摄影</el-radio-button>
          <el-radio-button label="工艺">工艺</el-radio-button>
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
        <el-icon class="loading-icon">
          <Loading />
        </el-icon>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-container">
        <el-alert
          type="error"
          :title="error"
          show-icon
          :closable="false"
        />
      </div>
      
      <!-- 图集列表 -->
      <div v-else-if="galleries.length > 0" class="gallery-list">
        <div v-for="gallery in galleries" :key="gallery.id" class="gallery-card">
          <div class="gallery-preview" @click="viewGallery(gallery)">
            <div class="gallery-main-image">
              <img :src="gallery.mainImageUrl" :alt="gallery.title" />
            </div>
            <div class="gallery-thumbnails">
              <img
                v-for="(thumbnail, index) in gallery.thumbnails.slice(0, 3)"
                :key="index"
                :src="thumbnail"
                :alt="gallery.title + ' - 图' + (index + 1)"
              />
            </div>
            <div class="gallery-count">
              <span>{{ gallery.imageCount }} 张图片</span>
            </div>
          </div>
          <div class="gallery-info">
            <h3 class="gallery-title">{{ gallery.title }}</h3>
            <p class="gallery-date">{{ gallery.date }}</p>
          </div>
        </div>
      </div>
      
      <!-- 空状态 -->
      <div v-else class="empty-container">
        <el-empty description="暂无图集数据" />
      </div>
      
      <!-- 分页 -->
      <div v-if="galleries.length > 0" class="pagination">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
      
      <!-- 图片查看器 -->
      <div v-if="currentGallery" class="gallery-viewer-overlay" @click="closeGalleryViewer">
        <div class="gallery-viewer" @click.stop>
          <div class="viewer-header">
            <h3>{{ currentGallery.title }}</h3>
            <el-button type="text" class="close-button" @click="closeGalleryViewer">
              <i class="el-icon-close"></i>
            </el-button>
          </div>
          
          <div class="viewer-content">
            <div class="main-image-container">
              <el-image
                :src="currentGallery.images[currentImageIndex]"
                fit="contain"
                :preview-src-list="currentGallery.images"
              />
              <!-- 图片描述显示 -->
              <div v-if="currentGallery.description" class="image-description">
                {{ currentGallery.description }}
              </div>
              <div class="image-nav">
                <el-button
                  type="text"
                  class="nav-button prev"
                  @click="prevImage"
                  :disabled="currentImageIndex === 0"
                >
                  <i class="el-icon-arrow-left"></i>
                </el-button>
                <div class="image-info">
                  {{ currentImageIndex + 1 }} / {{ currentGallery.images.length }}
                </div>
                <el-button
                  type="text"
                  class="nav-button next"
                  @click="nextImage"
                  :disabled="currentImageIndex === currentGallery.images.length - 1"
                >
                  <i class="el-icon-arrow-right"></i>
                </el-button>
              </div>
            </div>
            
            <div class="thumbnail-nav">
              <div
                v-for="(image, index) in currentGallery.images"
                :key="index"
                class="thumbnail-item"
                :class="{ active: index === currentImageIndex }"
                @click="currentImageIndex = index"
              >
                <img :src="image" :alt="currentGallery.title + ' - 图' + (index + 1)" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import axios from '../utils/axios';
import { ElIcon } from 'element-plus';
import { Loading } from '@element-plus/icons-vue';
import NavigationBar from './NavigationBar.vue';
import DecorativeTitle from './DecorativeTitle.vue';

// 图集数据类型定义
interface ImageGallery {
  id: string;
  title: string;
  date: string;
  mainImageUrl: string;
  thumbnails: string[];
  images?: string[];
  imageCount: number;
  category: string;
  description?: string; // 添加描述字段
}

// 响应式数据
const galleries = ref<ImageGallery[]>([]);
const activeFilter = ref('all');
const searchQuery = ref('');
const currentGallery = ref<ImageGallery | null>(null);
const currentImageIndex = ref(0);
const loading = ref(false);
const error = ref('');

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 6,
  total: 0
});

// 获取图集列表
const fetchGalleries = async () => {
  loading.value = true;
  error.value = '';
  try {
    const response = await axios.get('/material/galleries');
    galleries.value = response.data;
    pagination.total = response.data.length;
    console.log('获取图集列表成功:', response.data);
  } catch (err) {
    error.value = '获取图集列表失败，请稍后重试';
    console.error('获取图集列表失败:', err);
  } finally {
    loading.value = false;
  }
};

// 获取单个图集详情
const fetchGalleryDetail = async (galleryId: string) => {
  loading.value = true;
  error.value = '';
  try {
    const response = await axios.get(`/material/gallery/${galleryId}`);
    return response.data;
  } catch (err) {
    error.value = '获取图集详情失败，请稍后重试';
    console.error('获取图集详情失败:', err);
    return null;
  } finally {
    loading.value = false;
  }
};

// 查看图集
const viewGallery = async (gallery: ImageGallery) => {
  // 获取完整的图集详情，包括所有图片
  const galleryDetail = await fetchGalleryDetail(gallery.id);
  if (galleryDetail) {
    currentGallery.value = {
      ...gallery,
      images: galleryDetail.images
    };
    currentImageIndex.value = 0;
  }
};

// 关闭图集查看器
const closeGalleryViewer = () => {
  currentGallery.value = null;
};

// 上一张图片
const prevImage = () => {
  if (currentImageIndex.value > 0) {
    currentImageIndex.value--;
  }
};

// 下一张图片
const nextImage = () => {
  if (currentGallery.value && currentImageIndex.value < currentGallery.value.images!.length - 1) {
    currentImageIndex.value++;
  }
};

// 搜索处理
const handleSearch = () => {
  console.log('搜索:', searchQuery.value);
  // 这里可以添加实际的搜索逻辑
  // 目前简单过滤前端数据
  // const filtered = galleries.value.filter(gallery => 
  //   gallery.title.includes(searchQuery.value)
  // );
  // pagination.total = filtered.length;
  // pagination.currentPage = 1;
};

// 分页处理
const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
  pagination.currentPage = 1;
  // 这里可以添加实际的分页逻辑
};

const handleCurrentChange = (page: number) => {
  pagination.currentPage = page;
  // 这里可以添加实际的分页逻辑
};

// 组件挂载时获取数据
onMounted(() => {
  console.log('Image gallery page mounted');
  fetchGalleries();
});
</script>

<style scoped>
.resource-gallery {
  padding: 20px 0;
  background-color: #fafafa;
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

.gallery-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 25px;
  margin-bottom: 30px;
}

.gallery-card {
  background-color: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
}

.gallery-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.15);
}

.gallery-preview {
  position: relative;
}

.gallery-main-image {
  width: 100%;
  height: 400px;
  overflow: hidden;
}

.gallery-main-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.gallery-card:hover .gallery-main-image img {
  transform: scale(1.05);
}

.gallery-thumbnails {
  display: flex;
  gap: 5px;
  padding: 5px;
  background-color: white;
}

.gallery-thumbnails img {
  flex: 1;
  height: 80px;
  object-fit: cover;
  border: 2px solid transparent;
  transition: border-color 0.3s ease;
}

.gallery-card:hover .gallery-thumbnails img {
  border-color: #409eff;
}

.gallery-count {
  position: absolute;
  bottom: 15px;
  right: 15px;
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 5px 10px;
  border-radius: 15px;
  font-size: 14px;
}

.gallery-info {
  padding: 15px;
}

.gallery-title {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.gallery-date {
  font-size: 14px;
  color: #999;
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
  justify-content: center;
  align-items: center;
  height: 300px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.loading-icon {
  font-size: 48px;
  color: #409eff;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 错误状态样式 */
.error-container {
  margin: 20px 0;
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

/* 空状态样式 */
.empty-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

/* 图片查看器样式 */
.gallery-viewer-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(180, 0, 0, 0.95);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.gallery-viewer {
  width: 90%;
  height: 90%;
  background-color: rgba(180, 0, 0, 0.95);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.viewer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background-color: rgba(180, 0, 0, 0.95);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.viewer-header h3 {
  margin: 0;
  font-size: 18px;
  color: white;
}

.close-button {
  font-size: 20px;
  color: white;
}

.close-button:hover {
  color: #ffcccc;
}

.viewer-content {
  display: flex;
  flex: 1;
  overflow: hidden;
  background-color: rgba(180, 0, 0, 0.9);
}

.main-image-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background-color: rgba(180, 0, 0, 0.9);
}

.main-image-container img {
  max-width: 100%;
  max-height: 70vh;
  object-fit: contain;
}

/* 图片描述样式 */
.main-image-container {
  position: relative;
}

.image-description {
  position: absolute;
  bottom: 20px;
  left: 20px;
  max-width: 80%;
  max-height: 100px;
  padding: 10px 15px;
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  font-size: 14px;
  line-height: 1.5;
  border-radius: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  z-index: 10;
}

.image-nav {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 20px;
}

.nav-button {
  font-size: 24px;
  color: white;
}

.nav-button:hover:not(:disabled) {
  color: #ffcccc;
}

.image-info {
  font-size: 16px;
  color: white;
}

.thumbnail-nav {
  width: 150px;
  padding: 20px;
  background-color: rgba(180, 0, 0, 0.95);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-left: 1px solid rgba(255, 255, 255, 0.2);
}

.thumbnail-item {
  width: 100%;
  height: 100px;
  border: 2px solid transparent;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
}

.thumbnail-item:hover {
  border-color: #409eff;
  transform: scale(1.05);
}

.thumbnail-item.active {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.thumbnail-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>