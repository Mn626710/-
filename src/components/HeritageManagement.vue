<template>
  <div class="heritage-management">
    <el-card shadow="hover" class="management-card">
      <template #header>
        <div class="card-header">
          <span>非遗项目管理</span>
          <el-button type="primary" @click="openAddDialog">新增项目</el-button>
        </div>
      </template>
      
      <!-- 搜索区域 -->
      <div class="search-area">
        <el-input
          v-model="searchForm.name"
          placeholder="请输入项目名称"
          clearable
          style="width: 240px"
        >
          <template #append>
            <el-button @click="handleSearch">搜索</el-button>
          </template>
        </el-input>
        <el-button type="default" @click="resetSearch" style="margin-left: 10px">重置</el-button>
      </div>
      
      <!-- 数据表格 -->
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
            <el-switch
              v-model="scope.row.state"
              :active-value="1"
              :inactive-value="0"
              @change="handleStateChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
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
        <el-form-item label="项目名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入项目名称" />
        </el-form-item>
        <el-form-item label="项目类别" prop="category">
          <el-input v-model="form.category" placeholder="请输入项目类别" />
        </el-form-item>
        <el-form-item label="项目级别" prop="level">
          <el-input v-model="form.level" placeholder="请输入项目级别" />
        </el-form-item>
        <el-form-item label="申报地区" prop="region">
          <el-input v-model="form.region" placeholder="请输入申报地区" />
        </el-form-item>
        <el-form-item label="项目描述" prop="desc">
          <el-input
            v-model="form.desc"
            type="textarea"
            :rows="4"
            placeholder="请输入项目描述"
          />
        </el-form-item>
        <el-form-item label="申报时间" prop="declareTime">
          <el-date-picker
            v-model="form.declareTime"
            type="date"
            placeholder="选择申报时间"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="项目状态" prop="state">
          <el-switch
            v-model="form.state"
            :active-value="1"
            :inactive-value="0"
          />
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
import { ElMessage } from 'element-plus';
import axios from '../utils/axios';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[HeritageManagement] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[HeritageManagement] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[HeritageManagement] ${message}`, error);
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

// 对话框相关
const dialogVisible = ref(false);
const dialogTitle = ref('新增非遗项目');
const formRef = ref();
const form = reactive<Partial<IntangibleHeritage>>({
  id: undefined,
  name: '',
  category: '',
  level: '',
  region: '',
  desc: '',
  declareTime: '',
  state: 1
});

// 表单验证规则
const rules = reactive({
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  category: [{ required: true, message: '请输入项目类别', trigger: 'blur' }],
  level: [{ required: true, message: '请输入项目级别', trigger: 'blur' }],
  region: [{ required: true, message: '请输入申报地区', trigger: 'blur' }],
  declareTime: [{ required: true, message: '请选择申报时间', trigger: 'change' }]
});

// 获取非遗项目列表
const getHeritageList = async () => {
  loading.value = true;
  try { 
    let url = '/heritage';
    if (searchForm.name) {
      url += `/search?name=${encodeURIComponent(searchForm.name)}`;
    }
    const response = await axios.get(url);
    heritageList.value = response.data;
    total.value = response.data.length;
  } catch (error) {
    console.error('获取非遗项目列表失败:', error);
    ElMessage.error('获取非遗项目列表失败');
  } finally {
    loading.value = false;
  }
};

// 搜索
const handleSearch = () => {
  currentPage.value = 1;
  getHeritageList();
};

// 重置搜索
const resetSearch = () => {
  searchForm.name = '';
  currentPage.value = 1;
  getHeritageList();
};

// 分页
const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  // 由于后端没有提供分页接口，这里暂时不做分页逻辑
};

// 打开新增对话框
const openAddDialog = () => {
  dialogTitle.value = '新增非遗项目';
  form.id = undefined;
  form.name = '';
  form.category = '';
  form.level = '';
  form.region = '';
  form.desc = '';
  form.declareTime = '';
  form.state = 1;
  dialogVisible.value = true;
};

// 打开编辑对话框
const handleEdit = (row: IntangibleHeritage) => {
  log.info('打开编辑非遗项目对话框', { heritageId: row.id, heritageName: row.name });
  dialogTitle.value = '编辑非遗项目';
  Object.assign(form, row);
  dialogVisible.value = true;
};

// 提交表单
const handleSubmit = async () => {
  log.info('准备提交表单', { isEdit: !!form.id, heritageId: form.id });
  if (!formRef.value) return;
  
  try {
    log.info('表单验证');
    await formRef.value.validate();
    
    if (form.id) {
      // 更新
      log.info('编辑非遗项目', { heritageId: form.id, heritageName: form.name });
      await axios.put('/heritage', form);
      log.info('修改非遗项目成功', { heritageId: form.id });
      ElMessage.success('更新成功');
      log.info('关闭对话框');
      dialogVisible.value = false;
    } else {
      // 新增
      log.info('新增非遗项目', { heritageName: form.name });
      await axios.post('/heritage', form);
      log.info('新增非遗项目成功', { heritageName: form.name });
      ElMessage.success('新增成功');
      // 新增成功后清空表单数据
      form.name = '';
      form.category = '';
      form.level = '';
      form.region = '';
      form.desc = '';
      form.declareTime = '';
      form.state = 1;
      // 清空表单验证状态
      if (formRef.value) {
        formRef.value.resetFields();
      }
    }
    
    log.info('重新加载非遗项目列表');
    getHeritageList();
  } catch (error) {
    log.error('提交表单失败', { error });
    ElMessage.error('操作失败，请重试');
  }
};

// 更新状态
const handleStateChange = async (row: IntangibleHeritage) => {
  log.info('修改非遗项目状态', { heritageId: row.id, newState: row.state });
  try {
    log.info('发送状态更新请求', { heritageId: row.id });
    await axios.put(`/heritage/${row.id}/state`);
    log.info('非遗项目状态更新成功', { heritageId: row.id, state: row.state });
    ElMessage.success('状态更新成功');
  } catch (error) {
    log.error('非遗项目状态更新失败', { heritageId: row.id, error });
    // 恢复原状态
    row.state = row.state === 1 ? 0 : 1;
    log.info('恢复非遗项目原状态', { heritageId: row.id, restoredState: row.state });
    ElMessage.error('状态更新失败');
  }
};

// 删除
const handleDelete = async (id: number) => {
  log.info('开始删除非遗项目', { heritageId: id });
  try {
    log.info('发送删除请求', { heritageId: id });
    await axios.delete(`/heritage/${id}`);
    log.info('删除非遗项目成功', { heritageId: id });
    ElMessage.success('删除成功');
    log.info('重新加载非遗项目列表');
    getHeritageList();
  } catch (error) {
    log.error('删除非遗项目失败', { heritageId: id, error });
    ElMessage.error('删除失败');
  }
};

// 组件挂载时获取数据
onMounted(() => {
  getHeritageList();
});
</script>

<style scoped>
.heritage-management {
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
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>