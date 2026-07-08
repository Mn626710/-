// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router';

// 路由懒加载 - 优化命名和分组
const PublicRoutes = {
  Login: () => import('../components/Login.vue'),
  Register: () => import('../components/Register.vue'),
  AdminLogin: () => import('../components/AdminLogin.vue'),
  HomePage: () => import('../components/HomePage.vue'),
  Profile: () => import('../components/Profile.vue'),
  ResourceExhibition: () => import('../components/ResourceExhibition.vue'),
  ResourceAudioVisual: () => import('../components/ResourceAudioVisual.vue'),
  ResourceImageGallery: () => import('../components/ResourceImageGallery.vue'),
  ResourceH5Appreciation: () => import('../components/ResourceH5Appreciation.vue'),
  ResourceHeritage: () => import('../components/ResourceHeritage.vue'),
  NewsPage: () => import('../components/NewsPage.vue'),
  PolicyPage: () => import('../components/PolicyPage.vue'),
  InheritorLogin: () => import('../components/InheritorLogin.vue'),
  InheritorRegister: () => import('../components/InheritorRegister.vue'),
  InheritorDashboard: () => import('../components/InheritorDashboard.vue'),
  ExhibitionUpload: () => import('../components/ExhibitionUpload.vue')
};

const ProtectedRoutes = {
  // 学生列表组件已删除
};

const LayoutRoutes = {
  SidebarLayout: () => import('../components/SidebarLayout.vue'),
  HeritageManagement: () => import('../components/HeritageManagement.vue'),
  InheritorManagement: () => import('../components/InheritorManagement.vue'),
  InheritorDetail: () => import('../components/InheritorDetail.vue'),
  HeritageMaterialManagement: () => import('../components/HeritageMaterialManagement.vue'),
  HeritageExhibitionManagement: () => import('../components/HeritageExhibitionManagement.vue'),
  HeritageExhibitionRegistrationManagement: () => import('../components/HeritageExhibitionRegistrationManagement.vue'),
  HeritageCarouselManagement: () => import('../components/HeritageCarouselManagement.vue'),
  UserManagement: () => import('../components/UserManagement.vue')
};

const routes = [
  {
    path: '/',
    redirect: '/login' // 根路径默认重定向到登录页
  },
  // 公开路由 - 无需认证即可访问
  {
    path: '/login',
    name: 'Login',
    component: PublicRoutes.Login,
    meta: { requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: PublicRoutes.Register,
    meta: { requiresAuth: false }
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: PublicRoutes.AdminLogin,
    meta: { requiresAuth: false }
  },
  // 传承人相关路由
  {
    path: '/inheritor/login',
    name: 'InheritorLogin',
    component: PublicRoutes.InheritorLogin,
    meta: { requiresAuth: false }
  },
  {
    path: '/inheritor/register',
    name: 'InheritorRegister',
    component: PublicRoutes.InheritorRegister,
    meta: { requiresAuth: false }
  },
  {
    path: '/inheritor/dashboard',
    name: 'InheritorDashboard',
    component: PublicRoutes.InheritorDashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/inheritor/upload-exhibition',
    name: 'ExhibitionUpload',
    component: PublicRoutes.ExhibitionUpload,
    meta: { requiresAuth: true }
  },
  {
    path: '/home',
    name: 'HomePage',
    component: PublicRoutes.HomePage,
    meta: { requiresAuth: true } // 普通用户页面需要认证
  },
  // 资源相关路由
  {
    path: '/resource/exhibition',
    name: 'ResourceExhibition',
    component: PublicRoutes.ResourceExhibition,
    meta: { requiresAuth: true }
  },
  {
    path: '/resource/audiovisual',
    name: 'ResourceAudioVisual',
    component: PublicRoutes.ResourceAudioVisual,
    meta: { requiresAuth: true }
  },
  {
    path: '/resource/gallery',
    name: 'ResourceImageGallery',
    component: PublicRoutes.ResourceImageGallery,
    meta: { requiresAuth: true }
  },
  {
    path: '/resource/h5',
    name: 'ResourceH5Appreciation',
    component: PublicRoutes.ResourceH5Appreciation,
    meta: { requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: PublicRoutes.Profile,
    meta: { requiresAuth: true }
  },
  { path: '/news', name: 'NewsPage', component: PublicRoutes.NewsPage, meta: { requiresAuth: true } },
  { path: '/policy', name: 'PolicyPage', component: PublicRoutes.PolicyPage, meta: { requiresAuth: true } },
  { path: '/org', name: 'ResourceHeritage', component: PublicRoutes.ResourceHeritage, meta: { requiresAuth: true } },
  // 保护路由 - 需要普通用户认证
  // 学生列表和管理员页面路由已删除
  
  // 布局路由 - 管理员专用
  {
    path: '/layout',
    name: 'SidebarLayout',
    component: LayoutRoutes.SidebarLayout,
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      // 学生列表路由已删除
      {
        path: 'heritage',
        name: 'HeritageManagement',
        component: LayoutRoutes.HeritageManagement,
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
                path: 'inheritor',
                name: 'InheritorManagement',
                component: LayoutRoutes.InheritorManagement,
                meta: { requiresAuth: true, requiresAdmin: true }
            },
            {
                path: 'inheritor/:id',
                name: 'InheritorDetail',
                component: LayoutRoutes.InheritorDetail,
                meta: { requiresAuth: true, requiresAdmin: true }
            },
      {
        path: 'material',
        name: 'HeritageMaterialManagement',
        component: LayoutRoutes.HeritageMaterialManagement,
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'exhibition',
        name: 'HeritageExhibitionManagement',
        component: LayoutRoutes.HeritageExhibitionManagement,
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'exhibition/registration',
        name: 'HeritageExhibitionRegistrationManagement',
        component: LayoutRoutes.HeritageExhibitionRegistrationManagement,
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'heritage/carousel',
        name: 'HeritageCarouselManagement',
        component: LayoutRoutes.HeritageCarouselManagement,
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'user',
        name: 'UserManagement',
        component: LayoutRoutes.UserManagement,
        meta: { requiresAuth: true, requiresAdmin: true }
      }
    ]
  },
  // 捕获所有未匹配的路由，重定向到登录页
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 全局前置守卫 - 严格的认证逻辑，确保必须登录才能访问对应界面
router.beforeEach((to, from, next) => {
  console.log('路由跳转前', { from: from.name, to: to.name, path: to.path });
  const isAuthenticated = localStorage.getItem('token');
  const isAdmin = localStorage.getItem('admin_token');
  const requiresAuth = to.meta.requiresAuth !== false; // 默认需要认证
  const requiresAdmin = to.meta.requiresAdmin === true;
  
  // 检查认证 - 所有受保护页面必须登录
  if (requiresAuth && !isAuthenticated) {
    console.log('未认证用户尝试访问受保护页面');
    // 如果需要认证但未登录，强制重定向到登录页
    return next({ name: 'Login' });
  }
  
  // 检查管理员权限 - 管理员页面必须同时有token和admin_token
  if (requiresAdmin) {
    // 确保管理员页面需要双重验证
    if (!isAuthenticated || !isAdmin) {
      console.log('普通用户尝试访问管理员页面');
      // 如果没有正确的管理员认证，重定向到登录页
      return next({ name: 'Login' });
    }
  }
  
  // 已登录用户访问登录相关页面的处理
  if (isAuthenticated) {
    // 防止直接访问登录页，重定向到对应首页
    if (to.name === 'Login' || to.name === 'AdminLogin') {
      if (isAdmin) {
        // 已登录的管理员用户重定向到管理后台
        return next({ path: '/layout' });
      } else {
        // 普通用户登录后重定向到首页
        return next({ path: '/home' });
      }
    }
  }
  
  // 对于根路径，始终重定向到登录页，确保用户必须先登录
  if (to.path === '/') {
    return next({ name: 'Login' });
  }
  
  next(); // 允许访问
});

// 全局后置钩子 - 处理路由跳转后的逻辑
router.afterEach((to, from) => {
  console.log('路由跳转成功', { from: from.name, to: to.name });
});

// 全局错误处理
router.onError((error) => {
  console.error('路由错误:', error);
  // 捕获常见的路由错误，如组件加载失败
  if (error.name === 'ChunkLoadError') {
    console.error('组件加载失败，可能是网络问题或构建缓存');
    // 可选：刷新页面重新加载资源
    // window.location.reload();
  }
});

export default router;