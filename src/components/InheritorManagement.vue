<template>
  <div class="inheritor-management">
    <el-card shadow="hover" class="management-card">
      <template #header>
        <div class="card-header">
          <span>传承人管理</span>
          <el-button type="primary" @click="openAddDialog">新增传承人</el-button>
        </div>
      </template>
      
      <!-- 搜索区域 -->
      <div class="search-area">
        <el-input
          v-model="searchForm.name"
          placeholder="请输入传承人姓名"
          clearable
          style="width: 240px"
        >
          <template #append>
            <el-button @click="handleSearch">搜索</el-button>
          </template>
        </el-input>
        <el-select
          v-model="searchForm.heritageId"
          placeholder="选择非遗项目"
          clearable
          style="width: 200px; margin-left: 10px"
        >
          <el-option
            v-for="item in heritageList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
        <el-button type="default" @click="resetSearch" style="margin-left: 10px">重置</el-button>
      </div>
      
      <!-- 数据表格 -->
      <el-table :data="inheritorList" style="width: 100%" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="头像" width="100">
          <template #default="scope">
            <img
              :src="getAvatarUrl(scope.row.id)"
              alt="头像"
              style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;"
              @error="handleAvatarError($event, scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="name" label="姓名" />
        <el-table-column prop="gender" label="性别" width="80" />
        <el-table-column prop="birthYear" label="出生年份" width="100" />
        <el-table-column prop="heritageName" label="所属项目" />
        <el-table-column prop="skill" label="技艺描述" show-overflow-tooltip />
        <el-table-column prop="honor" label="荣誉称号" show-overflow-tooltip />
        <el-table-column prop="contact" label="联系方式" />
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="viewDetail(scope.row)">查看详情</el-button>
            <el-button type="success" link @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="warning" link @click="openAvatarUploadDialog(scope.row)">上传头像</el-button>
            <el-button type="danger" link @click="handleDelete(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination" v-if="inheritorList.length > 0">
        <el-pagination
          layout="prev, pager, next"
          :total="total"
          :page-size="pageSize"
          :current-page="currentPage"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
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
        <el-form-item label="头像">
          <div class="avatar-upload-section">
            <div class="current-avatar-preview" v-if="form.avatarUrl">
              <img
                :src="form.avatarUrl"
                alt="头像预览"
                style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover;"
              />
            </div>
            <el-upload
              class="avatar-uploader"
              action=""
              :on-change="handleFormAvatarChange"
              :show-file-list="false"
              accept="image/*"
              :auto-upload="false"
              ref="formUploadRef"
            >
              <template #trigger>
                <el-button type="primary">{{ form.avatarUrl ? '更换头像' : '上传头像' }}</el-button>
              </template>
              <template #tip>
                <div class="el-upload__tip">
                  请选择JPG、PNG格式的图片文件
                </div>
              </template>
            </el-upload>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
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
        <div class="current-avatar" v-if="currentInheritor">
          <img
            :src="getAvatarUrl(currentInheritor.id)"
            alt="当前头像"
            style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover;"
            @error="handleAvatarError($event, currentInheritor)"
          />
          <p>{{ currentInheritor.name }}</p>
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
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Loading } from '@element-plus/icons-vue';
import axios from '../utils/axios';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[InheritorManagement] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[InheritorManagement] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[InheritorManagement] ${message}`, error);
  }
};

log.info('组件初始化');

const router = useRouter();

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
  avatar?: string;
  avatarUrl?: string;
  // 后端字段（用于映射）
  heritage_id?: number;
  birth_year?: number;
}

// 定义非遗项目数据类型
interface Heritage {
  id: number;
  name: string;
}

// 响应式数据
const inheritorList = ref<Inheritor[]>([]);
const heritageList = ref<Heritage[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const loading = ref(false);

// 搜索表单
const searchForm = reactive({
  name: '',
  heritageId: undefined
});

// 对话框相关
const dialogVisible = ref(false);
const dialogTitle = ref('新增传承人');
const formRef = ref();
const form = reactive<Partial<Inheritor>>({
  id: undefined,
  name: '',
  gender: '',
  birthYear: undefined,
  heritageId: undefined,
  skill: '',
  honor: '',
  contact: '',
  avatarUrl: undefined
});

// 头像上传相关
const avatarDialogVisible = ref(false);
const currentInheritor = ref<Inheritor | null>(null);
const uploadRef = ref();
const uploading = ref(false);
let avatarFile: File | null = null;

// 表单头像上传相关
const formUploadRef = ref();
let formAvatarFile: File | null = null;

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

// 获取非遗项目列表（用于下拉选择）
const getHeritageList = async () => {
  log.info('开始获取非遗项目列表');
  try {
    const response = await axios.get('/heritage');
    heritageList.value = Array.isArray(response.data) ? response.data : [];
    log.info('获取非遗项目列表成功，共获取到' + heritageList.value.length + '个项目');
  } catch (error) {
    log.error('获取非遗项目列表失败:', error);
    heritageList.value = [];
    ElMessage.error('获取非遗项目列表失败');
  }
};

// 获取传承人列表
const getInheritorList = async () => {
  log.info('开始获取传承人列表', { searchParams: { ...searchForm }, currentPage: currentPage.value });
  loading.value = true;
  try {
    let url = '/admin/inheritor';
    
    // 如果有搜索条件
    if (searchForm.heritageId) {
      url = `/admin/inheritor/heritage/${searchForm.heritageId}`;
      log.info('按非遗项目筛选，项目ID:', searchForm.heritageId);
    }
    
    log.info('发送获取传承人列表请求，URL:', url);
    const response = await axios.get(url);
    let list = response.data || [];
    
    // 确保list是数组
    if (!Array.isArray(list)) {
      log.warn('后端返回的数据不是数组，设置为空数组');
      list = [];
    }
    
    // 如果有姓名搜索条件
    if (searchForm.name) {
      log.info('按姓名搜索:', searchForm.name);
      list = list.filter((item: any) => 
        item.name && item.name.includes(searchForm.name)
      );
    }
    
    // 为每个传承人添加所属项目名称并确保字段类型正确
    list = list.map((item: any) => {
      const heritageId = item.heritageId || item.heritage_id || 0;
      const heritage = heritageList.value.find(h => h.id === heritageId);
      return {
        id: item.id,
        name: item.name || '',
        gender: item.gender || '',
        birthYear: item.birthYear || item.birth_year || 0,
        heritageId: heritageId,
        heritageName: heritage ? heritage.name : '',
        skill: item.skill || '',
        honor: item.honor || '',
        contact: item.contact || ''
      };
    });
    
    inheritorList.value = list;
    total.value = list.length;
    log.info('获取传承人列表成功，共获取到', { count: total.value, list });
  } catch (error) {
    log.error('获取传承人列表失败:', error);
    ElMessage.error('获取传承人列表失败');
    // 发生错误时设置为空数组，避免显示错误
    inheritorList.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
    log.info('获取传承人列表操作完成');
  }
};

// 获取头像URL
const getAvatarUrl = (id: number) => {
  return `/api/admin/inheritor/avatar/${id}?t=${Date.now()}`;
};

// 处理头像加载失败
const handleAvatarError = (event: Event, row: Inheritor) => {
  const target = event.target as HTMLImageElement;
  target.onerror = null;
  target.src = `data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23e0e0e0'/%3E%3Ctext x='20' y='25' font-size='20' text-anchor='middle' fill='%23666'%3E?%3C/text%3E%3C/svg%3E`;
};

// 查看详情
const viewDetail = (row: Inheritor) => {
  log.info('查看传承人详情', { inheritorId: row.id, inheritorName: row.name });
  router.push(`/layout/inheritor/${row.id}`);
};

// 搜索
const handleSearch = () => {
  log.info('开始搜索传承人', { searchParams: { ...searchForm } });
  currentPage.value = 1;
  getInheritorList();
};

// 重置搜索
const resetSearch = () => {
  log.info('重置搜索条件');
  searchForm.name = '';
  searchForm.heritageId = undefined;
  currentPage.value = 1;
  getInheritorList();
};

// 分页
const handleCurrentChange = (val: number) => {
  log.info('切换分页页码:', val);
  currentPage.value = val;
  // 由于后端没有提供分页接口，这里暂时不做分页逻辑
};

// 打开新增对话框
const openAddDialog = () => {
  log.info('打开新增传承人对话框');
  dialogTitle.value = '新增传承人';
  form.id = undefined;
  form.name = '';
  form.gender = '';
  form.birthYear = undefined;
  form.heritageId = undefined;
  form.skill = '';
  form.honor = '';
  form.contact = '';
  form.avatarUrl = undefined;
  formAvatarFile = null;
  dialogVisible.value = true;
};

// 打开编辑对话框
const handleEdit = (row: Inheritor) => {
  log.info('打开编辑传承人对话框', { inheritorId: row.id, inheritorName: row.name });
  dialogTitle.value = '编辑传承人';
  // 确保表单数据使用正确的字段名
  form.id = row.id;
  form.name = row.name;
  form.gender = row.gender;
  form.birthYear = row.birthYear;
  form.heritageId = row.heritageId;
  form.skill = row.skill;
  form.honor = row.honor;
  form.contact = row.contact;
  // 设置头像预览URL
  if (row.id) {
    form.avatarUrl = getAvatarUrl(row.id);
  } else {
    form.avatarUrl = undefined;
  }
  formAvatarFile = null;
  dialogVisible.value = true;
};

// 处理表单头像选择
const handleFormAvatarChange = (file: any, fileList: any[]) => {
  log.info('选择表单头像文件', { filename: file.name, fileListLength: fileList.length });
  formAvatarFile = file.raw;
  // 生成预览URL
  const reader = new FileReader();
  reader.onload = (e) => {
    form.avatarUrl = e.target?.result as string;
  };
  reader.readAsDataURL(file.raw);
  // 显示选择成功的提示
  ElMessage.success('已选择图片：' + file.name);
};

// 打开头像上传对话框
const openAvatarUploadDialog = (row: Inheritor) => {
  log.info('打开头像上传对话框', { inheritorId: row.id, inheritorName: row.name });
  currentInheritor.value = row;
  avatarFile = null;
  avatarDialogVisible.value = true;
};

// 处理头像选择
const handleAvatarChange = (file: any, fileList: any[]) => {
  log.info('选择头像文件', { filename: file.name, fileListLength: fileList.length });
  avatarFile = file.raw;
  // 显示选择成功的提示
  ElMessage.success('已选择图片：' + file.name);
};

// 提交头像上传
const submitAvatarUpload = async () => {
  if (!currentInheritor.value) {
    ElMessage.error('请选择传承人');
    return;
  }
  if (!avatarFile) {
    ElMessage.error('请选择图片文件');
    return;
  }
  
  log.info('开始上传头像', { inheritorId: currentInheritor.value.id, filename: avatarFile.name });
  uploading.value = true;
  
  try {
    const formData = new FormData();
    formData.append('file', avatarFile);
    
    const response = await axios.post(`/admin/inheritor/avatar/${currentInheritor.value.id}`, formData);
    
    log.info('头像上传成功', { inheritorId: currentInheritor.value.id });
    ElMessage.success('头像上传成功');
    avatarDialogVisible.value = false;
    // 重新加载传承人列表
    getInheritorList();
  } catch (error) {
    log.error('头像上传失败:', error);
    ElMessage.error('头像上传失败');
  } finally {
    uploading.value = false;
  }
};

// 提交表单
const handleSubmit = async () => {
  log.info('开始提交传承人表单', { isEdit: !!form.id, inheritorId: form.id, hasAvatar: !!formAvatarFile });
  if (!formRef.value) return;
  
  try {
    log.info('执行表单验证');
    await formRef.value.validate();
    log.info('表单验证通过');
    
    let inheritorId = form.id;
    
    // 构建后端API所需的数据结构
    const submitData = {
      name: form.name,
      gender: form.gender,
      birth_year: form.birthYear,
      heritage_id: form.heritageId,
      skill: form.skill,
      honor: form.honor,
      contact: form.contact
    };
    
    if (form.id) {
      // 更新
      log.info('执行更新操作，传承人ID:', form.id);
      await axios.put(`/admin/inheritor/${form.id}`, submitData);
      log.info('传承人更新成功，ID:', form.id);
      ElMessage.success('更新成功');
      
      // 如果有头像文件，上传头像
      if (formAvatarFile) {
        log.info('上传头像文件，传承人ID:', form.id);
        const formData = new FormData();
        formData.append('file', formAvatarFile);
        await axios.post(`/admin/inheritor/avatar/${form.id}`, formData);
        log.info('头像上传成功，传承人ID:', form.id);
        ElMessage.success('头像上传成功');
      }
      
      dialogVisible.value = false;
    } else {
      // 新增
      log.info('执行新增操作', { inheritorName: form.name });
      await axios.post('/admin/inheritor', submitData);
      log.info('传承人新增成功', { inheritorName: form.name });
      
      // 重新加载传承人列表，获取新的传承人ID
      await getInheritorList();
      
      // 查找刚刚新增的传承人（假设是列表中的最后一个）
      const newInheritor = inheritorList.value[inheritorList.value.length - 1];
      if (newInheritor && formAvatarFile) {
        log.info('上传头像文件，传承人ID:', newInheritor.id);
        const formData = new FormData();
        formData.append('file', formAvatarFile);
        await axios.post(`/admin/inheritor/avatar/${newInheritor.id}`, formData);
        log.info('头像上传成功，传承人ID:', newInheritor.id);
        ElMessage.success('头像上传成功');
        // 再次加载列表，更新头像显示
        await getInheritorList();
      }
      
      ElMessage.success('新增成功');
      // 新增成功后清空表单数据
      form.name = '';
      form.gender = '';
      form.birthYear = undefined;
      form.heritageId = undefined;
      form.skill = '';
      form.honor = '';
      form.contact = '';
      form.avatarUrl = undefined;
      formAvatarFile = null;
      // 清空表单验证状态
      if (formRef.value) {
        formRef.value.resetFields();
      }
    }
    
    log.info('重新加载传承人列表');
    getInheritorList();
  } catch (error) {
    if (error !== false) { // 排除验证失败的情况
      log.error('提交失败:', error);
    } else {
      log.warn('表单验证失败');
    }
    ElMessage.error('操作失败，请重试');
  }
};

// 删除
const handleDelete = async (id: number) => {
  log.info('开始删除传承人', { inheritorId: id });
  try {
    log.info('显示删除确认对话框', { inheritorId: id });
    await ElMessageBox.confirm(
      '确定要删除该传承人吗？',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    
    log.info('用户确认删除，执行删除操作', { inheritorId: id });
    await axios.delete(`/admin/inheritor/${id}`);
    log.info('传承人删除成功', { inheritorId: id });
    ElMessage.success('删除成功');
    log.info('重新加载传承人列表');
    getInheritorList();
  } catch (error) {
    if (error === 'cancel') {
      log.info('用户取消删除操作', { inheritorId: id });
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
  await getInheritorList();
  log.info('组件数据初始化完成');
});
</script>

<style scoped>
.inheritor-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-area {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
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

/* 头像上传部分样式 */
.avatar-upload-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.current-avatar-preview {
  margin-bottom: 10px;
}

.avatar-uploader {
  flex-shrink: 0;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .search-area {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-area .el-input,
  .search-area .el-select {
    width: 100%;
    margin-left: 0 !important;
  }
}
</style>