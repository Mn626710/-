<template>
  <div class="exhibition-management">
    <div class="header-section">
      <h2>非遗展览管理</h2>
      <el-button type="primary" @click="openAddDialog">新增展览</el-button>
      <el-tag v-if="usingMockData" type="warning">当前使用模拟数据</el-tag>
    </div>
    
    <!-- 新增展览对话框 -->
    <el-dialog
      v-model="addDialogVisible"
      title="新增非遗展览"
      width="800px"
    >
      <el-form :model="addForm" :rules="rules" ref="addFormRef" label-width="120px">
        <el-form-item label="展览标题" prop="title">
          <el-input v-model="addForm.title" placeholder="请输入展览标题" />
        </el-form-item>
        
        <el-form-item label="展览描述" prop="description">
          <el-input
            v-model="addForm.description"
            type="textarea"
            placeholder="请输入展览描述"
            :rows="4"
          />
        </el-form-item>
        
        <el-form-item label="展览图片">
          <el-upload
            v-model="addForm.imageFile"
            :auto-upload="false"
            :on-change="handleImageChange"
            list-type="picture-card"
            accept="image/*"
            :limit="1"
          >
            <el-icon><Plus /></el-icon>
            <template #file="{ file }">
              <el-image
                :src="file.url"
                :fit="'cover'"
                style="width: 100%; height: 100%"
              />
              <div class="el-upload-list__item-actions">
                <span
                  class="el-upload-list__item-preview"
                  @click="handlePictureCardPreview(file)"
                >
                  <el-icon><ZoomIn /></el-icon>
                </span>
                <span
                  v-if="!disabled"
                  class="el-upload-list__item-delete"
                  @click="handleRemove"
                >
                  <el-icon><Delete /></el-icon>
                </span>
              </div>
            </template>
          </el-upload>
          <el-dialog v-model="previewImageVisible">
            <img w-full :src="previewImageUrl" alt="Preview Image" />
          </el-dialog>
        </el-form-item>
        
        <el-form-item label="展览地点" prop="location">
          <el-input v-model="addForm.location" placeholder="请输入展览地点" />
        </el-form-item>
        
        <el-form-item label="展览时间">
          <div style="display: flex; gap: 16px;">
            <el-form-item prop="startDate" label-width="0" style="margin-bottom: 0;">
              <el-date-picker
                v-model="addForm.startDate"
                type="date"
                placeholder="开始日期"
                style="width: 200px"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <span style="line-height: 40px;">至</span>
            <el-form-item prop="endDate" label-width="0" style="margin-bottom: 0;">
              <el-date-picker
                v-model="addForm.endDate"
                type="date"
                placeholder="结束日期"
                style="width: 200px"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </div>
        </el-form-item>
        
        <el-form-item label="报名时间">
          <div style="display: flex; gap: 16px;">
            <el-form-item prop="registrationStartDate" label-width="0" style="margin-bottom: 0;">
              <el-date-picker
                v-model="addForm.registrationStartDate"
                type="date"
                placeholder="开始日期"
                style="width: 200px"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <span style="line-height: 40px;">至</span>
            <el-form-item prop="registrationEndDate" label-width="0" style="margin-bottom: 0;">
              <el-date-picker
                v-model="addForm.registrationEndDate"
                type="date"
                placeholder="结束日期"
                style="width: 200px"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </div>
        </el-form-item>
        
        <el-form-item label="最大参与人数" prop="maxParticipants">
          <el-input-number
            v-model="addForm.maxParticipants"
            :min="1"
            :max="10000"
            placeholder="请输入最大参与人数"
          />
        </el-form-item>
        
        <el-form-item label="展览状态" prop="status">
          <el-select v-model="addForm.status" placeholder="请选择展览状态">
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已结束" value="ended" />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="resetForm">重置</el-button>
          <el-button type="primary" @click="addExhibition">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 编辑展览对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑非遗展览"
      width="800px"
    >
      <el-form :model="editForm" :rules="rules" ref="editFormRef" label-width="120px">
        <el-form-item label="展览标题" prop="title">
          <el-input v-model="editForm.title" placeholder="请输入展览标题" />
        </el-form-item>
        
        <el-form-item label="展览描述" prop="description">
          <el-input
            v-model="editForm.description"
            type="textarea"
            placeholder="请输入展览描述"
            :rows="4"
          />
        </el-form-item>
        
        <el-form-item label="展览图片">
          <el-upload
            v-model="editForm.imageFile"
            :auto-upload="false"
            :on-change="handleEditImageChange"
            list-type="picture-card"
            accept="image/*"
            :limit="1"
          >
            <template #default>
              <el-image
                v-if="editForm.image"
                :src="editForm.image"
                fit="cover"
                style="width: 100%; height: 100%"
              />
              <el-icon v-else><Plus /></el-icon>
            </template>
            <template #file="{ file }">
              <el-image
                :src="file.url"
                :fit="'cover'"
                style="width: 100%; height: 100%"
              />
              <div class="el-upload-list__item-actions">
                <span
                  class="el-upload-list__item-preview"
                  @click="handlePictureCardPreview(file)"
                >
                  <el-icon><ZoomIn /></el-icon>
                </span>
                <span
                  v-if="!disabled"
                  class="el-upload-list__item-delete"
                  @click="handleEditRemove"
                >
                  <el-icon><Delete /></el-icon>
                </span>
              </div>
            </template>
          </el-upload>
          <el-dialog v-model="previewImageVisible">
            <img w-full :src="previewImageUrl" alt="Preview Image" />
          </el-dialog>
        </el-form-item>
        
        <el-form-item label="展览地点" prop="location">
          <el-input v-model="editForm.location" placeholder="请输入展览地点" />
        </el-form-item>
        
        <el-form-item label="展览时间">
          <div style="display: flex; gap: 16px;">
            <el-form-item prop="startDate" label-width="0" style="margin-bottom: 0;">
              <el-date-picker
                v-model="editForm.startDate"
                type="date"
                placeholder="开始日期"
                style="width: 200px"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <span style="line-height: 40px;">至</span>
            <el-form-item prop="endDate" label-width="0" style="margin-bottom: 0;">
              <el-date-picker
                v-model="editForm.endDate"
                type="date"
                placeholder="结束日期"
                style="width: 200px"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </div>
        </el-form-item>
        
        <el-form-item label="报名时间">
          <div style="display: flex; gap: 16px;">
            <el-form-item prop="registrationStartDate" label-width="0" style="margin-bottom: 0;">
              <el-date-picker
                v-model="editForm.registrationStartDate"
                type="date"
                placeholder="开始日期"
                style="width: 200px"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
            <span style="line-height: 40px;">至</span>
            <el-form-item prop="registrationEndDate" label-width="0" style="margin-bottom: 0;">
              <el-date-picker
                v-model="editForm.registrationEndDate"
                type="date"
                placeholder="结束日期"
                style="width: 200px"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </div>
        </el-form-item>
        
        <el-form-item label="最大参与人数" prop="maxParticipants">
          <el-input-number
            v-model="editForm.maxParticipants"
            :min="1"
            :max="10000"
            placeholder="请输入最大参与人数"
          />
        </el-form-item>
        
        <el-form-item label="展览状态" prop="status">
          <el-select v-model="editForm.status" placeholder="请选择展览状态">
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已结束" value="ended" />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="resetEditForm">重置</el-button>
          <el-button type="primary" @click="editExhibition">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 展览列表 -->
    <el-table :data="exhibitions" style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column label="展览图片" width="120">
        <template #default="scope">
          <el-image
            v-if="scope.row.image"
            :src="`data:image/jpeg;base64,${scope.row.image}`"
            :preview-src-list="[`data:image/jpeg;base64,${scope.row.image}`]"
            style="width: 100px; height: 70px; object-fit: cover; cursor: pointer;"
          />
          <el-empty v-else description="暂无图片" style="width: 100px; height: 70px;" />
        </template>
      </el-table-column>
      <el-table-column prop="title" label="展览标题" min-width="180" />
      <el-table-column prop="location" label="展览地点" min-width="120" />
      <el-table-column prop="startDate" label="开始日期" width="120" />
      <el-table-column prop="endDate" label="结束日期" width="120" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="getStatusType(scope.row.status)">
            {{ getStatusText(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="maxParticipants" label="最大人数" width="100" />
      <el-table-column prop="registeredCount" label="已报名" width="100" />
      <el-table-column prop="viewers" label="参观人数" width="100" />
      <el-table-column label="操作" width="250" fixed="right">
        <template #default="scope">
          <el-button
            size="small"
            type="primary"
            @click="openEditDialog(scope.row)"
          >
            编辑
          </el-button>
          <el-button
            v-if="scope.row.status === 'pending'"
            size="small"
            type="success"
            @click="approveExhibition(scope.row)"
          >
            审核通过
          </el-button>
          <el-button
            v-if="scope.row.status === 'pending'"
            size="small"
            type="danger"
            @click="rejectExhibition(scope.row)"
          >
            拒绝
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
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
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, type Ref } from 'vue';
import { ElMessage, ElForm } from 'element-plus';
import { Plus, ZoomIn, Delete } from '@element-plus/icons-vue';
import axios from '../utils/axios';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.info(`[HeritageExhibitionManagement] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[HeritageExhibitionManagement] ${message}`, error);
  }
};

log.info('组件初始化');

// 定义展览数据类型接口
interface HeritageExhibition {
  id: number;
  image: string; // Base64编码的图片
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  viewers: number;
  status: string;
  maxParticipants: number;
  registeredCount: number;
  registrationStartDate?: string;
  registrationEndDate?: string;
  description?: string;
}

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'draft': '草稿',
    'pending': '待审核',
    'published': '已发布',
    'ended': '已结束'
  };
  return statusMap[status] || status;
};

// 获取状态标签类型
const getStatusType = (status: string) => {
  const typeMap: Record<string, any> = {
    'draft': 'warning',
    'pending': 'info',
    'published': 'success',
    'ended': 'info'
  };
  return typeMap[status] || 'info';
};

// 响应式数据
const exhibitions = ref<HeritageExhibition[]>([]);
const loading = ref(false);
const usingMockData = ref(false);
const addDialogVisible = ref(false);
const previewImageVisible = ref(false);
const previewImageUrl = ref('');
const addFormRef = ref<InstanceType<typeof ElForm> | null>(null);
const disabled = ref(false);

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
});

// 新增展览表单数据
const addForm = reactive({
  title: '',
  description: '',
  imageFile: null as any,
  image: '' as string,
  location: '',
  startDate: '',
  endDate: '',
  registrationStartDate: '',
  registrationEndDate: '',
  maxParticipants: null as number | null,
  status: 'draft'
});

// 编辑展览对话框可见性
const editDialogVisible = ref(false);
// 编辑展览表单数据
const editForm = reactive({
  id: null as number | null,
  title: '',
  description: '',
  imageFile: null as any,
  image: '' as string,
  location: '',
  startDate: '',
  endDate: '',
  registrationStartDate: '',
  registrationEndDate: '',
  maxParticipants: null as number | null,
  status: 'draft'
});
// 编辑表单引用
const editFormRef = ref<InstanceType<typeof ElForm> | null>(null);

// 表单验证规则
const rules = reactive({
  title: [
    { required: true, message: '请输入展览标题', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  location: [
    { required: true, message: '请输入展览地点', trigger: 'blur' }
  ],
  startDate: [
    { required: true, message: '请选择开始日期', trigger: 'change' }
  ],
  endDate: [
    { required: true, message: '请选择结束日期', trigger: 'change' }
  ]
});

// 打开新增展览对话框
const openAddDialog = () => {
  addDialogVisible.value = true;
};

// 关闭新增展览对话框
const closeAddDialog = () => {
  addDialogVisible.value = false;
  resetForm();
};

// 重置表单
const resetForm = () => {
  if (addFormRef.value) {
    addFormRef.value.resetFields();
  }
  Object.assign(addForm, {
    title: '',
    description: '',
    imageFile: null,
    image: null,
    location: '',
    startDate: '',
    endDate: '',
    registrationStartDate: '',
    registrationEndDate: '',
    maxParticipants: null,
    status: 'draft'
  });
};

// 打开编辑展览对话框
const openEditDialog = (exhibition: HeritageExhibition) => {
  log.info('打开编辑展览对话框', { exhibitionId: exhibition.id, exhibitionTitle: exhibition.title });
  
  // 填充编辑表单数据
  editForm.id = exhibition.id;
  editForm.title = exhibition.title;
  editForm.description = exhibition.description || '';
  editForm.image = exhibition.image || '';
  editForm.location = exhibition.location;
  editForm.startDate = exhibition.startDate;
  editForm.endDate = exhibition.endDate;
  editForm.registrationStartDate = exhibition.registrationStartDate || '';
  editForm.registrationEndDate = exhibition.registrationEndDate || '';
  editForm.maxParticipants = exhibition.maxParticipants;
  editForm.status = exhibition.status;
  editForm.imageFile = null;
  
  editDialogVisible.value = true;
};

// 编辑表单图片上传处理
const handleEditImageChange = (file: any) => {
  editForm.imageFile = file;
  // 读取文件为base64，用于预览
  const reader = new FileReader();
  reader.onload = (e) => {
    if (e.target?.result) {
      editForm.image = e.target.result as string;
    }
  };
  reader.readAsDataURL(file.raw);
};

// 编辑表单移除图片
const handleEditRemove = () => {
  editForm.imageFile = null;
  editForm.image = '';
};

// 重置编辑表单
const resetEditForm = () => {
  if (editFormRef.value) {
    editFormRef.value.resetFields();
  }
  Object.assign(editForm, {
    id: null,
    title: '',
    description: '',
    imageFile: null,
    image: '',
    location: '',
    startDate: '',
    endDate: '',
    registrationStartDate: '',
    registrationEndDate: '',
    maxParticipants: null,
    status: 'draft'
  });
};

// 图片上传处理
const handleImageChange = (file: any) => {
  addForm.imageFile = file;
  // 读取文件为base64，用于预览
  const reader = new FileReader();
  reader.onload = (e) => {
    if (e.target?.result) {
      addForm.image = e.target.result as string;
    }
  };
  reader.readAsDataURL(file.raw);
};

// 图片预览
const handlePictureCardPreview = (file: any) => {
  previewImageUrl.value = file.url;
  previewImageVisible.value = true;
};

// 移除图片
const handleRemove = () => {
  addForm.imageFile = null;
  addForm.image = '';
};

// 新增展览
const addExhibition = async () => {
  if (!addFormRef.value) return;
  
  try {
    await addFormRef.value.validate();
    loading.value = true;
    
    // 创建FormData对象
    const formData = new FormData();
    formData.append('title', addForm.title);
    formData.append('description', addForm.description || '');
    formData.append('location', addForm.location);
    formData.append('startDate', addForm.startDate);
    formData.append('endDate', addForm.endDate);
    formData.append('status', addForm.status);
    
    if (addForm.imageFile && addForm.imageFile.raw) {
      formData.append('file', addForm.imageFile.raw);
    }
    
    if (addForm.registrationStartDate) {
      formData.append('registrationStartDate', addForm.registrationStartDate);
    }
    
    if (addForm.registrationEndDate) {
      formData.append('registrationEndDate', addForm.registrationEndDate);
    }
    
    if (addForm.maxParticipants !== null) {
      formData.append('maxParticipants', String(addForm.maxParticipants));
    }
    
    // 调用后端API
    const response = await axios.post('/exhibition', formData);
    
    ElMessage.success('新增展览成功');
    addDialogVisible.value = false;
    resetForm();
    await fetchExhibitions(); // 刷新展览列表
  } catch (error: any) {
    log.error('新增展览失败', error);
    ElMessage.error(error.message || '新增展览失败');
  } finally {
    loading.value = false;
  }
};

// 编辑展览
const editExhibition = async () => {
  if (!editFormRef.value || !editForm.id) return;
  
  try {
    await editFormRef.value.validate();
    loading.value = true;
    
    // 创建FormData对象
    const formData = new FormData();
    formData.append('title', editForm.title);
    formData.append('description', editForm.description || '');
    formData.append('location', editForm.location);
    formData.append('startDate', editForm.startDate);
    formData.append('endDate', editForm.endDate);
    formData.append('status', editForm.status);
    
    if (editForm.imageFile && editForm.imageFile.raw) {
      formData.append('file', editForm.imageFile.raw);
    }
    
    if (editForm.registrationStartDate) {
      formData.append('registrationStartDate', editForm.registrationStartDate);
    }
    
    if (editForm.registrationEndDate) {
      formData.append('registrationEndDate', editForm.registrationEndDate);
    }
    
    if (editForm.maxParticipants !== null) {
      formData.append('maxParticipants', String(editForm.maxParticipants));
    }
    
    // 调用后端API
    const response = await axios.put(`/exhibition/${editForm.id}`, formData);
    
    ElMessage.success('编辑展览成功');
    editDialogVisible.value = false;
    resetEditForm();
    await fetchExhibitions(); // 刷新展览列表
  } catch (error: any) {
    log.error('编辑展览失败', error);
    ElMessage.error(error.message || '编辑展览失败');
  } finally {
    loading.value = false;
  }
};

// 获取所有展览
const fetchExhibitions = async () => {
  log.info('开始获取展览列表');
  loading.value = true;
  try { 
    const response = await axios.get('/exhibition');

    exhibitions.value = response.data;
    pagination.total = exhibitions.value.length;
    usingMockData.value = false;
    log.info('成功获取展览列表', { count: exhibitions.value.length });
  } catch (error) {
    log.error('获取展览列表失败', { error });
    ElMessage.error('加载数据失败，请检查网络连接');
  } finally {
    loading.value = false;
    log.info('获取展览列表完成');
  }
};

// 审核通过展览
const approveExhibition = async (exhibition: HeritageExhibition) => {
  log.info('审核通过展览', { exhibitionId: exhibition.id, exhibitionTitle: exhibition.title });
  try {
    await axios.put(`/exhibition/${exhibition.id}/status`, { status: 'published' });
    ElMessage.success('审核通过成功');
    await fetchExhibitions(); // 刷新展览列表
  } catch (error) {
    log.error('审核通过失败', error);
    ElMessage.error('审核通过失败');
  }
};

// 拒绝展览
const rejectExhibition = async (exhibition: HeritageExhibition) => {
  log.info('拒绝展览', { exhibitionId: exhibition.id, exhibitionTitle: exhibition.title });
  try {
    await axios.put(`/exhibition/${exhibition.id}/status`, { status: 'draft' });
    ElMessage.success('拒绝成功');
    await fetchExhibitions(); // 刷新展览列表
  } catch (error) {
    log.error('拒绝失败', error);
    ElMessage.error('拒绝失败');
  }
};

// 分页处理
const handleSizeChange = (size: number) => {
  log.info('变更每页显示条数', { pageSize: size });
  pagination.pageSize = size;
  fetchExhibitions();
};

const handleCurrentChange = (current: number) => {
  log.info('变更当前页码', { currentPage: current });
  pagination.currentPage = current;
  fetchExhibitions();
};

// 组件挂载
onMounted(async () => {
  log.info('组件挂载，开始获取展览列表');
  await fetchExhibitions();
});
</script>

<style scoped>
.exhibition-management { padding: 20px; }
.header-section { display: flex; justify-content: space-between; margin-bottom: 20px; }
.pagination { margin-top: 20px; text-align: right; }
</style>