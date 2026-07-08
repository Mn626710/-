<template>
  <div class="anime-page">
    <h1>动漫详情页</h1>
    
    <div class="anime-info" v-if="animeData">
      <img 
        :src="animeData.coverUrl" 
        :alt="animeData.title" 
        class="anime-cover"
      >
      <div class="anime-details">
        <h2>{{ animeData.title }}</h2>
        <p><strong>类型：</strong>{{ animeData.genres.join(' / ') }}</p>
        <p><strong>评分：</strong>{{ animeData.rating }}</p>
        <p><strong>简介：</strong>{{ animeData.description }}</p>
        <button @click="handleFavorite">
          {{ isFavorite ? '取消收藏' : '收藏' }}
        </button>
      </div>
    </div>

    <div v-else class="loading">加载中...</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[AnimePage] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[AnimePage] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[AnimePage] ${message}`, error);
  }
};

log.info('组件初始化');

// 定义动漫数据类型
interface Anime {
  id: number;
  title: string;
  coverUrl: string;
  genres: string[];
  rating: number;
  description: string;
}

// 状态定义
const animeData = ref<Anime | null>(null);
const isFavorite = ref(false);

// 模拟获取动漫数据
const fetchAnimeData = async () => {
  // 实际项目中替换为真实接口
  await new Promise(resolve => setTimeout(resolve, 800));
  
  animeData.value = {
    id: 1,
    title: "进击的巨人",
    coverUrl: "https://picsum.photos/400/600?random=1",
    genres: ["动作", "科幻", "悬疑"],
    rating: 9.2,
    description: "在一个被巨人支配的世界中，人类为了生存而战斗的故事..."
  };
};

// 收藏处理
const handleFavorite = () => {
  isFavorite.value = !isFavorite.value;
  alert(isFavorite.value ? "已添加到收藏" : "已取消收藏");
};

// 组件挂载时获取数据
onMounted(() => {
  fetchAnimeData();
});
</script>

<style scoped>
.anime-page {
  max-width: 1200px;
  margin: 20px auto;
  padding: 0 20px;
}

.anime-info {
  display: flex;
  gap: 30px;
  margin-top: 20px;
}

.anime-cover {
  width: 300px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

.anime-details {
  flex: 1;
}

.anime-details h2 {
  margin-top: 0;
  color: #333;
}

.anime-details p {
  line-height: 1.6;
  color: #666;
}

button {
  margin-top: 20px;
  padding: 8px 16px;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s;
}

button:hover {
  background: #359e75;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #666;
}
</style>