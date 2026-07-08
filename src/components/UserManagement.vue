<template>
  <div class="user-management">
    <h2>用户信息管理</h2>
    
    <!-- 用户列表 -->
    <el-card>
      <el-table :data="users" style="width: 100%">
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
        <el-table-column prop="username" label="用户名" />
        <el-table-column label="是否管理员" width="120">
          <template #default="scope">
            <el-tag :type="scope.row.isAdmin ? 'success' : 'info'">
              {{ scope.row.isAdmin ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button size="small" @click="editUser(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteUser(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from '../utils/axios';

// 用户列表数据
interface User {
  id: number;
  username: string;
  isAdmin: boolean;
  avatar?: string;
}

const users = ref<User[]>([]);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 获取所有用户信息
const getAllUsers = async () => {
  try {
    const response = await axios.get('/user/all');
    if (response.status === 200) {
      users.value = response.data;
      total.value = response.data.length;
      ElMessage.success('获取用户列表成功');
    }
  } catch (error) {
    console.error('获取用户列表失败:', error);
    ElMessage.error('获取用户列表失败');
  }
};

// 获取头像URL
const getAvatarUrl = (id: number) => {
  return `/api/user/avatar/${id}`;
};

// 处理头像加载失败
const handleAvatarError = (event: Event, row: User) => {
  const target = event.target as HTMLImageElement;
  target.onerror = null;
  target.src = `data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%23e0e0e0'/%3E%3Ctext x='20' y='25' font-size='20' text-anchor='middle' fill='%23666'%3E?%3C/text%3E%3C/svg%3E`;
};

// 编辑用户
const editUser = (user: User) => {
  ElMessage.info(`编辑用户: ${user.username}`);
  // 这里可以打开编辑对话框，实现编辑功能
};

// 删除用户
const deleteUser = async (id: number) => {
  try {
    ElMessageBox.confirm('确定要删除这个用户吗？', '删除用户', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      // 这里可以调用删除用户的API
      ElMessage.success('用户删除成功');
      // 重新获取用户列表
      getAllUsers();
    }).catch(() => {
      ElMessage.info('已取消删除');
    });
  } catch (error) {
    console.error('删除用户失败:', error);
    ElMessage.error('删除用户失败');
  }
};

// 分页相关方法
const handleSizeChange = (val: number) => {
  pageSize.value = val;
  // 这里可以调用分页API
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  // 这里可以调用分页API
};

// 组件挂载时获取用户列表
onMounted(() => {
  getAllUsers();
});
</script>

<style scoped>
.user-management {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>