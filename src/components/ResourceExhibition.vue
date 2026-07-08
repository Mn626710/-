<template>
  <div class="resource-exhibition">
    <!-- 导航栏 -->
    <NavigationBar />
    
    <div class="container">
      <!-- 面包屑导航 -->
      <div class="breadcrumb">
        <el-breadcrumb separator=">">
          <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item>资源</el-breadcrumb-item>
          <el-breadcrumb-item>非遗展览</el-breadcrumb-item>
        </el-breadcrumb>
      </div>
    </div>
    
    <div class="container">
      <!-- 页面标题 -->
      <DecorativeTitle title="非遗展览" />
      
      <!-- 搜索区域 -->
      <div class="search-section">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="展览标题">
            <el-input v-model="searchForm.title" placeholder="请输入展览标题" />
          </el-form-item>
          <el-form-item label="展览地点">
            <el-input v-model="searchForm.location" placeholder="请输入展览地点" />
          </el-form-item>
          <el-form-item label="展览状态">
            <el-select v-model="searchForm.status" placeholder="请选择展览状态">
              <el-option label="全部" value="" />
              <el-option label="已发布" value="published" />
              <el-option label="已结束" value="ended" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchExhibitions" :loading="loading">搜索</el-button>
            <el-button @click="resetSearch" :loading="loading">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <!-- 展览列表 -->
      <div class="exhibition-list">
        <el-card v-for="exhibition in exhibitions" :key="exhibition.id" class="exhibition-card">
          <div class="exhibition-card-content">
            <div class="exhibition-image">
              <el-image
                :src="exhibition.image ? `data:image/jpeg;base64,${exhibition.image}` : ''"
                :preview-src-list="exhibition.image ? [`data:image/jpeg;base64,${exhibition.image}`] : []"
                fit="cover"
                class="exhibition-poster"
                :fallback="'/src/assets/default-image.png'"
                @error="(e) => handleImageError(e, exhibition)"
              />
              <div class="status-badge" :class="getBadgeClass(exhibition.status)">
                {{ getStatusText(exhibition.status) }}
              </div>
            </div>
            <div class="exhibition-info">
              <h3 class="exhibition-title">{{ exhibition.title }}</h3>
              <div class="exhibition-meta">
                <el-tag type="info" class="location-tag">{{ exhibition.location }}</el-tag>
                <span class="date-range">{{ formatDate(exhibition.startDate) }} 至 {{ formatDate(exhibition.endDate) }}</span>
              </div>
              <div class="exhibition-description">
                {{ exhibition.description || '暂无描述' }}
              </div>
              <div class="exhibition-stats">
                <span class="viewers">
                  <el-icon><View /></el-icon>
                  {{ exhibition.viewers || 0 }}人参观
                </span>
                <span class="participants">
                  <el-icon><User /></el-icon>
                  {{ exhibition.registeredCount || 0 }}/{{ exhibition.maxParticipants || 0 }}人报名
                </span>
              </div>
              <div class="exhibition-actions">
                <el-button type="primary" size="small" @click="viewExhibitionDetail(exhibition)">
                  查看详情
                </el-button>
                <el-button 
                  size="small" 
                  :disabled="!canRegister(exhibition)" 
                  @click="registerExhibition(exhibition)"
                  :type="canRegister(exhibition) ? 'success' : 'info'"
                >
                  {{ getRegisterButtonText(exhibition) }}
                </el-button>
              </div>
            </div>
          </div>
        </el-card>
      </div>
      
      <!-- 空状态 -->
      <el-empty v-if="exhibitions.length === 0 && !loading" description="暂无展览数据" />
      
      <!-- 加载状态 -->
      <el-skeleton :rows="4" animated v-if="loading" />
      
      <!-- 分页 -->
      <div class="pagination">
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
    </div>
    
    <!-- 展览详情对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="selectedExhibition?.title || '展览详情'"
      width="800px"
    >
      <div v-if="selectedExhibition" class="exhibition-detail">
        <div class="detail-image">
          <el-image
            :src="selectedExhibition.image ? `data:image/jpeg;base64,${selectedExhibition.image}` : ''"
            :preview-src-list="selectedExhibition.image ? [`data:image/jpeg;base64,${selectedExhibition.image}`] : []"
            fit="cover"
            class="detail-poster"
            :fallback="'/src/assets/default-image.png'"
            @error="(e) => handleImageError(e, selectedExhibition)"
          />
        </div>
        <div class="detail-info">
          <h3>{{ selectedExhibition.title }}</h3>
          <div class="detail-status">
            <el-tag :type="getStatusTagType(selectedExhibition.status)">
              {{ getStatusText(selectedExhibition.status) }}
            </el-tag>
          </div>
          <div class="detail-meta">
            <div class="meta-item">
              <span class="meta-label">展览地点：</span>
              <span class="meta-value">{{ selectedExhibition.location }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">展览时间：</span>
              <span class="meta-value">{{ formatDate(selectedExhibition.startDate) }} 至 {{ formatDate(selectedExhibition.endDate) }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">报名时间：</span>
              <span class="meta-value">{{ formatDate(selectedExhibition.registrationStartDate) }} 至 {{ formatDate(selectedExhibition.registrationEndDate) }}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">参观人数：</span>
              <span class="meta-value">{{ selectedExhibition.viewers || 0 }}人</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">报名情况：</span>
              <span class="meta-value">{{ selectedExhibition.registeredCount || 0 }}/{{ selectedExhibition.maxParticipants || 0 }}人</span>
            </div>
          </div>
          <div class="detail-description">
            <h4>展览简介：</h4>
            <p>{{ selectedExhibition.description || '暂无描述' }}</p>
          </div>
        </div>
      </div>
    </el-dialog>
    
    <!-- 报名确认对话框 -->
    <el-dialog
      v-model="registerDialogVisible"
      title="报名确认"
      width="500px"
    >
      <el-form
        v-if="selectedExhibition"
        :model="registerForm"
        :rules="registerRules"
        ref="registerFormRef"
        label-width="80px"
        class="register-form"
      >
        <div class="exhibition-info">
          <h3>{{ selectedExhibition.title }}</h3>
          <p class="location">展览地点：{{ selectedExhibition.location }}</p>
          <p class="date">展览时间：{{ formatDate(selectedExhibition.startDate) }} 至 {{ formatDate(selectedExhibition.endDate) }}</p>
          <p class="participants">当前报名人数：{{ selectedExhibition.registeredCount || 0 }}/{{ selectedExhibition.maxParticipants || 0 }}人</p>
        </div>
        
        <el-divider>报名信息</el-divider>
        
        <el-form-item label="姓名" prop="userName">
          <el-input v-model="registerForm.userName" placeholder="请输入您的姓名" />
        </el-form-item>
        
        <el-form-item label="手机号" prop="userPhone">
          <el-input v-model="registerForm.userPhone" placeholder="请输入您的手机号" />
        </el-form-item>
        
        <el-form-item label="备注">
          <el-input
            v-model="registerForm.remark"
            type="textarea"
            placeholder="请输入备注信息（可选）"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="registerDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmRegistration">确定报名</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from '../utils/axios';
import { ElMessage, ElMessageBox } from 'element-plus';
import { View, User } from '@element-plus/icons-vue';
import NavigationBar from './NavigationBar.vue';
import DecorativeTitle from './DecorativeTitle.vue';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.info(`[ResourceExhibition] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[ResourceExhibition] ${message}`, error);
  }
};

log.info('组件初始化');

// 路由实例
const router = useRouter();

// 定义展览数据类型
interface HeritageExhibition {
  id: number;
  title: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  registrationStartDate: string;
  registrationEndDate: string;
  viewers: number;
  status: string;
  maxParticipants: number;
  registeredCount: number;
  image?: string; // Base64编码的图片
}

// 响应式数据
const exhibitions = ref<HeritageExhibition[]>([]);
const loading = ref(false);
const searchForm = ref({ 
  title: '',
  location: '',
  status: '' 
});
const dialogVisible = ref(false);
const registerDialogVisible = ref(false);
const selectedExhibition = ref<HeritageExhibition | null>(null);

// 登录状态
const isLoggedIn = ref(false);

// 检查登录状态
const checkLoginStatus = () => {
  isLoggedIn.value = !!localStorage.getItem('token');
};

// 注册表单数据
const registerForm = reactive({
  userName: '',
  userPhone: '',
  remark: ''
});

// 注册表单引用
const registerFormRef = ref<InstanceType<typeof ElForm> | null>(null);

// 注册表单验证规则
const registerRules = reactive({
  userName: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '姓名长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  userPhone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
});

// 分页
const pagination = ref({
  currentPage: 1,
  pageSize: 10,
  total: 0
});

// 获取展览列表
const fetchExhibitions = async () => {
  log.info('开始获取展览列表');
  loading.value = true;
  try {
    const response = await axios.get('/exhibition');
    exhibitions.value = response.data.filter((exhibition: HeritageExhibition) => exhibition.status !== 'draft' && exhibition.status !== 'pending');
    pagination.value.total = exhibitions.value.length;
    log.info('成功获取展览列表', { count: exhibitions.value.length });
  } catch (error) {
    log.error('获取展览列表失败', error);
    ElMessage.error('加载展览数据失败，请稍后重试');
  } finally {
    loading.value = false;
  }
};

// 搜索展览
const searchExhibitions = async () => {
  log.info('开始搜索展览', { 
    title: searchForm.value.title, 
    location: searchForm.value.location, 
    status: searchForm.value.status 
  });
  loading.value = true;
  try {
    // 使用后端搜索API
    const response = await axios.get('/exhibition/search', {
      params: {
        title: searchForm.value.title,
        location: searchForm.value.location,
        status: searchForm.value.status
      }
    });
    exhibitions.value = response.data.filter((exhibition: HeritageExhibition) => exhibition.status !== 'draft' && exhibition.status !== 'pending');
    pagination.value.total = exhibitions.value.length;
    log.info('搜索成功', { count: exhibitions.value.length });
    ElMessage.success(`找到 ${exhibitions.value.length} 条记录`);
  } catch (error) {
    log.error('搜索展览失败', error);
    ElMessage.error('搜索失败');
  } finally {
    loading.value = false;
  }
};

// 重置搜索
const resetSearch = () => {
  log.info('重置搜索条件');
  searchForm.value.title = '';
  searchForm.value.location = '';
  searchForm.value.status = '';
  fetchExhibitions();
};

// 获取展览图片URL
const getExhibitionImageUrl = (id: number) => {
  return `http://localhost:8082/api/exhibition/image/${id}`;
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
const handleImageError = (e: Event, exhibition: HeritageExhibition) => {
  log.warn(`展览图片加载失败: ${exhibition.id}`, e);
};

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'draft': '草稿',
    'published': '已发布',
    'ended': '已结束'
  };
  return statusMap[status] || status;
};

// 获取状态标签类型
const getStatusTagType = (status: string) => {
  const typeMap: Record<string, any> = {
    'draft': 'warning',
    'published': 'success',
    'ended': 'info'
  };
  return typeMap[status] || 'info';
};

// 获取状态徽章样式类
const getBadgeClass = (status: string) => {
  const classMap: Record<string, string> = {
    'draft': 'status-draft',
    'published': 'status-published',
    'ended': 'status-ended'
  };
  return classMap[status] || 'status-other';
};

// 查看展览详情
const viewExhibitionDetail = (exhibition: HeritageExhibition) => {
  log.info('查看展览详情', { exhibitionId: exhibition.id, exhibitionTitle: exhibition.title });
  selectedExhibition.value = exhibition;
  dialogVisible.value = true;
};

// 判断是否可以报名
const canRegister = (exhibition: HeritageExhibition) => {
  // 检查登录状态
  if (!isLoggedIn.value) return false;
  
  if (exhibition.status !== 'published') return false;
  
  // 如果报名时间不存在，允许报名
  if (!exhibition.registrationStartDate || !exhibition.registrationEndDate) {
    return true;
  }
  
  const now = new Date();
  const registrationStartDate = new Date(exhibition.registrationStartDate);
  const registrationEndDate = new Date(exhibition.registrationEndDate);
  
  // 检查日期是否有效
  if (isNaN(registrationStartDate.getTime()) || isNaN(registrationEndDate.getTime())) {
    return true;
  }
  
  // 检查是否在报名时间范围内
  if (now < registrationStartDate || now > registrationEndDate) return false;
  
  // 检查是否已达到最大人数
  if (exhibition.registeredCount >= exhibition.maxParticipants) return false;
  
  return true;
};

// 获取报名按钮文本
const getRegisterButtonText = (exhibition: HeritageExhibition) => {
  // 未登录状态
  if (!isLoggedIn.value) return '请先登录';
  
  if (exhibition.status === 'ended') return '已结束';
  if (exhibition.status === 'draft') return '未发布';
  
  // 检查报名时间是否存在
  if (!exhibition.registrationStartDate || !exhibition.registrationEndDate) {
    return '立即报名';
  }
  
  const now = new Date();
  const registrationStartDate = new Date(exhibition.registrationStartDate);
  const registrationEndDate = new Date(exhibition.registrationEndDate);
  
  // 检查日期是否有效
  if (isNaN(registrationStartDate.getTime()) || isNaN(registrationEndDate.getTime())) {
    return '立即报名';
  }
  
  if (now < registrationStartDate) return '报名未开始';
  if (now > registrationEndDate) return '报名已结束';
  if (exhibition.registeredCount >= exhibition.maxParticipants) return '已满员';
  
  return '立即报名';
};

// 报名展览
const registerExhibition = (exhibition: HeritageExhibition) => {
  // 检查登录状态
  if (!isLoggedIn.value) {
    ElMessage.warning('请先登录');
    router.push('/login');
    return;
  }
  
  log.info('开始报名展览', { exhibitionId: exhibition.id, exhibitionTitle: exhibition.title });
  selectedExhibition.value = exhibition;
  registerDialogVisible.value = true;
};

// 确认报名
const confirmRegistration = async () => {
  if (!selectedExhibition.value || !registerFormRef.value) return;
  
  try {
    // 表单验证
    await registerFormRef.value.validate();
    log.info('确认报名展览', { exhibitionId: selectedExhibition.value.id });
    
    // 创建报名数据
    const registrationData = {
      exhibitionId: selectedExhibition.value.id,
      userName: registerForm.userName,
      userPhone: registerForm.userPhone,
      remark: registerForm.remark,
      status: 'registered' // 默认已报名状态
    };
    
    // 调用后端API
    await axios.post('/exhibition/registration', registrationData);
    
    ElMessage.success('报名成功！');
    
    // 关闭对话框
    registerDialogVisible.value = false;
    
    // 重置表单
    if (registerFormRef.value) {
      registerFormRef.value.resetFields();
    }
    
    // 刷新展览列表
    fetchExhibitions();
  } catch (error: any) {
    if (error !== 'cancel') {
      log.error('报名失败', error);
      ElMessage.error(error.message || '报名失败，请稍后重试');
    }
  }
};

// 分页处理
const handleSizeChange = (size: number) => {
  log.info('变更每页显示条数', { pageSize: size });
  pagination.value.pageSize = size;
  // 这里可以添加分页逻辑
  fetchExhibitions();
};

const handleCurrentChange = (current: number) => {
  log.info('变更当前页码', { currentPage: current });
  pagination.value.currentPage = current;
  // 这里可以添加分页逻辑
  fetchExhibitions();
};

// 组件挂载
onMounted(() => {
  log.info('组件挂载，开始获取展览列表');
  checkLoginStatus();
  fetchExhibitions();
});
</script>

<style scoped>
.resource-exhibition {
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

.header-section {
  margin-bottom: 20px;
  text-align: center;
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

/* 展览列表 */
.exhibition-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

/* 展览卡片 */
.exhibition-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.exhibition-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.exhibition-card-content {
  display: flex;
  gap: 20px;
  height: 100%;
  position: relative;
}

.exhibition-image {
  flex: 0 0 300px;
  height: 200px;
  overflow: hidden;
  position: relative;
}

.exhibition-poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.exhibition-card:hover .exhibition-poster {
  transform: scale(1.1);
}

/* 状态徽章 */
.status-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 8px;
  border-radius: 4px;
  color: white;
  font-size: 12px;
  font-weight: 500;
  z-index: 1;
}

.status-published {
  background-color: #67c23a;
}

.status-draft {
  background-color: #e6a23c;
}

.status-ended {
  background-color: #909399;
}

.status-other {
  background-color: #409eff;
}

.exhibition-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.exhibition-title {
  margin: 0 0 10px 0;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.exhibition-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.location-tag {
  margin-right: 8px;
}

.date-range {
  font-size: 14px;
  color: #606266;
}

.exhibition-description {
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  margin-bottom: 12px;
}

.exhibition-stats {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 12px;
}

.viewers, .participants {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: #606266;
}

.exhibition-actions {
  margin-top: auto;
  display: flex;
  gap: 10px;
}

/* 分页 */
.pagination {
  margin-top: 20px;
  text-align: center;
}

/* 展览详情 */
.exhibition-detail {
  display: flex;
  gap: 24px;
}

.detail-image {
  flex: 0 0 300px;
  height: 225px;
  overflow: hidden;
}

.detail-poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.detail-info {
  flex: 1;
}

.detail-status {
  margin-bottom: 16px;
}

.detail-meta {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.meta-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.meta-label {
  font-weight: 500;
  color: #606266;
  min-width: 80px;
  flex-shrink: 0;
}

.meta-value {
  color: #303133;
  flex: 1;
}

.detail-description {
  margin-top: 20px;
}

.detail-description h4 {
  margin-bottom: 10px;
  font-size: 16px;
  font-weight: 600;
}

.detail-description p {
  color: #606266;
  line-height: 1.6;
  white-space: pre-wrap;
}

/* 报名确认对话框 */
.register-form {
  margin-top: 16px;
}

.exhibition-info {
  background-color: #f5f7fa;
  padding: 16px;
  border-radius: 4px;
  margin-bottom: 16px;
}

.exhibition-info h3 {
  margin: 0 0 10px 0;
  font-size: 16px;
  font-weight: 600;
}

.exhibition-info p {
  margin: 5px 0;
  font-size: 14px;
  color: #606266;
}

.location {
  color: #409eff;
}

.date {
  color: #67c23a;
}

.participants {
  color: #e6a23c;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .exhibition-list {
    grid-template-columns: 1fr;
  }
  
  .exhibition-card-content {
    flex-direction: column;
  }
  
  .exhibition-image {
    flex: 0 0 200px;
  }
  
  .exhibition-detail {
    flex-direction: column;
  }
  
  .detail-image {
    flex: 0 0 250px;
  }
  
  .search-form {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
