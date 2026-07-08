<template>
  <div class="profile-container">
    <!-- 面包屑导航 -->
    <div class="breadcrumb">
      <el-breadcrumb separator=">">
        <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item>个人中心</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 页面标题 -->
    <div class="header-section">
      <h2>个人中心</h2>
    </div>

    <!-- 主内容区域 -->
    <el-tabs v-model="activeTab" class="profile-tabs">
      <!-- 个人信息标签页 -->
      <el-tab-pane label="个人信息" name="info">
        <el-card class="profile-card">
          <template #header>
            <div class="card-header">
              <span>个人信息</span>
              <el-button type="primary" size="small" @click="toggleEditMode">{{ editMode ? '取消' : '编辑' }}</el-button>
            </div>
          </template>

          <div class="profile-info">
            <!-- 头像区域 -->
            <div class="avatar-section">
              <el-avatar :size="120" :src="userInfo.avatar" class="avatar-large">
                {{ userInfo.username.charAt(0).toUpperCase() }}
              </el-avatar>
              <div class="avatar-upload-section">
                <el-upload
                  class="avatar-uploader"
                  :action="uploadUrl"
                  :show-file-list="false"
                  :on-success="handleAvatarSuccess"
                  :on-error="handleAvatarError"
                  :before-upload="handleAvatarBeforeUpload"
                  :headers="uploadHeaders"
                  name="file"
                >
                  <el-button type="primary" size="small">更换头像</el-button>
                </el-upload>
                <p class="upload-tip">支持 JPG、PNG 格式，大小不超过 2MB</p>
              </div>
            </div>

            <!-- 个人信息表单 -->
            <el-form 
              ref="userFormRef"
              :model="userInfo" 
              :rules="userFormRules"
              label-width="100px" 
              class="info-form"
            >
              <el-form-item label="用户名" prop="username">
                <el-input v-model="userInfo.username" :disabled="!editMode" placeholder="请输入用户名" />
              </el-form-item>

              <el-form-item label="手机号" prop="phone">
                <el-input v-model="userInfo.phone" :disabled="!editMode" placeholder="请输入手机号" />
              </el-form-item>

              <el-form-item label="邮箱" prop="email">
                <el-input v-model="userInfo.email" :disabled="!editMode" placeholder="请输入邮箱" />
              </el-form-item>

              <el-form-item label="注册时间">
                <el-input v-model="userInfo.registerTime" disabled placeholder="注册时间" />
              </el-form-item>

              <el-form-item v-if="editMode">
                <el-button type="primary" @click="saveUserInfo">保存</el-button>
                <el-button @click="cancelEdit">取消</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-card>
      </el-tab-pane>

      <!-- 密码修改标签页 -->
      <el-tab-pane label="修改密码" name="password">
        <el-card class="profile-card">
          <template #header>
            <div class="card-header">
              <span>修改密码</span>
            </div>
          </template>

          <el-form 
            ref="passwordFormRef"
            :model="passwordForm" 
            :rules="passwordRules"
            label-width="120px" 
            class="password-form"
          >
            <el-form-item label="原密码" prop="oldPassword">
              <el-input 
                v-model="passwordForm.oldPassword" 
                type="password" 
                placeholder="请输入原密码" 
                show-password
              />
            </el-form-item>

            <el-form-item label="新密码" prop="newPassword">
              <el-input 
                v-model="passwordForm.newPassword" 
                type="password" 
                placeholder="请输入新密码" 
                show-password
              />
            </el-form-item>

            <el-form-item label="确认新密码" prop="confirmPassword">
              <el-input 
                v-model="passwordForm.confirmPassword" 
                type="password" 
                placeholder="请再次输入新密码" 
                show-password
              />
            </el-form-item>

            <el-form-item>
              <el-button type="primary" @click="updatePassword">修改密码</el-button>
              <el-button @click="resetPasswordForm">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-tab-pane>

      <!-- 已报名展览标签页 -->
      <el-tab-pane label="已报名展览" name="exhibitions">
        <el-card class="profile-card">
          <template #header>
            <div class="card-header">
              <span>已报名展览</span>
            </div>
          </template>

          <!-- 已报名展览列表 -->
          <div v-if="loading" class="loading-container">
            <el-skeleton :rows="4" animated />
          </div>

          <div v-else-if="registeredExhibitions.length === 0" class="empty-container">
            <el-empty description="暂无已报名展览" />
          </div>

          <div v-else class="exhibitions-list">
            <el-card
              v-for="exhibition in registeredExhibitions"
              :key="exhibition.id"
              class="exhibition-item-card"
            >
              <div class="exhibition-item">
                <div class="exhibition-image">
                  <el-image
                    :src="exhibition.image ? (exhibition.image.startsWith('data:') ? exhibition.image : `data:image/jpeg;base64,${exhibition.image}`) : '/src/assets/logo.svg'"
                    fit="cover"
                    :fallback="'/src/assets/logo.svg'"
                    @error="(e) => handleImageError(e, exhibition)"
                  />
                </div>

                <div class="exhibition-info">
                  <h3 class="exhibition-title">{{ exhibition.title }}</h3>
                  <div class="exhibition-meta">
                    <el-tag type="info" class="location-tag">{{ exhibition.location }}</el-tag>
                    <span class="date-range">{{ formatDate(exhibition.startDate) }} 至 {{ formatDate(exhibition.endDate) }}</span>
                  </div>
                  <div class="exhibition-status">
                    <el-tag :type="getStatusTagType(exhibition.status)">
                      {{ getStatusText(exhibition.status) }}
                    </el-tag>
                    <el-tag type="success" class="registration-status">已报名</el-tag>
                  </div>
                  <div class="exhibition-actions">
                    <el-button type="primary" size="small" @click="viewExhibitionDetail(exhibition)">
                      查看详情
                    </el-button>
                    <el-button
                      v-if="canCancelRegistration(exhibition)"
                      type="warning"
                      size="small"
                      @click="cancelRegistration(exhibition)"
                    >
                      取消报名
                    </el-button>
                  </div>
                </div>
              </div>
            </el-card>
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from '../utils/axios';
import { ElMessage, ElUpload, ElForm } from 'element-plus';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.info(`[Profile] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[Profile] ${message}`, error);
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
  image?: string;
}

// 定义用户信息类型
interface UserInfo {
  username: string;
  phone: string;
  email: string;
  avatar: string;
  registerTime: string;
}

// 响应式数据
const activeTab = ref('info');
const editMode = ref(false);
const loading = ref(false);
const userId = ref(localStorage.getItem('userId') || '1');
const uploadUrl = ref(`/api/user/avatar/${userId.value}`);

// 上传配置
const uploadHeaders = ref({
  // 移除Content-Type，让浏览器自动设置
});

// 用户ID获取
const getUserId = () => {
  const id = localStorage.getItem('userId');
  if (id) {
    userId.value = id;
    uploadUrl.value = `/api/user/avatar/${id}`;
  }
};

// 用户信息
const userInfo = reactive<UserInfo>({
  username: localStorage.getItem('username') || '',
  phone: '',
  email: '',
  avatar: localStorage.getItem('avatar') || '',
  registerTime: ''
});

// 表单验证规则
const userFormRules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
});

// 表单引用
const userFormRef = ref<InstanceType<typeof ElForm> | null>(null);
const passwordFormRef = ref<InstanceType<typeof ElForm> | null>(null);

// 已报名展览列表
const registeredExhibitions = ref<HeritageExhibition[]>([]);

// 密码表单数据
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
});

// 密码表单验证规则
const passwordRules = reactive({
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' },
    { 
      validator: (rule: any, value: string, callback: any) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'));
        } else {
          callback();
        }
      }, 
      trigger: 'blur' 
    }
  ]
});

// 重置密码表单
const resetPasswordForm = () => {
  if (passwordFormRef.value) {
    passwordFormRef.value.resetFields();
  }
};

// 修改密码
const updatePassword = async () => {
  try {
    // 表单验证
    if (passwordFormRef.value) {
      await passwordFormRef.value.validate();
    }
    
    // 调用真实API修改密码
    const requestData = {
      id: Number(userId.value),
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    };
    
    await axios.put('/user/password', requestData);
    
    ElMessage.success('密码修改成功');
    resetPasswordForm();
    log.info('密码修改成功');
  } catch (error) {
    log.error('密码修改失败', error);
    if (error !== false) {
      ElMessage.error('密码修改失败，请检查原密码是否正确');
    }
  }
};

// 获取用户信息
const getUserInfo = async () => {
  log.info('获取用户信息');
  loading.value = true;
  try {
    // 获取用户ID
    getUserId();
    
    // 调用真实API获取用户信息
    const response = await axios.get(`/user/profile?id=${userId.value}`);
    const userData = response.data;
    
    // 更新用户信息
    userInfo.username = userData.username || localStorage.getItem('username') || 'user';
    userInfo.phone = userData.phone || '138****8888';
    userInfo.email = userData.email || 'user@example.com';
    userInfo.registerTime = userData.registerTime || '2025-01-01';
    
    // 获取头像
    if (userData.id) {
      try {
        const avatarResponse = await axios.get(`/user/avatar/${userData.id}`, { responseType: 'blob' });
        if (avatarResponse.status === 200) {
          const avatarUrl = URL.createObjectURL(avatarResponse.data);
          userInfo.avatar = avatarUrl;
          localStorage.setItem('avatar', avatarUrl);
        }
      } catch (avatarError) {
          log.error('获取头像失败，使用默认头像', avatarError);
          // 使用默认头像
          userInfo.avatar = '';
        }
    }
    
    log.info('获取用户信息成功');
  } catch (error) {
    log.error('获取用户信息失败', error);
    ElMessage.error('获取用户信息失败，使用本地数据');
    
    // 使用模拟数据作为备选
    userInfo.username = localStorage.getItem('username') || 'user';
    userInfo.phone = '138****8888';
    userInfo.email = 'user@example.com';
    userInfo.registerTime = '2025-01-01';
    userInfo.avatar = localStorage.getItem('avatar') || '';
  } finally {
    loading.value = false;
  }
};

// 获取已报名展览
const getRegisteredExhibitions = async () => {
  log.info('获取已报名展览');
  loading.value = true;
  try {
    // 调用真实API获取已报名展览，传递用户ID
    const response = await axios.get('/exhibition/registration/user', {
      params: {
        userId: userId.value
      }
    });
    // 处理后端返回的数据结构，提取展览信息
    registeredExhibitions.value = response.data.map((item: any) => item.exhibition);
    
    log.info('获取已报名展览成功', { count: registeredExhibitions.value.length });
  } catch (error) {
    log.error('获取已报名展览失败', error);
    ElMessage.error('获取已报名展览失败');
  } finally {
    loading.value = false;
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
const handleImageError = (e: Event, exhibition: HeritageExhibition) => {
  log.error(`展览图片加载失败: ${exhibition.id}`, e);
  // 可以在这里添加更多错误处理逻辑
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

// 切换编辑模式
const toggleEditMode = () => {
  editMode.value = !editMode.value;
};

// 取消编辑
const cancelEdit = () => {
  editMode.value = false;
  // 恢复原始数据
  getUserInfo();
};

// 保存用户信息
const saveUserInfo = async () => {
  log.info('保存用户信息', { userInfo });
  try {
    // 表单验证
    if (userFormRef.value) {
      await userFormRef.value.validate();
    }
    
    // 调用真实API更新用户信息
    const userData = {
      id: Number(userId.value),
      username: userInfo.username,
      phone: userInfo.phone,
      email: userInfo.email
    };
    
    await axios.put('/user/profile', userData);
    
    // 更新localStorage
    localStorage.setItem('username', userInfo.username);
    localStorage.setItem('avatar', userInfo.avatar);
    
    ElMessage.success('保存成功');
    editMode.value = false;
    log.info('保存用户信息成功');
  } catch (error) {
    log.error('保存用户信息失败', error);
    if (error !== false) {
      ElMessage.error('保存失败');
    }
  }
};

// 头像上传成功处理
const handleAvatarSuccess = async (response: any, file: any) => {
  log.info('头像上传成功', { response });
  
  // 显示成功提示
  ElMessage.success('头像上传成功');
  
  // 重新获取用户信息和头像
  await getUserInfo();
};

// 头像上传失败处理
const handleAvatarError = (error: any) => {
  log.error('头像上传失败', error);
  ElMessage.error('头像上传失败，请稍后重试');
};

// 头像上传前处理
const handleAvatarBeforeUpload = (file: File) => {
  const isJPGOrPNG = file.type === 'image/jpeg' || file.type === 'image/png';
  const isLt2M = file.size / 1024 / 1024 < 2;

  if (!isJPGOrPNG) {
    ElMessage.error('上传头像图片只能是 JPG/PNG 格式!');
    return false;
  }
  if (!isLt2M) {
    ElMessage.error('上传头像图片大小不能超过 2MB!');
    return false;
  }
  return true;
};



// 查看展览详情
const viewExhibitionDetail = (exhibition: HeritageExhibition) => {
  log.info('查看展览详情', { exhibitionId: exhibition.id });
  // 跳转到展览详情页面
  router.push(`/exhibition/${exhibition.id}`);
};

// 判断是否可以取消报名
const canCancelRegistration = (exhibition: HeritageExhibition) => {
  if (exhibition.status !== 'published') return false;
  
  const now = new Date();
  const startDate = new Date(exhibition.startDate);
  return now < startDate;
};

// 取消报名
const cancelRegistration = async (exhibition: HeritageExhibition) => {
  log.info('取消报名', { exhibitionId: exhibition.id });
  try {
    // 这里应该调用真实API
    // const response = await axios.delete(`/api/exhibition/registration/${exhibition.id}`);
    
    // 从列表中移除
    const index = registeredExhibitions.value.findIndex(item => item.id === exhibition.id);
    if (index > -1) {
      registeredExhibitions.value.splice(index, 1);
    }
    
    ElMessage.success('取消报名成功');
    log.info('取消报名成功');
  } catch (error) {
    log.error('取消报名失败', error);
    ElMessage.error('取消报名失败');
  }
};

// 组件挂载
onMounted(() => {
  getUserInfo();
  getRegisteredExhibitions();
});
</script>

<style scoped>
.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.breadcrumb {
  margin-bottom: 15px;
  font-size: 14px;
  color: #666;
}

.header-section {
  margin-bottom: 20px;
  text-align: center;
}

.header-section h2 {
  font-size: 28px;
  font-weight: 600;
  color: #333;
}

.profile-tabs {
  margin-top: 20px;
}

.profile-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header span {
  font-size: 16px;
  font-weight: 600;
}

.profile-info {
  padding: 20px 0;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 30px;
}

.avatar-large {
  margin-bottom: 20px;
  border: 4px solid #f0f0f0;
}

.avatar-upload-section {
  text-align: center;
}

.upload-tip {
  margin-top: 10px;
  font-size: 12px;
  color: #999;
}

.info-form {
  max-width: 600px;
  margin: 0 auto;
}

.avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.3s;
}

.avatar-uploader .el-upload:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  line-height: 178px;
  text-align: center;
}

.avatar-uploader img {
  width: 178px;
  height: 178px;
  display: block;
}

.exhibitions-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(600px, 1fr));
  gap: 20px;
}

.exhibition-item-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.exhibition-item-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.exhibition-item {
  display: flex;
  gap: 20px;
  height: 100%;
}

.exhibition-image {
  flex: 0 0 200px;
  height: 150px;
  overflow: hidden;
}

.exhibition-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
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

.exhibition-status {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}

.registration-status {
  margin-left: auto;
}

.exhibition-actions {
  margin-top: auto;
  display: flex;
  gap: 10px;
}

.loading-container {
  padding: 20px 0;
}

.empty-container {
  padding: 40px 0;
  text-align: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-container {
    padding: 10px;
  }
  
  .exhibitions-list {
    grid-template-columns: 1fr;
  }
  
  .exhibition-item {
    flex-direction: column;
  }
  
  .exhibition-image {
    flex: 0 0 200px;
    width: 100%;
  }
  
  .info-form {
    max-width: 100%;
  }
}
</style>