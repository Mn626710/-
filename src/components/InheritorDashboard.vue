<template>
  <div class="inheritor-dashboard">
    <!-- 顶部导航栏 -->
    <header class="dashboard-header">
      <div class="header-left">
        <h1>非遗传承人仪表盘</h1>
      </div>
      <div class="header-right">
        <div class="user-info">
          <span class="username">{{ username }}</span>
          <button class="logout-btn" @click="logout">退出登录</button>
        </div>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <main class="dashboard-content">
      <!-- 欢迎信息 -->
      <section class="welcome-section">
        <div class="welcome-card">
          <h2>欢迎回来，{{ username }}！</h2>
          <p>作为非遗传承人，您可以在这里管理您的个人信息和非遗展览活动。</p>
          <button class="upload-btn" @click="goToUploadExhibition">上传非遗展览活动</button>
        </div>
      </section>

      <!-- 数据概览 -->
      <section class="stats-section">
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">📅</div>
            <div class="stat-content">
              <h3>已上传展览</h3>
              <p class="stat-number">{{ exhibitionCount }}</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">✅</div>
            <div class="stat-content">
              <h3>审核通过</h3>
              <p class="stat-number">{{ approvedCount }}</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">⏳</div>
            <div class="stat-content">
              <h3>待审核</h3>
              <p class="stat-number">{{ pendingCount }}</p>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">👥</div>
            <div class="stat-content">
              <h3>参与人数</h3>
              <p class="stat-number">{{ participantCount }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 最近展览活动 -->
      <section class="recent-exhibitions">
        <h2>最近上传的展览活动</h2>
        <div class="exhibition-list">
          <div v-for="exhibition in recentExhibitions" :key="exhibition.id" class="exhibition-card">
            <div class="exhibition-info">
              <h3>{{ exhibition.title }}</h3>
              <p>{{ exhibition.description }}</p>
              <div class="exhibition-meta">
                <span class="location">{{ exhibition.location }}</span>
                <span class="date">{{ exhibition.date }}</span>
                <span :class="['status', exhibition.status]">{{ exhibition.statusText }}</span>
              </div>
            </div>
            <div class="exhibition-actions">
              <button class="action-btn view-btn" @click="viewExhibition(exhibition.id)">查看详情</button>
              <button class="action-btn edit-btn" @click="editExhibition(exhibition.id)">编辑</button>
            </div>
          </div>
        </div>
      </section>

      <!-- 个人信息管理 -->
      <section class="profile-section">
        <h2>个人信息管理</h2>
        <div class="profile-card">
          <div class="profile-header">
            <div class="avatar">
              <img v-if="avatar" :src="avatar" alt="头像">
              <div v-else class="avatar-placeholder">
                {{ username.charAt(0) }}
              </div>
            </div>
            <div class="profile-info">
              <h3>{{ username }}</h3>
              <p class="role">非遗传承人</p>
            </div>
          </div>
          <div class="profile-actions">
            <button class="action-btn edit-profile-btn" @click="editProfile">编辑个人信息</button>
            <button class="action-btn change-password-btn" @click="changePassword">修改密码</button>
          </div>
        </div>
      </section>
    </main>

    <!-- 编辑个人信息对话框 -->
    <div v-if="editProfileDialogVisible" class="modal-overlay" @click="closeEditProfileDialog">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>编辑个人信息</h3>
          <button class="close-btn" @click="closeEditProfileDialog">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="submitEditProfile">
            <div class="form-group">
              <label for="name">姓名</label>
              <input type="text" id="name" v-model="profileForm.name" required>
            </div>
            <div class="form-group">
              <label for="gender">性别</label>
              <select id="gender" v-model="profileForm.gender" required>
                <option value="">请选择性别</option>
                <option value="男">男</option>
                <option value="女">女</option>
              </select>
            </div>
            <div class="form-group">
              <label for="birthYear">出生年份</label>
              <input type="number" id="birthYear" v-model="profileForm.birthYear" min="1900" max="2026" required>
            </div>
            <div class="form-group">
              <label for="heritageId">所属项目</label>
              <select id="heritageId" v-model="profileForm.heritageId" required>
                <option value="">请选择非遗项目</option>
                <option v-for="item in heritageList" :key="item.id" :value="item.id">{{ item.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label for="skill">技艺描述</label>
              <textarea id="skill" v-model="profileForm.skill" rows="3"></textarea>
            </div>
            <div class="form-group">
              <label for="honor">荣誉称号</label>
              <textarea id="honor" v-model="profileForm.honor" rows="2"></textarea>
            </div>
            <div class="form-group">
              <label for="contact">联系方式</label>
              <input type="text" id="contact" v-model="profileForm.contact">
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="closeEditProfileDialog">取消</button>
              <button type="submit" class="btn btn-primary" :disabled="isSubmitting">确定</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- 页脚 -->
    <footer class="dashboard-footer">
      <p>© 2026 非遗文化传承系统 | 匠心传承，薪火相传</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from '../utils/axios';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[InheritorDashboard] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[InheritorDashboard] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[InheritorDashboard] ${message}`, error);
  }
};

log.info('组件初始化');

const router = useRouter();
const username = ref(localStorage.getItem('username') || '传承人');
const avatar = ref(localStorage.getItem('avatar') || '');
const userId = ref(localStorage.getItem('userId') || '');

// 统计数据
const exhibitionCount = ref(0);
const approvedCount = ref(0);
const pendingCount = ref(0);
const participantCount = ref(0);

// 最近展览活动
const recentExhibitions = ref([]);

// 非遗项目列表
const heritageList = ref<any[]>([]);

// 编辑个人信息相关
const editProfileDialogVisible = ref(false);
const isSubmitting = ref(false);
const profileForm = ref({
  id: '',
  name: '',
  gender: '',
  birthYear: undefined,
  heritageId: undefined,
  skill: '',
  honor: '',
  contact: ''
});

// 获取非遗项目列表
const getHeritageList = async () => {
  log.info('开始获取非遗项目列表');
  try {
    const response = await axios.get('/heritage');
    heritageList.value = response.data;
    log.info('获取非遗项目列表成功，共获取到' + heritageList.value.length + '个项目');
  } catch (error) {
    log.error('获取非遗项目列表失败:', error);
  }
};

// 获取传承人个人信息
const getInheritorProfile = async () => {
  if (!userId.value) {
    log.warn('用户ID不存在，无法获取个人信息');
    return;
  }
  
  log.info('开始获取传承人个人信息', { userId: userId.value });
  try {
    const response = await axios.get('/inheritor/profile', {
      params: { id: userId.value }
    });
    
    const inheritor = response.data;
    log.info('成功获取传承人个人信息', { userId: userId.value, name: inheritor.name });
    
    // 更新表单数据
    profileForm.value = {
      id: inheritor.id,
      name: inheritor.name || '',
      gender: inheritor.gender || '',
      birthYear: inheritor.birthYear || undefined,
      heritageId: inheritor.heritageId || undefined,
      skill: inheritor.skill || '',
      honor: inheritor.honor || '',
      contact: inheritor.contact || ''
    };
  } catch (error) {
    log.error('获取传承人个人信息失败', error);
  }
};

// 获取传承人展览活动数据
const fetchInheritorExhibitions = async () => {
  if (!userId.value) {
    log.warn('用户ID不存在，无法获取展览活动');
    return;
  }
  
  log.info('开始获取传承人展览活动数据', { userId: userId.value });
  try {
    const response = await axios.get('/inheritor/exhibitions', {
      params: { userId: userId.value }
    });
    
    const exhibitions = response.data;
    log.info('成功获取传承人展览活动数据', { count: exhibitions.length });
    
    // 更新最近展览活动
    recentExhibitions.value = exhibitions.map((exhibition: any) => ({
      id: exhibition.id,
      title: exhibition.title,
      description: exhibition.description,
      location: exhibition.location,
      date: `${exhibition.startDate} 至 ${exhibition.endDate}`,
      status: exhibition.status,
      statusText: exhibition.status === 'approved' ? '已审核' : '待审核'
    }));
    
    // 更新统计数据
    exhibitionCount.value = exhibitions.length;
    approvedCount.value = exhibitions.filter((exhibition: any) => exhibition.status === 'approved').length;
    pendingCount.value = exhibitions.filter((exhibition: any) => exhibition.status === 'pending').length;
    participantCount.value = exhibitions.reduce((total: number, exhibition: any) => total + (exhibition.registeredCount || 0), 0);
    
  } catch (error) {
    log.error('获取传承人展览活动数据失败', error);
  }
};

// 组件挂载时获取数据
onMounted(async () => {
  log.info('组件挂载，获取传承人数据');
  await getHeritageList();
  await fetchInheritorExhibitions();
});

// 退出登录
const logout = () => {
  log.info('退出登录');
  localStorage.clear();
  router.push('/login');
};

// 跳转到上传展览活动页面
const goToUploadExhibition = () => {
  log.info('跳转到上传展览活动页面');
  router.push('/inheritor/upload-exhibition');
};

// 查看展览详情
const viewExhibition = (id: number) => {
  log.info('查看展览详情，ID: ', id);
  // 这里可以添加查看展览详情的逻辑
};

// 编辑展览
const editExhibition = (id: number) => {
  log.info('编辑展览，ID: ', id);
  // 这里可以添加编辑展览的逻辑
};

// 打开编辑个人信息对话框
const editProfile = async () => {
  log.info('编辑个人信息');
  await getInheritorProfile();
  editProfileDialogVisible.value = true;
};

// 关闭编辑个人信息对话框
const closeEditProfileDialog = () => {
  log.info('关闭编辑个人信息对话框');
  editProfileDialogVisible.value = false;
};

// 提交编辑个人信息
const submitEditProfile = async () => {
  log.info('提交编辑个人信息', { userId: userId.value });
  if (!userId.value) {
    log.warn('用户ID不存在，无法提交');
    return;
  }
  
  isSubmitting.value = true;
  try {
    const response = await axios.put('/inheritor/profile', profileForm.value);
    log.info('个人信息更新成功', { userId: userId.value });
    
    // 关闭对话框
    closeEditProfileDialog();
    
    // 显示成功提示
    alert('个人信息更新成功！');
  } catch (error) {
    log.error('个人信息更新失败', error);
    alert('个人信息更新失败，请重试！');
  } finally {
    isSubmitting.value = false;
  }
};

// 修改密码
const changePassword = () => {
  log.info('修改密码');
  // 这里可以添加修改密码的逻辑
};
</script>

<style scoped>
/* 全局样式 */
.inheritor-dashboard {
  min-height: 100vh;
  background-color: #f5f5f5;
  font-family: 'Noto Serif SC', serif;
}

/* 顶部导航栏 */
.dashboard-header {
  background-color: #8b4513;
  color: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-left h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.username {
  font-weight: 600;
}

.logout-btn {
  background-color: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  font-family: 'Noto Serif SC', serif;
}

.logout-btn:hover {
  background-color: rgba(255, 255, 255, 0.3);
}

/* 主要内容区域 */
.dashboard-content {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

/* 欢迎区域 */
.welcome-section {
  margin-bottom: 2rem;
}

.welcome-card {
  background-color: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #8b4513;
}

.welcome-card h2 {
  margin-top: 0;
  color: #8b4513;
  font-size: 1.5rem;
}

.welcome-card p {
  margin-bottom: 1.5rem;
  color: #666;
}

.upload-btn {
  background-color: #8b4513;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: background-color 0.3s ease;
  font-family: 'Noto Serif SC', serif;
}

.upload-btn:hover {
  background-color: #654321;
}

/* 数据概览 */
.stats-section {
  margin-bottom: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.stat-card {
  background-color: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-icon {
  font-size: 2rem;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0e6d2;
  border-radius: 50%;
}

.stat-content h3 {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  color: #666;
  font-weight: 500;
}

.stat-number {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #8b4513;
}

/* 最近展览活动 */
.recent-exhibitions {
  margin-bottom: 2rem;
}

.recent-exhibitions h2 {
  color: #333;
  margin-bottom: 1rem;
  font-size: 1.25rem;
}

.exhibition-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.exhibition-card {
  background-color: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.exhibition-info h3 {
  margin: 0 0 0.5rem 0;
  color: #333;
}

.exhibition-info p {
  margin: 0 0 1rem 0;
  color: #666;
  font-size: 0.9rem;
}

.exhibition-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.8rem;
  color: #999;
}

.status {
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.status.approved {
  background-color: #e8f5e8;
  color: #2e7d32;
}

.status.pending {
  background-color: #fff3e0;
  color: #ef6c00;
}

.exhibition-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.action-btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 600;
  transition: background-color 0.3s ease;
  font-family: 'Noto Serif SC', serif;
}

.view-btn {
  background-color: #f0f0f0;
  color: #333;
}

.view-btn:hover {
  background-color: #e0e0e0;
}

.edit-btn {
  background-color: #8b4513;
  color: white;
}

.edit-btn:hover {
  background-color: #654321;
}

/* 个人信息管理 */
.profile-section {
  margin-bottom: 2rem;
}

.profile-section h2 {
  color: #333;
  margin-bottom: 1rem;
  font-size: 1.25rem;
}

.profile-card {
  background-color: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  background-color: #f0e6d2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  font-size: 2rem;
  font-weight: 700;
  color: #8b4513;
}

.profile-info h3 {
  margin: 0 0 0.25rem 0;
  color: #333;
}

.profile-info .role {
  margin: 0;
  color: #8b4513;
  font-size: 0.9rem;
  font-weight: 600;
}

.profile-actions {
  display: flex;
  gap: 1rem;
}

.edit-profile-btn {
  background-color: #f0f0f0;
  color: #333;
}

.edit-profile-btn:hover {
  background-color: #e0e0e0;
}

.change-password-btn {
  background-color: #8b4513;
  color: white;
}

.change-password-btn:hover {
  background-color: #654321;
}

/* 页脚 */
.dashboard-footer {
  background-color: #333;
  color: white;
  padding: 1rem;
  text-align: center;
  margin-top: auto;
}

.dashboard-footer p {
  margin: 0;
  font-size: 0.9rem;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .dashboard-header {
    padding: 1rem;
  }

  .header-left h1 {
    font-size: 1.25rem;
  }

  .dashboard-content {
    padding: 1rem;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .exhibition-card {
    flex-direction: column;
    align-items: stretch;
  }

  .exhibition-actions {
    flex-direction: row;
    justify-content: flex-end;
  }

  .profile-header {
    flex-direction: column;
    text-align: center;
  }

  .profile-actions {
    justify-content: center;
  }

  .modal-content {
    width: 90%;
    max-width: 500px;
  }
}

/* 编辑个人信息对话框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  color: #333;
  font-size: 1.25rem;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.close-btn:hover {
  background-color: #f0f0f0;
  color: #333;
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #333;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 1rem;
  font-family: 'Noto Serif SC', serif;
  transition: border-color 0.3s ease;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #8b4513;
  box-shadow: 0 0 0 2px rgba(139, 69, 19, 0.1);
}

.form-actions {
  margin-top: 2rem;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s ease;
  font-family: 'Noto Serif SC', serif;
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #333;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
}

.btn-primary {
  background-color: #8b4513;
  color: white;
}

.btn-primary:hover {
  background-color: #654321;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn:disabled:hover {
  background-color: #8b4513;
}
</style>