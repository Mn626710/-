<template>
  <div class="inheritor-activity-management">
    <el-card shadow="hover" class="management-card">
      <template #header>
        <div class="card-header">
          <span>传承人活动管理</span>
          <el-button type="primary" @click="openAddDialog">新增活动</el-button>
        </div>
      </template>
      
      <!-- 搜索区域 -->
      <div class="search-area">
        <el-input
          v-model="searchForm.title"
          placeholder="请输入活动标题"
          clearable
          style="width: 240px"
        >
          <template #append>
            <el-button @click="handleSearch">搜索</el-button>
          </template>
        </el-input>
        <el-select
          v-model="searchForm.inheritorId"
          placeholder="选择传承人"
          clearable
          style="width: 200px; margin-left: 10px"
        >
          <el-option
            v-for="item in inheritorList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
        <el-select
          v-model="searchForm.status"
          placeholder="选择活动状态"
          clearable
          style="width: 150px; margin-left: 10px"
        >
          <el-option label="计划中" value="1" />
          <el-option label="进行中" value="2" />
          <el-option label="已完成" value="3" />
        </el-select>
        <el-button type="default" @click="resetSearch" style="margin-left: 10px">重置</el-button>
      </div>
      
      <!-- 数据表格 -->
      <el-table :data="activityList" style="width: 100%" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="活动标题" />
        <el-table-column prop="inheritorName" label="传承人" />
        <el-table-column prop="activityTime" label="活动时间" width="180" />
        <el-table-column prop="location" label="活动地点" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination" v-if="activityList.length > 0">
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
        <el-form-item label="传承人" prop="inheritorId">
          <el-select v-model="form.inheritorId" placeholder="请选择传承人">
            <el-option
              v-for="item in inheritorList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="活动标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入活动标题" />
        </el-form-item>
        <el-form-item label="活动描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入活动描述"
          />
        </el-form-item>
        <el-form-item label="活动时间" prop="activityTime">
          <el-date-picker
            v-model="form.activityTime"
            type="datetime"
            placeholder="选择活动时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="活动地点" prop="location">
          <el-input v-model="form.location" placeholder="请输入活动地点" />
        </el-form-item>
        <el-form-item label="活动状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择活动状态">
            <el-option label="计划中" value="1" />
            <el-option label="进行中" value="2" />
            <el-option label="已完成" value="3" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from '../utils/axios';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[InheritorActivityManagement] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[InheritorActivityManagement] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[InheritorActivityManagement] ${message}`, error);
  }
};

log.info('组件初始化');

// 定义传承人活动数据类型
interface InheritorActivity {
  id: number;
  inheritorId: number;
  title: string;
  description: string;
  activityTime: string;
  location: string;
  status: number;
  createTime: string;
  inheritorName?: string;
}

// 定义传承人数据类型
interface Inheritor {
  id: number;
  name: string;
}

// 响应式数据
const activityList = ref<InheritorActivity[]>([]);
const inheritorList = ref<Inheritor[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const loading = ref(false);

// 搜索表单
const searchForm = reactive({
  title: '',
  inheritorId: undefined,
  status: undefined
});

// 对话框相关
const dialogVisible = ref(false);
const dialogTitle = ref('新增活动');
const formRef = ref();
const form = reactive<Partial<InheritorActivity>>({
  id: undefined,
  inheritorId: undefined,
  title: '',
  description: '',
  activityTime: '',
  location: '',
  status: 1
});

// 表单验证规则
const rules = reactive({
  inheritorId: [{ required: true, message: '请选择传承人', trigger: 'change' }],
  title: [{ required: true, message: '请输入活动标题', trigger: 'blur' }],
  activityTime: [{ required: true, message: '请选择活动时间', trigger: 'change' }],
  status: [{ required: true, message: '请选择活动状态', trigger: 'change' }]
});

// 获取传承人列表（用于下拉选择）
const getInheritorList = async () => {
  log.info('开始获取传承人列表');
  try {
    const response = await axios.get('/inheritor');
    inheritorList.value = response.data;
    log.info('获取传承人列表成功，共获取到' + inheritorList.value.length + '个传承人');
  } catch (error) {
    log.error('获取传承人列表失败:', error);
    ElMessage.error('获取传承人列表失败');
  }
};

// 获取活动列表
const getActivityList = async () => {
  log.info('开始获取活动列表', { searchParams: { ...searchForm }, currentPage: currentPage.value });
  loading.value = true;
  try {
    let url = '/inheritor/activity';
    
    // 构建搜索参数
    const params: any = {};
    if (searchForm.title) params.title = searchForm.title;
    if (searchForm.inheritorId) params.inheritorId = searchForm.inheritorId;
    if (searchForm.status) params.status = searchForm.status;
    
    log.info('发送获取活动列表请求，URL:', url, 'params:', params);
    const response = await axios.get(url, { params });
    let list = response.data;
    
    // 为每个活动添加传承人名称
    list = list.map((item: InheritorActivity) => {
      const inheritor = inheritorList.value.find(h => h.id === item.inheritorId);
      return {
        ...item,
        inheritorName: inheritor ? inheritor.name : ''
      };
    });
    
    activityList.value = list;
    total.value = list.length;
    log.info('获取活动列表成功，共获取到', { count: total.value });
  } catch (error) {
    log.error('获取活动列表失败:', error);
    ElMessage.error('获取活动列表失败');
  } finally {
    loading.value = false;
    log.info('获取活动列表操作完成');
  }
};

// 获取状态文本
const getStatusText = (status: number) => {
  const statusMap: Record<number, string> = {
    1: '计划中',
    2: '进行中',
    3: '已完成'
  };
  return statusMap[status] || '未知';
};

// 获取状态类型
const getStatusType = (status: number) => {
  const typeMap: Record<number, string> = {
    1: 'info',
    2: 'warning',
    3: 'success'
  };
  return typeMap[status] || 'info';
};

// 搜索
const handleSearch = () => {
  log.info('开始搜索活动', { searchParams: { ...searchForm } });
  currentPage.value = 1;
  getActivityList();
};

// 重置搜索
const resetSearch = () => {
  log.info('重置搜索条件');
  searchForm.title = '';
  searchForm.inheritorId = undefined;
  searchForm.status = undefined;
  currentPage.value = 1;
  getActivityList();
};

// 分页
const handleCurrentChange = (val: number) => {
  log.info('切换分页页码:', val);
  currentPage.value = val;
  // 由于后端没有提供分页接口，这里暂时不做分页逻辑
};

// 打开新增对话框
const openAddDialog = () => {
  log.info('打开新增活动对话框');
  dialogTitle.value = '新增活动';
  form.id = undefined;
  form.inheritorId = undefined;
  form.title = '';
  form.description = '';
  form.activityTime = '';
  form.location = '';
  form.status = 1;
  dialogVisible.value = true;
};

// 打开编辑对话框
const handleEdit = (row: InheritorActivity) => {
  log.info('打开编辑活动对话框', { activityId: row.id, title: row.title });
  dialogTitle.value = '编辑活动';
  Object.assign(form, row);
  dialogVisible.value = true;
};

// 提交表单
const handleSubmit = async () => {
  log.info('开始提交活动表单', { isEdit: !!form.id, activityId: form.id });
  if (!formRef.value) return;
  
  try {
    log.info('执行表单验证');
    await formRef.value.validate();
    log.info('表单验证通过');
    
    if (form.id) {
      // 更新
      log.info('执行更新操作，活动ID:', form.id);
      await axios.put(`/inheritor/activity/${form.id}`, form);
      log.info('活动更新成功，ID:', form.id);
      ElMessage.success('更新成功');
      dialogVisible.value = false;
    } else {
      // 新增
      log.info('执行新增操作', { title: form.title });
      await axios.post('/inheritor/activity', form);
      log.info('活动新增成功', { title: form.title });
      ElMessage.success('新增成功');
      // 新增成功后清空表单数据
      form.inheritorId = undefined;
      form.title = '';
      form.description = '';
      form.activityTime = '';
      form.location = '';
      form.status = 1;
      // 清空表单验证状态
      if (formRef.value) {
        formRef.value.resetFields();
      }
    }
    
    log.info('重新加载活动列表');
    getActivityList();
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
  log.info('开始删除活动', { activityId: id });
  try {
    log.info('显示删除确认对话框', { activityId: id });
    await ElMessageBox.confirm(
      '确定要删除该活动吗？',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    
    log.info('用户确认删除，执行删除操作', { activityId: id });
    await axios.delete(`/inheritor/activity/${id}`);
    log.info('活动删除成功', { activityId: id });
    ElMessage.success('删除成功');
    log.info('重新加载活动列表');
    getActivityList();
  } catch (error) {
    if (error === 'cancel') {
      log.info('用户取消删除操作', { activityId: id });
    } else {
      log.error('删除失败:', error);
      ElMessage.error('删除失败');
    }
  }
};

// 组件挂载时获取数据
onMounted(async () => {
  log.info('组件挂载，开始初始化数据');
  await getInheritorList();
  await getActivityList();
  log.info('组件数据初始化完成');
});
</script>

<style scoped>
.inheritor-activity-management {
  padding: 0;
  height: 100%;
  overflow: hidden;
}

.management-card {
  height: 100%;
  border-radius: 0;
  margin: 0;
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