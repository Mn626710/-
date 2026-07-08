<template>
  <div class="inheritor-detail">
    <el-card shadow="hover" class="detail-card">
      <template #header>
        <div class="card-header">
          <span>传承人详情</span>
          <el-button type="primary" @click="goBack">返回列表</el-button>
        </div>
      </template>
      
      <div v-if="loading" class="loading-container">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>
      
      <div v-else-if="inheritor" class="detail-content">
        <div class="basic-info">
          <div class="avatar-section">
            <img
              :src="getAvatarUrl(inheritor.id)"
              alt="传承人头像"
              class="avatar"
              @error="handleAvatarError"
            />
            <h2>{{ inheritor.name }}</h2>
            <div class="basic-meta">
              <span class="meta-item"><el-icon><User /></el-icon> {{ inheritor.gender }}</span>
              <span class="meta-item"><el-icon><Calendar /></el-icon> {{ inheritor.birthYear }}年出生</span>
            </div>
          </div>
          
          <div class="info-section">
            <div class="info-content">
              <div class="info-column">
                <div class="info-item">
                  <div class="info-label">所属非遗项目</div>
                  <div class="info-value">{{ inheritor.heritageName || '未关联项目' }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">联系方式</div>
                  <div class="info-value">{{ inheritor.contact || '未提供' }}</div>
                </div>
              </div>
              <div class="info-column">
                <div class="info-item">
                  <div class="info-label">技艺描述</div>
                  <div class="info-value skill-description">{{ inheritor.skill || '未提供' }}</div>
                </div>
                <div class="info-item">
                  <div class="info-label">荣誉称号</div>
                  <div class="info-value honor-description">{{ inheritor.honor || '未提供' }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="action-section">
          <el-button type="primary" @click="handleEdit">编辑信息</el-button>
          <el-button type="success" @click="openAvatarUploadDialog">上传头像</el-button>
          <el-button type="danger" @click="handleDelete">删除传承人</el-button>
        </div>
      </div>
      
      <div v-else class="error-message">
        <el-icon><Warning /></el-icon>
        <span>传承人信息加载失败，请重试</span>
        <el-button type="primary" @click="loadInheritorDetail">重试</el-button>
      </div>
    </el-card>
    
    <!-- 编辑对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑传承人信息"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
      >
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入传承人姓名" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-select v-model="form.gender" placeholder="请选择性别">
            <el-option label="男" value="男" />
            <el-option label="女" value="女" />
          </el-select>
        </el-form-item>
        <el-form-item label="出生年份" prop="birthYear">
          <el-input-number
            v-model="form.birthYear"
            :min="1900"
            :max="new Date().getFullYear()"
            placeholder="请输入出生年份"
          />
        </el-form-item>
        <el-form-item label="所属项目" prop="heritageId">
          <el-select v-model="form.heritageId" placeholder="请选择非遗项目">
            <el-option
              v-for="item in heritageList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="技艺描述" prop="skill">
          <el-input
            v-model="form.skill"
            type="textarea"
            :rows="3"
            placeholder="请输入技艺描述"
          />
        </el-form-item>
        <el-form-item label="荣誉称号" prop="honor">
          <el-input
            v-model="form.honor"
            type="textarea"
            :rows="2"
            placeholder="请输入荣誉称号"
          />
        </el-form-item>
        <el-form-item label="联系方式" prop="contact">
          <el-input v-model="form.contact" placeholder="请输入联系方式" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
    
    <!-- 头像上传对话框 -->
    <el-dialog
      v-model="avatarDialogVisible"
      title="上传头像"
      width="500px"
      destroy-on-close
    >
      <div class="avatar-upload-container">
        <div class="current-avatar" v-if="inheritor">
          <img
            :src="getAvatarUrl(inheritor.id)"
            alt="当前头像"
            style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover;"
            @error="handleAvatarError"
          />
          <p>{{ inheritor.name }}</p>
        </div>
        
        <!-- 选中的图片预览 -->
        <div v-if="selectedImageUrl" class="selected-avatar">
          <img
            :src="selectedImageUrl"
            alt="选中的头像"
            style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover; margin-bottom: 10px;"
          />
          <p>已选择图片</p>
        </div>
        
        <el-upload
          class="avatar-uploader"
          action=""
          :on-change="handleAvatarChange"
          :show-file-list="false"
          accept="image/*"
          :auto-upload="false"
          ref="uploadRef"
        >
          <template #trigger>
            <el-button type="primary">选择图片</el-button>
          </template>
          <template #tip>
            <div class="el-upload__tip">
              请选择JPG、PNG格式的图片文件
            </div>
          </template>
        </el-upload>
        <div v-if="uploading" class="uploading">
          <el-icon class="is-loading"><Loading /></el-icon>
          <span>上传中...</span>
        </div>
      </div>
      <template #footer>
        <el-button @click="avatarDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAvatarUpload" :loading="uploading">确定上传</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Loading, User, Calendar, Warning } from '@element-plus/icons-vue';
import axios from '../utils/axios';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[InheritorDetail] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[InheritorDetail] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[InheritorDetail] ${message}`, error);
  }
};

log.info('组件初始化');

const router = useRouter();
const route = useRoute();

// 定义传承人数据类型
interface Inheritor {
  id: number;
  name: string;
  gender: string;
  birthYear: number;
  heritageId: number;
  heritageName?: string;
  skill: string;
  honor: string;
  contact: string;
}

// 定义非遗项目数据类型
interface Heritage {
  id: number;
  name: string;
}

// 响应式数据
const loading = ref(true);
const inheritor = ref<Inheritor | null>(null);
const heritageList = ref<Heritage[]>([]);

// 编辑对话框相关
const editDialogVisible = ref(false);
const formRef = ref();
const form = reactive<Partial<Inheritor>>({
  id: undefined,
  name: '',
  gender: '',
  birthYear: undefined,
  heritageId: undefined,
  skill: '',
  honor: '',
  contact: ''
});

// 头像上传相关
const avatarDialogVisible = ref(false);
const uploadRef = ref();
const uploading = ref(false);
let avatarFile: File | null = null;
const selectedImageUrl = ref('');

// 表单验证规则
const rules = reactive({
  name: [{ required: true, message: '请输入传承人姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  birthYear: [
    { required: true, message: '请输入出生年份', trigger: 'blur' },
    { type: 'number', min: 1900, message: '出生年份不能早于1900年', trigger: 'blur' },
    { type: 'number', max: new Date().getFullYear(), message: '出生年份不能晚于今年', trigger: 'blur' }
  ],
  heritageId: [{ required: true, message: '请选择所属项目', trigger: 'change' }]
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
    ElMessage.error('获取非遗项目列表失败');
  }
};

// 获取传承人详情
const loadInheritorDetail = async () => {
  const id = route.params.id;
  if (!id) {
    ElMessage.error('传承人ID不能为空');
    router.push('/layout/inheritor');
    return;
  }
  
  log.info('开始获取传承人详情', { inheritorId: id });
  loading.value = true;
  
  try {
    const response = await axios.get(`/inheritor/${id}`);
    const data = response.data;
    
    // 获取所属项目名称
    const heritage = heritageList.value.find(h => h.id === data.heritageId);
    inheritor.value = {
      ...data,
      heritageName: heritage ? heritage.name : ''
    };
    
    log.info('获取传承人详情成功', { inheritorId: id, inheritorName: inheritor.value.name });
  } catch (error) {
    log.error('获取传承人详情失败:', error);
    ElMessage.error('获取传承人详情失败');
    inheritor.value = null;
  } finally {
    loading.value = false;
  }
};

// 获取头像URL
const getAvatarUrl = (id: number) => {
  return `/api/inheritor/avatar/${id}?t=${Date.now()}`;
};

// 处理头像加载失败
const handleAvatarError = (event?: Event) => {
  if (event) {
    const target = event.target as HTMLImageElement;
    target.onerror = null;
    target.src = `data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Ccircle cx='60' cy='60' r='60' fill='%23e0e0e0'/%3E%3Ctext x='60' y='70' font-size='60' text-anchor='middle' fill='%23666'%3E?%3C/text%3E%3C/svg%3E`;
  }
};

// 返回列表
const goBack = () => {
  router.push('/layout/inheritor');
};

// 打开编辑对话框
const handleEdit = () => {
  if (!inheritor.value) return;
  
  log.info('打开编辑对话框', { inheritorId: inheritor.value.id });
  Object.assign(form, inheritor.value);
  editDialogVisible.value = true;
};

// 提交编辑表单
const handleSubmit = async () => {
  if (!formRef.value || !inheritor.value) return;
  
  try {
    await formRef.value.validate();
    
    log.info('执行更新操作，传承人ID:', inheritor.value.id);
    await axios.put(`/inheritor/${inheritor.value.id}`, form);
    log.info('传承人更新成功，ID:', inheritor.value.id);
    ElMessage.success('更新成功');
    editDialogVisible.value = false;
    // 重新加载详情
    await loadInheritorDetail();
  } catch (error) {
    if (error !== false) {
      log.error('提交失败:', error);
    } else {
      log.warn('表单验证失败');
    }
    ElMessage.error('操作失败，请重试');
  }
};

// 打开头像上传对话框
const openAvatarUploadDialog = () => {
  if (!inheritor.value) return;
  
  log.info('打开头像上传对话框', { inheritorId: inheritor.value.id });
  avatarFile = null;
  selectedImageUrl.value = '';
  avatarDialogVisible.value = true;
};

// 处理头像选择
const handleAvatarChange = (file: any, fileList: any[]) => {
  log.info('选择头像文件', { filename: file.name, fileListLength: fileList.length });
  avatarFile = file.raw;
  
  // 创建图片预览
  const reader = new FileReader();
  reader.onload = (e) => {
    selectedImageUrl.value = e.target?.result as string;
  };
  reader.readAsDataURL(avatarFile);
  
  // 显示选择成功的提示
  ElMessage.success('已选择图片：' + file.name);
};

// 提交头像上传
const submitAvatarUpload = async () => {
  if (!inheritor.value) {
    ElMessage.error('传承人信息不存在');
    return;
  }
  if (!avatarFile) {
    ElMessage.error('请选择图片文件');
    return;
  }
  
  log.info('开始上传头像', { inheritorId: inheritor.value.id, filename: avatarFile.name, size: avatarFile.size, type: avatarFile.type });
  uploading.value = true;
  
  try {
    const formData = new FormData();
    formData.append('file', avatarFile);
    
    const response = await axios.post(`/inheritor/avatar/${inheritor.value.id}`, formData);
    
    log.info('头像上传成功', { inheritorId: inheritor.value.id, response: response.data });
    ElMessage.success('头像上传成功');
    avatarDialogVisible.value = false;
    // 强制刷新头像
    setTimeout(() => {
      loadInheritorDetail();
    }, 100);
  } catch (error: any) {
    log.error('头像上传失败:', error, error.response?.data, error.response?.status);
    ElMessage.error(`头像上传失败: ${error.message || '未知错误'}`);
  } finally {
    uploading.value = false;
  }
};

// 删除传承人
const handleDelete = async () => {
  if (!inheritor.value) return;
  
  try {
    await ElMessageBox.confirm(
      '确定要删除该传承人吗？',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    
    log.info('用户确认删除，执行删除操作', { inheritorId: inheritor.value.id });
    await axios.delete(`/inheritor/${inheritor.value.id}`);
    log.info('传承人删除成功', { inheritorId: inheritor.value.id });
    ElMessage.success('删除成功');
    router.push('/layout/inheritor');
  } catch (error) {
    if (error === 'cancel') {
      log.info('用户取消删除操作', { inheritorId: inheritor.value.id });
    } else {
      log.error('删除失败:', error);
      ElMessage.error('删除失败');
    }
  }
};

// 组件挂载时获取数据
onMounted(async () => {
  log.info('组件挂载，开始初始化数据');
  await getHeritageList();
  await loadInheritorDetail();
  log.info('组件数据初始化完成');
});
</script>

<style scoped>
.inheritor-detail {
  padding: 0;
  height: 100%;
  overflow: hidden;
}

.detail-card {
  height: 100%;
  border-radius: 0;
  margin: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
}

.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: calc(100% - 60px);
  color: #409eff;
}

.loading-container .el-icon {
  margin-right: 10px;
}

.error-message {
  display: flex;
  align-items: center;
  justify-content: center;
  height: calc(100% - 60px);
  color: #f56c6c;
  gap: 10px;
}

.detail-content {
  padding: 20px;
  height: calc(100% - 60px);
  overflow-y: auto;
}

.basic-info {
  display: flex;
  gap: 40px;
  margin-bottom: 40px;
  flex: 1;
  background-color: #f9f9f9;
  padding: 30px;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

.avatar-section {
  text-align: center;
  min-width: 250px;
  padding-right: 30px;
  border-right: 1px solid #e0e0e0;
}

.avatar {
  width: 200px;
  height: 200px;
  border-radius: 8px;
  object-fit: cover;
  margin-bottom: 20px;
  border: 4px solid #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.avatar-section h2 {
  margin: 0 0 15px 0;
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.basic-meta {
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: #666;
  font-size: 14px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
}

.info-section {
  flex: 1;
  padding-left: 30px;
  overflow-x: auto;
}

.info-content {
  display: flex;
  gap: 40px;
  min-width: max-content;
}

.info-column {
  min-width: 300px;
}

.info-item {
  margin-bottom: 20px;
}

.info-label {
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
  display: block;
}

.info-value {
  color: #666;
  line-height: 1.6;
}

.skill-description,
.honor-description {
  line-height: 1.8;
  white-space: pre-wrap;
  font-size: 14px;
}

.action-section {
  display: flex;
  gap: 15px;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

.avatar-upload-container {
  text-align: center;
  padding: 20px;
}

.current-avatar {
  margin-bottom: 20px;
}

.current-avatar p {
  margin-top: 10px;
  font-weight: bold;
}

.uploading {
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #409eff;
}

.uploading .el-icon {
  margin-right: 8px;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .basic-info {
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: 20px;
  }
  
  .avatar-section {
    min-width: auto;
    padding-right: 0;
    border-right: none;
    border-bottom: 1px solid #e0e0e0;
    padding-bottom: 20px;
    margin-bottom: 20px;
  }
  
  .info-section {
    width: 100%;
    padding-left: 0;
  }
  
  .info-content {
    flex-direction: column;
    gap: 20px;
  }
  
  .info-column {
    min-width: auto;
  }
  
  .info-item {
    margin-bottom: 15px;
  }
  
  .info-label {
    margin-bottom: 5px;
  }
  
  .action-section {
    flex-direction: column;
  }
  
  .action-section .el-button {
    width: 100%;
  }
  
  .avatar {
    width: 150px;
    height: 150px;
  }
  
  .avatar-section h2 {
    font-size: 20px;
  }
}
</style>