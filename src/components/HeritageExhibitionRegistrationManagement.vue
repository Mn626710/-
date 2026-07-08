<template>
  <div class="exhibition-registration-management">
    <div class="header-section">
      <h2>展览报名管理</h2>
    </div>
    
    <!-- 操作工具栏 -->
    <div class="toolbar">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="展览标题">
          <el-select v-model="searchForm.exhibitionId" placeholder="请选择展览">
            <el-option label="全部" value="" />
            <el-option 
              v-for="exhibition in exhibitions" 
              :key="exhibition.id" 
              :label="exhibition.title" 
              :value="exhibition.id" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="报名人姓名">
          <el-input v-model="searchForm.name" placeholder="请输入报名人姓名" />
        </el-form-item>
        <el-form-item label="报名人手机号">
          <el-input v-model="searchForm.phone" placeholder="请输入报名人手机号" />
        </el-form-item>
        <el-form-item label="报名状态">
          <el-select v-model="searchForm.status" placeholder="请选择报名状态">
            <el-option label="全部" value="" />
            <el-option label="已报名" value="registered" />
            <el-option label="已取消" value="cancelled" />
            <el-option label="已参加" value="attended" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchRegistrations" :loading="loading">查询</el-button>
          <el-button @click="resetSearch" :loading="loading">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 报名记录列表 -->
    <el-table :data="registrations" style="width: 100%" stripe v-loading="loading">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column label="展览标题" min-width="200">
        <template #default="scope">
          {{ getExhibitionTitle(scope.row.exhibitionId) }}
        </template>
      </el-table-column>
      <el-table-column prop="userName" label="报名人姓名" width="120" />
      <el-table-column prop="userPhone" label="报名人手机号" width="150" />
      <el-table-column prop="registrationTime" label="报名时间" width="180" />
      <el-table-column prop="status" label="报名状态" width="120">
        <template #default="scope">
          <el-tag
            :type="getStatusTagType(scope.row.status)"
          >
            {{ getStatusText(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="scope">
          <el-button
            size="small"
            :type="getStatusButtonType(scope.row.status)"
            @click="updateRegistrationStatus(scope.row)"
          >
            {{ getStatusButtonText(scope.row.status) }}
          </el-button>
          <el-button
            size="small"
            type="danger"
            @click="deleteRegistration(scope.row.id)"
          >
            删除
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
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from '../utils/axios';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.info(`[HeritageExhibitionRegistrationManagement] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[HeritageExhibitionRegistrationManagement] ${message}`, error);
  }
};

log.info('组件初始化');

// 定义展览数据类型
interface HeritageExhibition {
  id: number;
  title: string;
}

// 定义报名记录数据类型
interface ExhibitionRegistration {
  id: number;
  exhibitionId: number;
  exhibitionTitle?: string; // 通过JOIN获取的展览标题
  userName: string;
  userPhone: string;
  registrationTime: string;
  status: string;
  remark?: string;
}

// 响应式数据
const registrations = ref<ExhibitionRegistration[]>([]);
const exhibitions = ref<HeritageExhibition[]>([]);
const loading = ref(false);

// 搜索表单
const searchForm = reactive({
  exhibitionId: '',
  name: '',
  phone: '',
  status: ''
});

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
});

// 获取所有展览
const fetchExhibitions = async () => {
  log.info('开始获取展览列表');
  try {
    const response = await axios.get('/exhibition');
    exhibitions.value = response.data;
    log.info('成功获取展览列表', { count: exhibitions.value.length });
  } catch (error) {
    log.error('获取展览列表失败', error);
    ElMessage.error('加载展览数据失败');
  }
};

// 获取所有报名记录
const fetchRegistrations = async () => {
  log.info('开始获取报名记录');
  loading.value = true;
  try {
    const response = await axios.get('/exhibition/registration');
    registrations.value = response.data;
    pagination.total = registrations.value.length;
    log.info('成功获取报名记录', { count: registrations.value.length });
  } catch (error) {
    log.error('获取报名记录失败', error);
    ElMessage.error('加载报名记录失败');
  } finally {
    loading.value = false;
    log.info('获取报名记录完成');
  }
};

// 搜索报名记录
const searchRegistrations = async () => {
  log.info('开始搜索报名记录', { 
    exhibitionId: searchForm.exhibitionId, 
    name: searchForm.name, 
    phone: searchForm.phone, 
    status: searchForm.status 
  });
  loading.value = true;
  try {
    // 使用后端搜索API
    const response = await axios.get('/exhibition/registration/search', {
      params: {
        exhibitionId: searchForm.exhibitionId,
        userName: searchForm.name,
        userPhone: searchForm.phone,
        status: searchForm.status
      }
    });
    registrations.value = response.data;
    pagination.total = registrations.value.length;
    log.info('搜索成功', { count: registrations.value.length });
    ElMessage.success(`找到 ${registrations.value.length} 条记录`);
  } catch (error) {
    log.error('搜索报名记录失败', error);
    ElMessage.error('搜索失败');
  } finally {
    loading.value = false;
    log.info('搜索操作完成');
  }
};

// 重置搜索
const resetSearch = () => {
  log.info('重置搜索条件');
  searchForm.exhibitionId = '';
  searchForm.name = '';
  searchForm.phone = '';
  searchForm.status = '';
  fetchRegistrations();
};

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'registered': '已报名',
    'cancelled': '已取消',
    'attended': '已参加'
  };
  return statusMap[status] || status;
};

// 获取状态标签类型
const getStatusTagType = (status: string) => {
  const typeMap: Record<string, any> = {
    'registered': 'success',
    'cancelled': 'warning',
    'attended': 'info'
  };
  return typeMap[status] || 'info';
};

// 根据展览ID获取展览标题
const getExhibitionTitle = (exhibitionId: number) => {
  const exhibition = exhibitions.value.find(item => item.id === exhibitionId);
  return exhibition ? exhibition.title : '未知展览';
};

// 获取状态按钮文本
const getStatusButtonText = (status: string) => {
  switch (status) {
    case 'registered':
      return '标记为已参加';
    case 'attended':
      return '标记为已取消';
    case 'cancelled':
      return '重新激活';
    default:
      return '更新状态';
  }
};

// 获取状态按钮类型
const getStatusButtonType = (status: string) => {
  switch (status) {
    case 'registered':
      return 'primary';
    case 'attended':
      return 'warning';
    case 'cancelled':
      return 'success';
    default:
      return 'info';
  }
};

// 更新报名状态
const updateRegistrationStatus = async (registration: ExhibitionRegistration) => {
  log.info('更新报名状态', { registrationId: registration.id, currentStatus: registration.status });
  try {
    let newStatus: string;
    switch (registration.status) {
      case 'registered':
        newStatus = 'attended';
        break;
      case 'attended':
        newStatus = 'cancelled';
        break;
      case 'cancelled':
        newStatus = 'registered';
        break;
      default:
        newStatus = 'registered';
    }
    
    await ElMessageBox.confirm(
      `确定要将报名状态更新为${getStatusText(newStatus)}吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    
    loading.value = true;
    await axios.put(`/exhibition/registration/${registration.id}/status`, null, {
      params: { status: newStatus }
    });
    log.info(`报名状态更新成功: ${registration.id}，新状态: ${newStatus}`);
    ElMessage.success('状态更新成功');
    fetchRegistrations();
  } catch (error) {
    if (error !== 'cancel') {
      log.error(`更新报名状态失败: ${registration.id}`, error);
      ElMessage.error('操作失败');
    } else {
      log.info(`用户取消更新报名状态: ${registration.id}`);
    }
  } finally {
    loading.value = false;
  }
};

// 删除报名记录
const deleteRegistration = async (id: number) => {
  log.info(`开始删除报名记录ID: ${id}`);
  try {
    await ElMessageBox.confirm('确定删除该报名记录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    });
    
    loading.value = true;
    await axios.delete(`/exhibition/registration/${id}`);
    log.info(`报名记录ID: ${id} 删除成功`);
    ElMessage.success('删除成功');
    fetchRegistrations();
  } catch (error) {
    if (error !== 'cancel') {
      log.error(`删除报名记录ID: ${id} 失败`, error);
      ElMessage.error('删除失败');
    } else {
      log.info(`用户取消删除报名记录ID: ${id}`);
    }
  } finally {
    loading.value = false;
    log.info('删除操作完成');
  }
};

// 分页处理
const handleSizeChange = (size: number) => {
  log.info('变更每页显示条数', { pageSize: size });
  pagination.pageSize = size;
  fetchRegistrations();
};

const handleCurrentChange = (current: number) => {
  log.info('变更当前页码', { currentPage: current });
  pagination.currentPage = current;
  fetchRegistrations();
};

// 组件挂载
onMounted(async () => {
  log.info('组件挂载，开始初始化数据');
  await fetchExhibitions();
  await fetchRegistrations();
});
</script>

<style scoped>
.exhibition-registration-management { padding: 20px; }
.header-section { display: flex; justify-content: space-between; margin-bottom: 20px; }
.toolbar { margin-bottom: 20px; }
.search-form { display: flex; gap: 16px; flex-wrap: wrap; }
.pagination { margin-top: 20px; text-align: right; }
</style>