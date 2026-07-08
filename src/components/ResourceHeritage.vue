<template>
  <div class="resource-heritage">
    <!-- 导航栏 -->
    <NavigationBar />
    
    <div class="container">
      <!-- 面包屑导航 -->
      <div class="breadcrumb">
        <el-breadcrumb separator=">">
          <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item>非遗项目</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
    </div>
    
    <div class="container">
      <!-- 页面标题 -->
      <DecorativeTitle title="非遗项目" />
      
      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="项目名称">
            <el-input v-model="searchForm.name" placeholder="请输入项目名称" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch" :loading="loading">搜索</el-button>
            <el-button @click="resetSearch" :loading="loading">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 数据表格 -->
      <el-card shadow="hover" class="heritage-card">
        <el-table :data="heritageList" style="width: 100%" border>
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="name" label="项目名称" />
          <el-table-column prop="category" label="项目类别" />
          <el-table-column prop="level" label="项目级别" />
          <el-table-column prop="region" label="申报地区" />
          <el-table-column prop="desc" label="项目描述" show-overflow-tooltip />
          <el-table-column prop="declareTime" label="申报时间" />
          <el-table-column prop="state" label="项目状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.state === 1 ? 'success' : 'info'">
                {{ scope.row.state === 1 ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" />
        </el-table>
        
        <!-- 分页 -->
        <div class="pagination" v-if="heritageList.length > 0">
          <el-pagination
            layout="prev, pager, next"
            :total="total"
            :page-size="pageSize"
            :current-page="currentPage"
            @current-change="handleCurrentChange"
          />
        </div>
        
        <!-- 空状态 -->
        <el-empty v-if="heritageList.length === 0 && !loading" description="暂无非遗项目数据" />
        
        <!-- 加载状态 -->
        <el-skeleton :rows="4" animated v-if="loading" />
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import axios from '../utils/axios';
import NavigationBar from './NavigationBar.vue';
import DecorativeTitle from './DecorativeTitle.vue';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.info(`[ResourceHeritage] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[ResourceHeritage] ${message}`, error);
  }
};

log.info('组件初始化');

// 定义非遗项目数据类型
interface IntangibleHeritage {
  id: number;
  name: string;
  category: string;
  level: string;
  region: string;
  desc: string;
  declareTime: string;
  state: number;
  createTime: string;
}

// 响应式数据
const heritageList = ref<IntangibleHeritage[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const loading = ref(false);

// 搜索表单
const searchForm = reactive({
  name: ''
});

// 获取非遗项目列表
const getHeritageList = async () => {
  log.info('开始获取非遗项目列表');
  loading.value = true;
  try { 
    let url = '/heritage';
    if (searchForm.name) {
      url += `/search?name=${encodeURIComponent(searchForm.name)}`;
    }
    const response = await axios.get(url);
    heritageList.value = response.data;
    total.value = response.data.length;
    log.info('成功获取非遗项目列表', { count: heritageList.value.length });
  } catch (error) {
    log.error('获取非遗项目列表失败', error);
    ElMessage.error('加载非遗项目数据失败，请稍后重试');
  } finally {
    loading.value = false;
  }
};

// 搜索
const handleSearch = () => {
  log.info('开始搜索非遗项目', { name: searchForm.name });
  currentPage.value = 1;
  getHeritageList();
};

// 重置搜索
const resetSearch = () => {
  log.info('重置搜索条件');
  searchForm.name = '';
  currentPage.value = 1;
  getHeritageList();
};

// 分页
const handleCurrentChange = (val: number) => {
  log.info('变更当前页码', { currentPage: val });
  currentPage.value = val;
  // 由于后端没有提供分页接口，这里暂时不做分页逻辑
};

// 组件挂载时获取数据
onMounted(() => {
  log.info('组件挂载，开始获取非遗项目列表');
  getHeritageList();
});
</script>

<style scoped>
.resource-heritage {
  padding: 20px 0;
  min-height: 100vh;
  background-color: #f5f5f5;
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

/* 搜索区域 */
.search-section {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  width: 100%;
}

.search-form {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  align-items: center;
  width: 100%;
}

/* 卡片样式 */
.heritage-card {
  margin-bottom: 20px;
}

/* 分页 */
.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .search-form {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>