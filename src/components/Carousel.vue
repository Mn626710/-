<template>
  <el-carousel height="100vh" :interval="5000" arrow="always" indicator-position="bottom" class="carousel">
    <el-carousel-item v-for="item in carouselItems" :key="item.id">
      <div class="carousel-item" @click="navigateTo(item.link)">
        <!-- 图片轮播项 -->
        <div v-if="item.type === 'image'" class="carousel-content">
          <img 
            :src="getCarouselImageUrl(item.id)" 
            alt="轮播图" 
            class="carousel-image"
          />
          <div class="carousel-text">
            <h2>{{ item.title || '中国非物质文化遗产保护' }}</h2>
            <p>{{ item.description || '传承中华文明，保护文化遗产' }}</p>
          </div>
        </div>
        <!-- 视频轮播项（增加错误处理） -->
        <div v-else-if="item.type === 'video'" class="carousel-content">
          <video 
            :src="getCarouselVideoUrl(item.id)" 
            class="carousel-video"
            autoplay 
            loop 
            muted 
            playsinline
            controls
            @loadeddata="() => log.info('视频加载完成', { id: item.id, src: getCarouselVideoUrl(item.id) })"
            @error="(e) => {
              log.error('视频加载失败', { id: item.id, error: e, src: getCarouselVideoUrl(item.id) });
              console.error(`视频ID: ${item.id} 加载失败`, e);
            }"
            @play="() => log.info('视频开始播放', { id: item.id })"
          />
          <div class="carousel-text">
            <h2>{{ item.title || '中国非物质文化遗产保护' }}</h2>
            <p>{{ item.description || '传承中华文明，保护文化遗产' }}</p>
          </div>
        </div>
      </div>
    </el-carousel-item>
  </el-carousel>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from '../utils/axios';
import { useRouter } from 'vue-router';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[Carousel] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[Carousel] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[Carousel] ${message}`, error);
  }
};

// 定义轮播图数据类型
interface CarouselItem {
  id: number;
  type: string; // image或video
  imageBase64?: string;
  videoBase64?: string;
  videoUrl?: string;
  title?: string;
  description?: string;
  link?: string;
}

const router = useRouter();
const carouselItems = ref<CarouselItem[]>([]);

// 获取轮播图图片URL
const getCarouselImageUrl = (id: number) => {
  // 过滤ID中的非数字字符，确保路径正确
  const actualId = id.toString().replace(/[^0-9]/g, '');
  return `http://localhost:8082/api/heritage/carousel/image/${actualId}`;
};

// 获取轮播视频URL（最终版）
const getCarouselVideoUrl = (id: number) => {
  // 过滤ID中的非数字字符，确保路径正确
  const actualId = id.toString().replace(/[^0-9]/g, '');
  return `http://localhost:8082/api/heritage/carousel/video/${actualId}`;
};

// 跳转到指定链接
const navigateTo = (link?: string) => {
  if (link) {
    log.info('跳转到链接', { link });
    router.push(link);
  }
};

// 处理自定义指示器点击事件
const handleIndicatorClick = (index: number) => {
  // 获取el-carousel组件实例
  const carousel = document.querySelector('.carousel')?.__vueParentComponent;
  if (carousel) {
    // 调用组件的setActiveItem方法切换轮播项
    (carousel.proxy as any).setActiveItem(index);
  }
};

// 获取轮播数据
const fetchCarouselData = async () => {
  log.info('开始获取轮播图数据');
  try {
    const response = await axios.get('/heritage/carousel');
    log.info('获取轮播图数据响应', { status: response.status }); 
    carouselItems.value = response.data;
    log.info('更新后的轮播图数据', { count: carouselItems.value.length });
    
    // 打印每个轮播项的关键信息，便于调试
    carouselItems.value.forEach(item => {
      log.info('轮播图项详情', { 
        id: item.id, 
        type: item.type, 
        imageBase64: item.imageBase64 ? '存在' : '不存在',
        videoUrl: getCarouselVideoUrl(item.id)
      });
    });
  } catch (error) {
    log.error('获取轮播图数据失败:', error);
  }
};

// 组件挂载时加载数据
onMounted(async () => {
  log.info('组件挂载，开始获取轮播图数据');
  await fetchCarouselData();
});

// 暴露刷新方法供父组件调用
const refreshCarousel = async () => {
  log.info('刷新轮播图数据');
  await fetchCarouselData();
};

defineExpose({
  refreshCarousel
});
</script>

<style scoped>
.carousel {
  width: 100%;
  height: 100vh;
  position: relative;
  overflow: hidden;
}

.carousel-item {
  position: relative;
  width: 100%;
  height: 100vh;
  cursor: pointer;
  overflow: hidden;
}

.carousel-content {
  position: relative;
  width: 100%;
  height: 100%;
}

.carousel-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.carousel-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.carousel-text {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 40px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
  color: white;
  text-align: left;
}

.carousel-text h2 {
  font-size: 32px;
  margin-bottom: 10px;
  font-weight: bold;
}

.carousel-text p {
  font-size: 16px;
  margin: 0;
  opacity: 0.9;
}

/* 隐藏默认指示器 */
:deep(.el-carousel__indicators) {
  display: block;
}
</style>