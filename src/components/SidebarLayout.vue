<template>
  <el-container class="sidebar-layout">
    <!-- 侧边导航栏 -->
    <el-aside width="220px" class="sidebar-aside">
      <el-menu
        :default-active="activeIndex"
        mode="vertical"
        class="el-menu-vertical-demo"
        active-text-color="#ffd04b"
        background-color="#545c64"
        text-color="#fff"
        @open="handleOpen"
        @close="handleClose"
      >
        <!-- 非遗管理分组 -->
        <el-menu-item-group title="非遗管理">
          <el-menu-item index="1" @click="navigateTo('HeritageManagement')">
            <el-icon><Document /></el-icon>
            <span>非遗项目管理</span>
          </el-menu-item>
          <el-menu-item index="2" @click="navigateTo('InheritorManagement')">
            <el-icon><User /></el-icon>
            <span>传承人管理</span>
          </el-menu-item>
          <el-menu-item index="3" @click="navigateTo('HeritageMaterialManagement')">
            <el-icon><Folder /></el-icon>
            <span>非遗资料管理</span>
          </el-menu-item>
          <el-menu-item index="4" @click="navigateTo('HeritageExhibitionManagement')">
            <el-icon><Calendar /></el-icon>
            <span>非遗展览管理</span>
          </el-menu-item>
          <el-menu-item index="5" @click="navigateTo('HeritageExhibitionRegistrationManagement')">
            <el-icon><List /></el-icon>
            <span>展览报名管理</span>
          </el-menu-item>
        </el-menu-item-group>
        
        <!-- 系统管理分组 -->
        <el-menu-item-group title="系统管理">
          <el-menu-item index="6" @click="navigateTo('HeritageCarouselManagement')">
            <el-icon><Picture /></el-icon>
            <span>非遗首页宣传影图</span>
          </el-menu-item>
          <el-menu-item index="7" @click="navigateTo('UserManagement')">
            <el-icon><User /></el-icon>
            <span>用户信息管理</span>
          </el-menu-item>
        </el-menu-item-group>
        
        <!-- 返回登录按钮 -->
        <el-menu-item index="8" @click="goToLogin">
          <el-icon><ArrowLeft /></el-icon>
          <span>返回登录</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <!-- 主内容区域 -->
    <el-container>
      <el-main class="main-content">
        <router-view></router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  ArrowLeft,
  Document,
  User,
  Folder,
  Calendar,
  List,
  Picture
} from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[SidebarLayout] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[SidebarLayout] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[SidebarLayout] ${message}`, error);
  }
};

log.info('组件初始化成功');

const router = useRouter();
const activeIndex = ref('1'); // 索引已重新调整，保持连续性

const navigateTo = (name: string) => {
  log.info('导航到页面', { name });
  try {
    // 尝试使用路由名称进行导航
    router.push({ name }).catch((error) => {
      log.error('路由跳转失败', { name, error });
      ElMessage.error(`导航到${name}失败: ${(error as Error).message}`);
    });
  } catch (error) {
    log.error('导航异常', { name, error });
    ElMessage.error('导航过程中发生异常');
  }
};

const goToLogin = () => {
  // 清除localStorage中的token信息
  localStorage.removeItem('token');
  localStorage.removeItem('admin_token');
  // 重定向到登录页面
  router.push('/login');
};

// 菜单展开/收起事件处理
const handleOpen = (key: string, keyPath: string[]) => {
  log.info('菜单展开', { key, keyPath });
};

const handleClose = (key: string, keyPath: string[]) => {
  log.info('菜单收起', { key, keyPath });
};
</script>

<style scoped>
.sidebar-layout {
  height: 100vh;
  overflow: hidden;
}

/* 侧边栏样式 */
.sidebar-aside {
  height: 100%;
  overflow-y: auto;
  background-color: #545c64;
}

/* 主内容区域样式 */
.main-content {
  overflow-y: auto;
  background-color: #f0f2f5;
  padding: 0;
  height: 100vh;
}

/* 返回登录按钮样式 */
:deep(.el-menu-item) {
  display: flex;
  align-items: center;
}

:deep(.el-menu-item:last-child) {
  margin-top: auto;
  border-top: 1px solid #666;
}

/* 菜单分组标题样式 */
:deep(.el-menu-item-group__title) {
  color: #ccc;
  font-size: 14px;
  padding: 10px 0 5px 20px;
}

/* 菜单图标样式 */
:deep(.el-icon) {
  margin-right: 8px;
}
</style>