<template>
  <div class="home-page">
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
            <!-- 隐藏用户名 -->
            <!-- <span class="username" @click="navigateTo('/profile')">{{ username }}</span> -->
            <el-button type="text" @click="logout">退出登录</el-button>
          </div>
          <div v-else>
            <el-button type="text" @click="navigateTo('/login')">登录</el-button>
            <el-button type="text" @click="navigateTo('/register')">注册</el-button>
          </div>
        </div>
      </div>
    </el-header>

    <!-- 轮播图 -->
    <Carousel />

    <!-- 非物质文化遗产地图 -->
    <div class="heritage-map-section">
      <div class="container">
        <h2 class="section-title">非物质文化遗产地图</h2>
        <div class="heritage-map-container">
          <div class="map-image">
            <div id="heritageMap" style="width: 100%; height: 500px;"></div>
          </div>
          <div class="map-stats" id="categoryPanel">
            <h3>【全国】</h3>
            <div class="stats-grid">
              <div class="stat-item">
                <div class="stat-value">251</div>
                <div class="stat-label">民间文学</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">431</div>
                <div class="stat-label">传统音乐</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">356</div>
                <div class="stat-label">传统舞蹈</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">473</div>
                <div class="stat-label">传统戏剧</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">213</div>
                <div class="stat-label">曲艺</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">166</div>
                <div class="stat-label">传统体育、游艺与杂技</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">417</div>
                <div class="stat-label">传统美术</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">629</div>
                <div class="stat-label">传统技艺</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">182</div>
                <div class="stat-label">传统医药</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">492</div>
                <div class="stat-label">民俗</div>
              </div>
            </div>
            <p class="map-note">说明：数据来自国务院及文化和旅游部官方公开信息，包含省级行政区划，数据统计至2024年3月13日。</p>
          </div>
        </div>
      </div>
    </div>
    


    <!-- 非遗项目分类 -->
    <div class="categories-section">
      <div class="container">
        <h2 class="section-title">国家级非物质文化遗产代表性项目名录</h2>
        <div class="categories-grid">
          <div v-for="category in categories" :key="category.id" class="category-card">
            <div class="category-icon">{{ category.icon }}</div>
            <h3>{{ category.name }}</h3>
            <p>{{ category.description }}</p>
            <el-button type="primary" size="small" @click="navigateToCategory(category.id)">查看详情</el-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 热点推荐 -->
    <div class="hot-topics-section">
      <div class="container">
        <h2 class="section-title">热点推荐</h2>
        <div class="hot-topics-scroll">
          <div v-for="topic in hotTopics" :key="topic.id" class="hot-topic-item">
            <el-button type="text" @click="navigateTo(topic.link)">{{ topic.name }}</el-button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 精选非遗项目 -->
    <div class="featured-projects-section">
      <div class="container">
        <h2 class="section-title">精选非遗项目</h2>
        <div class="projects-grid">
          <el-card v-for="project in featuredProjects" :key="project.id" class="project-card">
            <template #cover>
              <img :src="project.imageUrl" :alt="project.name" />
            </template>
            <h3>{{ project.name }}</h3>
            <p>{{ project.description }}</p>
            <div class="project-footer">
              <el-tag>{{ project.category }}</el-tag>
              <el-button type="primary" size="small" @click="navigateToProject(project.id)">查看详情</el-button>
            </div>
          </el-card>
        </div>
      </div>
    </div>
    
    <!-- 非遗政策 -->
    <div class="policies-section">
      <div class="container">
        <h2 class="section-title">非遗政策</h2>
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
    </div>
    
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
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import axios from '../utils/axios';
import { ElMessage } from 'element-plus';
import Carousel from './Carousel.vue';

// Declare echarts globally
declare global {
  interface Window {
    echarts: any;
  }
}

// Heritage data by province
const heritageData = [
  { name: '北京', value: 123, type: { '民间文学': 5, '传统音乐': 8, '传统舞蹈': 6, '传统戏剧': 10, '曲艺': 7, '传统体育、游艺与杂技': 5, '传统美术': 12, '传统技艺': 15, '传统医药': 8, '民俗': 10 } },
  { name: '上海', value: 105, type: { '民间文学': 4, '传统音乐': 6, '传统舞蹈': 5, '传统戏剧': 8, '曲艺': 6, '传统体育、游艺与杂技': 4, '传统美术': 10, '传统技艺': 12, '传统医药': 6, '民俗': 8 } },
  { name: '浙江', value: 156, type: { '民间文学': 6, '传统音乐': 9, '传统舞蹈': 7, '传统戏剧': 12, '曲艺': 8, '传统体育、游艺与杂技': 6, '传统美术': 15, '传统技艺': 18, '传统医药': 9, '民俗': 12 } },
  { name: '江苏', value: 142, type: { '民间文学': 5, '传统音乐': 8, '传统舞蹈': 6, '传统戏剧': 11, '曲艺': 7, '传统体育、游艺与杂技': 5, '传统美术': 14, '传统技艺': 17, '传统医药': 8, '民俗': 11 } },
  { name: '广东', value: 138, type: { '民间文学': 6, '传统音乐': 7, '传统舞蹈': 8, '传统戏剧': 10, '曲艺': 6, '传统体育、游艺与杂技': 7, '传统美术': 12, '传统技艺': 16, '传统医药': 10, '民俗': 12 } },
  { name: '四川', value: 128, type: { '民间文学': 5, '传统音乐': 8, '传统舞蹈': 7, '传统戏剧': 9, '曲艺': 6, '传统体育、游艺与杂技': 5, '传统美术': 13, '传统技艺': 15, '传统医药': 9, '民俗': 11 } },
  { name: '山东', value: 135, type: { '民间文学': 6, '传统音乐': 7, '传统舞蹈': 6, '传统戏剧': 10, '曲艺': 8, '传统体育、游艺与杂技': 6, '传统美术': 14, '传统技艺': 16, '传统医药': 7, '民俗': 11 } },
  { name: '河南', value: 145, type: { '民间文学': 7, '传统音乐': 8, '传统舞蹈': 7, '传统戏剧': 11, '曲艺': 8, '传统体育、游艺与杂技': 6, '传统美术': 15, '传统技艺': 17, '传统医药': 8, '民俗': 12 } },
  { name: '河北', value: 120, type: { '民间文学': 5, '传统音乐': 7, '传统舞蹈': 6, '传统戏剧': 9, '曲艺': 7, '传统体育、游艺与杂技': 5, '传统美术': 12, '传统技艺': 14, '传统医药': 7, '民俗': 10 } },
  { name: '湖南', value: 130, type: { '民间文学': 6, '传统音乐': 8, '传统舞蹈': 7, '传统戏剧': 10, '曲艺': 6, '传统体育、游艺与杂技': 5, '传统美术': 13, '传统技艺': 15, '传统医药': 8, '民俗': 12 } },
  { name: '湖北', value: 118, type: { '民间文学': 5, '传统音乐': 7, '传统舞蹈': 6, '传统戏剧': 9, '曲艺': 6, '传统体育、游艺与杂技': 5, '传统美术': 12, '传统技艺': 14, '传统医药': 7, '民俗': 11 } },
  { name: '福建', value: 125, type: { '民间文学': 5, '传统音乐': 8, '传统舞蹈': 7, '传统戏剧': 10, '曲艺': 6, '传统体育、游艺与杂技': 5, '传统美术': 13, '传统技艺': 15, '传统医药': 8, '民俗': 11 } },
  { name: '安徽', value: 115, type: { '民间文学': 4, '传统音乐': 7, '传统舞蹈': 6, '传统戏剧': 9, '曲艺': 6, '传统体育、游艺与杂技': 4, '传统美术': 12, '传统技艺': 14, '传统医药': 7, '民俗': 10 } },
  { name: '江西', value: 112, type: { '民间文学': 4, '传统音乐': 6, '传统舞蹈': 6, '传统戏剧': 8, '曲艺': 5, '传统体育、游艺与杂技': 4, '传统美术': 11, '传统技艺': 13, '传统医药': 7, '民俗': 10 } },
  { name: '陕西', value: 122, type: { '民间文学': 5, '传统音乐': 7, '传统舞蹈': 6, '传统戏剧': 9, '曲艺': 7, '传统体育、游艺与杂技': 5, '传统美术': 12, '传统技艺': 14, '传统医药': 8, '民俗': 11 } },
  { name: '山西', value: 108, type: { '民间文学': 4, '传统音乐': 6, '传统舞蹈': 5, '传统戏剧': 8, '曲艺': 6, '传统体育、游艺与杂技': 4, '传统美术': 11, '传统技艺': 13, '传统医药': 7, '民俗': 10 } },
  { name: '辽宁', value: 105, type: { '民间文学': 4, '传统音乐': 6, '传统舞蹈': 5, '传统戏剧': 8, '曲艺': 6, '传统体育、游艺与杂技': 4, '传统美术': 10, '传统技艺': 13, '传统医药': 6, '民俗': 9 } },
  { name: '吉林', value: 95, type: { '民间文学': 3, '传统音乐': 5, '传统舞蹈': 4, '传统戏剧': 7, '曲艺': 5, '传统体育、游艺与杂技': 3, '传统美术': 9, '传统技艺': 12, '传统医药': 5, '民俗': 8 } },
  { name: '黑龙江', value: 92, type: { '民间文学': 3, '传统音乐': 5, '传统舞蹈': 4, '传统戏剧': 6, '曲艺': 5, '传统体育、游艺与杂技': 3, '传统美术': 8, '传统技艺': 11, '传统医药': 5, '民俗': 8 } },
  { name: '内蒙古', value: 98, type: { '民间文学': 4, '传统音乐': 6, '传统舞蹈': 5, '传统戏剧': 7, '曲艺': 5, '传统体育、游艺与杂技': 4, '传统美术': 9, '传统技艺': 12, '传统医药': 6, '民俗': 9 } },
  { name: '新疆', value: 102, type: { '民间文学': 4, '传统音乐': 7, '传统舞蹈': 6, '传统戏剧': 7, '曲艺': 5, '传统体育、游艺与杂技': 4, '传统美术': 10, '传统技艺': 13, '传统医药': 6, '民俗': 10 } },
  { name: '西藏', value: 85, type: { '民间文学': 3, '传统音乐': 5, '传统舞蹈': 4, '传统戏剧': 5, '曲艺': 4, '传统体育、游艺与杂技': 3, '传统美术': 8, '传统技艺': 10, '传统医药': 5, '民俗': 8 } },
  { name: '云南', value: 135, type: { '民间文学': 6, '传统音乐': 8, '传统舞蹈': 9, '传统戏剧': 8, '曲艺': 6, '传统体育、游艺与杂技': 5, '传统美术': 14, '传统技艺': 16, '传统医药': 9, '民俗': 12 } },
  { name: '贵州', value: 128, type: { '民间文学': 5, '传统音乐': 8, '传统舞蹈': 8, '传统戏剧': 7, '曲艺': 5, '传统体育、游艺与杂技': 5, '传统美术': 13, '传统技艺': 15, '传统医药': 8, '民俗': 11 } },
  { name: '广西', value: 120, type: { '民间文学': 5, '传统音乐': 7, '传统舞蹈': 8, '传统戏剧': 7, '曲艺': 5, '传统体育、游艺与杂技': 4, '传统美术': 12, '传统技艺': 14, '传统医药': 8, '民俗': 11 } },
  { name: '海南', value: 88, type: { '民间文学': 3, '传统音乐': 5, '传统舞蹈': 4, '传统戏剧': 6, '曲艺': 4, '传统体育、游艺与杂技': 3, '传统美术': 9, '传统技艺': 11, '传统医药': 5, '民俗': 8 } },
  { name: '重庆', value: 105, type: { '民间文学': 4, '传统音乐': 6, '传统舞蹈': 6, '传统戏剧': 8, '曲艺': 5, '传统体育、游艺与杂技': 4, '传统美术': 11, '传统技艺': 13, '传统医药': 7, '民俗': 9 } },
  { name: '天津', value: 95, type: { '民间文学': 3, '传统音乐': 5, '传统舞蹈': 4, '传统戏剧': 7, '曲艺': 6, '传统体育、游艺与杂技': 3, '传统美术': 10, '传统技艺': 12, '传统医药': 6, '民俗': 9 } },
  { name: '宁夏', value: 82, type: { '民间文学': 3, '传统音乐': 4, '传统舞蹈': 3, '传统戏剧': 5, '曲艺': 4, '传统体育、游艺与杂技': 3, '传统美术': 8, '传统技艺': 10, '传统医药': 4, '民俗': 8 } },
  { name: '青海', value: 78, type: { '民间文学': 2, '传统音乐': 4, '传统舞蹈': 3, '传统戏剧': 4, '曲艺': 3, '传统体育、游艺与杂技': 2, '传统美术': 7, '传统技艺': 9, '传统医药': 4, '民俗': 7 } },
  { name: '甘肃', value: 95, type: { '民间文学': 4, '传统音乐': 5, '传统舞蹈': 4, '传统戏剧': 6, '曲艺': 5, '传统体育、游艺与杂技': 3, '传统美术': 10, '传统技艺': 12, '传统医药': 5, '民俗': 9 } },
  { name: '香港', value: 75, type: { '民间文学': 2, '传统音乐': 4, '传统舞蹈': 3, '传统戏剧': 5, '曲艺': 3, '传统体育、游艺与杂技': 2, '传统美术': 8, '传统技艺': 10, '传统医药': 4, '民俗': 7 } },
  { name: '澳门', value: 65, type: { '民间文学': 2, '传统音乐': 3, '传统舞蹈': 2, '传统戏剧': 4, '曲艺': 2, '传统体育、游艺与杂技': 2, '传统美术': 7, '传统技艺': 9, '传统医药': 3, '民俗': 6 } },
  { name: '台湾', value: 85, type: { '民间文学': 3, '传统音乐': 5, '传统舞蹈': 4, '传统戏剧': 6, '曲艺': 4, '传统体育、游艺与杂技': 3, '传统美术': 9, '传统技艺': 11, '传统医药': 5, '民俗': 8 } }
];

// Map instance
let myChart: any = null;

// Load ECharts and China map
const loadECharts = () => {
  return new Promise<void>((resolve, reject) => {
    // Check if ECharts is already loaded
    if (window.echarts) {
      resolve();
      return;
    }

    // Load ECharts
    const echartsScript = document.createElement('script');
    echartsScript.src = 'https://cdn.jsdelivr.net/npm/echarts/dist/echarts.min.js';
    echartsScript.onload = () => {
      // Load China map
      const chinaMapScript = document.createElement('script');
      chinaMapScript.src = 'https://cdn.jsdelivr.net/npm/echarts/map/js/china.js';
      chinaMapScript.onload = () => {
        resolve();
      };
      chinaMapScript.onerror = reject;
      document.head.appendChild(chinaMapScript);
    };
    echartsScript.onerror = reject;
    document.head.appendChild(echartsScript);
  });
};

// Initialize map
const initMap = async () => {
  try {
    await loadECharts();
    
    const chartDom = document.getElementById('heritageMap');
    if (!chartDom || !window.echarts) return;
    
    myChart = window.echarts.init(chartDom);
    
    const option = {
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => `${params.name}<br/>非遗总数: ${params.value}<br/>点击查看分类`
      },
      visualMap: {
        min: 60,
        max: 160,
        text: ['高', '低'],
        realtime: false,
        calculable: true,
        inRange: {
          color: ['#e0f2f1', '#26a69a']
        }
      },
      series: [{
        type: 'map',
        map: 'china',
        data: heritageData,
        emphasis: {
          label: { show: true },
          itemStyle: {
            areaColor: '#ffcc80'
          }
        },
        select: {
          itemStyle: { areaColor: '#d63031' }
        }
      }]
    };
    
    myChart.setOption(option);
    
    // Click event to update category panel
    myChart.on('click', (params: any) => {
      showCategoryPanel(params.name, params.data.type);
    });
    
    // Handle window resize
    window.addEventListener('resize', handleResize);
  } catch (error) {
    console.error('Failed to initialize map:', error);
  }
};

// Handle window resize
const handleResize = () => {
  if (myChart) {
    myChart.resize();
  }
};

// Show category panel with selected province data
const showCategoryPanel = (provinceName: string, categoryData: any) => {
  const panel = document.getElementById('categoryPanel');
  if (!panel) return;
  
  // Update province name
  const provinceTitle = panel.querySelector('h3');
  if (provinceTitle) {
    provinceTitle.textContent = `【${provinceName}】`;
  }
  
  // Update stats grid
  const statsGrid = panel.querySelector('.stats-grid');
  if (statsGrid) {
    const statItems = statsGrid.querySelectorAll('.stat-item');
    const categories = [
      '民间文学', '传统音乐', '传统舞蹈', '传统戏剧',
      '曲艺', '传统体育、游艺与杂技', '传统美术', '传统技艺',
      '传统医药', '民俗'
    ];
    
    statItems.forEach((item, index) => {
      if (index < categories.length) {
        const category = categories[index];
        const value = categoryData[category] || 0;
        const valueElement = item.querySelector('.stat-value');
        const labelElement = item.querySelector('.stat-label');
        
        if (valueElement) {
          valueElement.textContent = value.toString();
        }
        if (labelElement) {
          labelElement.textContent = category;
        }
      }
    });
  }
};

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.info(`[HomePage] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[HomePage] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[HomePage] ${message}`, error);
  }
};

log.info('组件初始化');

// 路由
const router = useRouter();

// 数据类型定义
interface Category {
  id: number;
  name: string;
  icon: string;
  description: string;
}

interface HotTopic {
  id: number;
  name: string;
  link: string;
}

interface HeritageProject {
  id: number;
  name: string;
  imageUrl: string;
  description: string;
  category: string;
}

// 非遗政策接口
interface Policy {
  id: number;
  title: string;
  date: string;
  summary: string;
  category: string;
  link: string;
}

// 响应式数据
const activeIndex = ref('/home');

// 监听路由变化，更新activeIndex
router.afterEach((to) => {
  activeIndex.value = to.path;
});
const isLoggedIn = ref(false);
const isAdmin = ref(false);
const username = ref('');
const userAvatar = ref('');
const categories = ref<Category[]>([
  {
    id: 1,
    name: '民间文学',
    icon: '📚',
    description: '包括神话、传说、故事、歌谣等口头传统'
  },
  {
    id: 2,
    name: '传统音乐',
    icon: '🎵',
    description: '包括民间歌曲、器乐曲、舞蹈音乐等'
  },
  {
    id: 3,
    name: '传统舞蹈',
    icon: '💃',
    description: '包括民间舞蹈、祭祀舞蹈、宫廷舞蹈等'
  },
  {
    id: 4,
    name: '传统戏剧',
    icon: '🎭',
    description: '包括京剧、昆曲、地方戏曲等'
  },
  {
    id: 5,
    name: '曲艺',
    icon: '🎤',
    description: '包括相声、评书、鼓曲等说唱艺术'
  },
  {
    id: 6,
    name: '传统体育、游艺与杂技',
    icon: '🤸',
    description: '包括武术、杂技、游戏等'
  },
  {
    id: 7,
    name: '传统美术',
    icon: '🎨',
    description: '包括绘画、雕塑、工艺等'
  },
  {
    id: 8,
    name: '传统技艺',
    icon: '🛠️',
    description: '包括传统手工技艺、医药技艺等'
  },
  {
    id: 9,
    name: '传统医药',
    icon: '🌿',
    description: '包括中医诊疗、中药炮制等'
  },
  {
    id: 10,
    name: '民俗',
    icon: '🎉',
    description: '包括节日、仪式、习俗等'
  }
]);
const hotTopics = ref<HotTopic[]>([
  {
    id: 1,
    name: '中国入选联合国教科文组织非物质文化遗产名录项目',
    link: '/news/unesco'
  },
  {
    id: 2,
    name: '2025年文化和自然遗产日活动',
    link: '/news/2025-heritage-day'
  },
  {
    id: 3,
    name: '国家级非物质文化遗产代表性传承人认定与管理办法',
    link: '/policy/inheritor-management'
  },
  {
    id: 4,
    name: '非物质文化遗产保护专项经费管理办法',
    link: '/policy/funding-management'
  },
  {
    id: 5,
    name: '非物质文化遗产数字化保护工程',
    link: '/resource/digital-protection'
  }
]);
const featuredProjects = ref<HeritageProject[]>([
  {
    id: 1,
    name: '京剧',
    imageUrl: 'https://picsum.photos/300/200?random=10',
    description: '中国国粹，融合唱、念、做、打等表演艺术',
    category: '传统戏剧'
  },
  {
    id: 2,
    name: '中医针灸',
    imageUrl: 'https://picsum.photos/300/200?random=11',
    description: '中国传统医学的重要组成部分，通过针刺和艾灸治疗疾病',
    category: '传统医药'
  },
  {
    id: 3,
    name: '中国书法',
    imageUrl: 'https://picsum.photos/300/200?random=12',
    description: '中国独特的文字艺术表现形式，包括楷书、行书、草书等',
    category: '传统美术'
  },
  {
    id: 4,
    name: '中国剪纸',
    imageUrl: 'https://picsum.photos/300/200?random=13',
    description: '中国传统民间艺术，通过剪刀或刻刀在纸上剪刻出各种图案',
    category: '传统美术'
  },
  {
    id: 5,
    name: '端午节',
    imageUrl: 'https://picsum.photos/300/200?random=14',
    description: '中国传统节日，纪念屈原，有吃粽子、赛龙舟等习俗',
    category: '民俗'
  },
  {
    id: 6,
    name: '昆曲',
    imageUrl: 'https://picsum.photos/300/200?random=15',
    description: '中国最古老的戏曲剧种之一，被誉为"百戏之祖"',
    category: '传统戏剧'
  }
]);

// 非遗政策数据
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

const fetchCategories = async () => {
  try {
    // 模拟API请求
    // const response = await axios.get('/api/categories');
    // categories.value = response.data;
    log.info('获取分类数据成功', { count: categories.value.length });
  } catch (error) {
    log.error('获取分类数据失败', error);
  }
};

const fetchHotTopics = async () => {
  try {
    // 模拟API请求
    // const response = await axios.get('/api/hot-topics');
    // hotTopics.value = response.data;
    log.info('获取热点推荐数据成功', { count: hotTopics.value.length });
  } catch (error) {
    log.error('获取热点推荐数据失败', error);
  }
};

const fetchFeaturedProjects = async () => {
  try {
    // 模拟API请求
    // const response = await axios.get('/api/featured-projects');
    // featuredProjects.value = response.data;
    log.info('获取精选项目数据成功', { count: featuredProjects.value.length });
  } catch (error) {
    log.error('获取精选项目数据失败', error);
  }
};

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

const navigateToCategory = (categoryId: number) => {
  log.info('导航到分类', { categoryId });
  router.push(`/category/${categoryId}`);
};

const navigateToProject = (projectId: number) => {
  log.info('导航到项目', { projectId });
  router.push(`/project/${projectId}`);
};

// 滚动动画逻辑
const observeElements = () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1
  });

  // 观察所有需要动画的元素
  document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right').forEach(el => {
    observer.observe(el);
  });

  return observer;
};

let observer: IntersectionObserver | null = null;

// 组件挂载时获取数据
onMounted(() => {
  checkLoginStatus();
  fetchCategories();
  fetchHotTopics();
  fetchFeaturedProjects();
  fetchHeritagePolicies();
  
  // 初始化滚动动画
  observer = observeElements();
  
  // 初始化地图
  initMap();
});

// 组件卸载时清理
onUnmounted(() => {
  if (observer) {
    observer.disconnect();
  }
  
  // 清理地图实例
  if (myChart) {
    myChart.dispose();
  }
  
  // 移除 resize 事件监听器
  window.removeEventListener('resize', handleResize);
});
</script>

<style scoped>
.home-page {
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

/* 非遗地图样式 */
.heritage-map-section {
  height: 100vh;
  display: flex;
  align-items: center;
  background: #f0f0f0;
  color: #333;
}

.heritage-map-container {
  display: flex;
  gap: 40px;
  align-items: center;
  flex-wrap: wrap;
}

.map-image {
  flex: 1;
  min-width: 300px;
  max-width: 600px;
}

.map-image img {
  width: 100%;
  height: auto;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.map-stats {
  flex: 1;
  min-width: 300px;
  background: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.map-stats h3 {
  font-size: 24px;
  margin-bottom: 20px;
  text-align: center;
  color: #333;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  padding: 15px;
  background: #f9f9f9;
  border-radius: 4px;
  transition: transform 0.3s;
}

.stat-item:hover {
  transform: translateY(-5px);
  background: #f0f0f0;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 12px;
  color: #666;
}

.map-note {
  font-size: 12px;
  color: #999;
  text-align: center;
  margin-top: 20px;
}

/* 分类样式 */
.categories-section {
  padding: 40px 0;
  background: #f5f7fa;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.section-title {
  text-align: center;
  font-size: 28px;
  margin-bottom: 40px;
  color: #333;
}

.heritage-map-section .section-title {
  color: #333;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 30px;
}

.category-card {
  background: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
  transition: transform 0.3s, box-shadow 0.3s;
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.15);
}

.category-icon {
  font-size: 48px;
  margin-bottom: 20px;
  color: #409eff;
}

.category-card h3 {
  font-size: 20px;
  margin-bottom: 10px;
  color: #333;
}

.category-card p {
  font-size: 14px;
  color: #666;
  margin-bottom: 20px;
  line-height: 1.5;
}

/* 热点推荐样式 */
.hot-topics-section {
  padding: 30px 0;
  background: #e6f7ff;
}

.hot-topics-scroll {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  padding: 10px 0;
}

.hot-topics-scroll::-webkit-scrollbar {
  height: 8px;
}

.hot-topics-scroll::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

.hot-topics-scroll::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 4px;
}

.hot-topics-scroll::-webkit-scrollbar-thumb:hover {
  background: #555;
}

.hot-topic-item {
  white-space: nowrap;
}

/* 精选项目样式 */
.featured-projects-section {
  padding: 40px 0;
  background: white;
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
}

.project-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.project-card .el-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.project-card h3 {
  font-size: 18px;
  margin-bottom: 10px;
  color: #333;
}

.project-card p {
  font-size: 14px;
  color: #666;
  margin-bottom: 20px;
  line-height: 1.5;
  flex: 1;
}

.project-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

/* 非遗政策样式 */
.policies-section {
  padding: 40px 0;
  background: #f5f7fa;
}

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
  
  .carousel-content h2 {
    font-size: 24px;
  }
  
  .carousel-content p {
    font-size: 14px;
  }
  
  /* 调整移动端轮播图高度 */
  .carousel {
    height: 70vh;
  }
  
  .carousel-item {
    height: 70vh;
  }
  
  /* 调整移动端地图高度 */
  .heritage-map-section {
    height: auto;
    min-height: 100vh;
    padding: 40px 0;
  }
  
  .categories-grid {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
  }
  
  .heritage-map-container {
    flex-direction: column;
    align-items: center;
  }
  
  .map-image,
  .map-stats {
    max-width: 100%;
  }
  
  .stats-grid {
    grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
    gap: 10px;
  }
  
  .projects-grid {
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

/* 平板设备响应式调整 */
@media (min-width: 769px) and (max-width: 1024px) {
  .carousel {
    height: 80vh;
  }
  
  .carousel-item {
    height: 80vh;
  }
  
  .heritage-map-section {
    height: 80vh;
  }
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
</style>