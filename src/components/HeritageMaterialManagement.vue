<template>
  <div class="material-management">
    <div class="header-section">
      <h2>非遗资料管理</h2>
      <el-tag v-if="usingMockData" type="warning">当前使用模拟数据</el-tag>
    </div>
    
    <!-- 操作工具栏 -->
    <div class="toolbar">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="非遗项目ID">
          <el-input v-model="searchForm.heritageId" placeholder="请输入非遗项目ID" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchMaterials" :loading="loading">查询</el-button>
          <el-button @click="resetSearch" :loading="loading">重置</el-button>
        </el-form-item>
      </el-form>
      
      <el-button type="primary" @click="showDialog(false)" :loading="loading">新增资料</el-button>
    </div>
    
    <!-- 资料列表 -->
    <el-table :data="materials" style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="资料名称" />
      <el-table-column label="资料类型" width="100">
        <template #default="scope">
          {{ scope.row.material_type || scope.row.materialType || '未知' }}
        </template>
      </el-table-column>
      <el-table-column label="非遗项目ID" width="120">
        <template #default="scope">
          {{ scope.row.heritage_id || scope.row.heritageId || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="上传时间">
        <template #default="scope">
          {{ scope.row.upload_time || scope.row.uploadTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="description" label="描述" show-overflow-tooltip />
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button size="small" @click="previewFile(scope.row)" :loading="loading">预览</el-button>
          <el-button size="small" type="primary" @click="editMaterial(scope.row)" :loading="loading">编辑</el-button>
          <el-button size="small" type="danger" @click="deleteMaterial(scope.row.id)" :loading="loading">删除</el-button>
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
    
    <!-- 新增/编辑资料对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditing ? '编辑资料' : '新增资料'"
      width="600px"
    >
      <el-form
        :model="materialForm"
        :rules="rules"
        ref="materialFormRef"
        label-width="100px"
      >
        <el-form-item label="资料名称" prop="name">
          <el-input v-model="materialForm.name" placeholder="请输入资料名称" />
        </el-form-item>
        
        <el-form-item label="资料类型" prop="material_type">
          <el-select v-model="materialForm.material_type" placeholder="请选择资料类型" style="width: 100%">
            <el-option
              v-for="type in materialTypes"
              :key="type.value"
              :label="type.label"
              :value="type.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="非遗项目ID" prop="heritage_id">
          <el-input v-model.number="materialForm.heritage_id" placeholder="请输入非遗项目ID" />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input v-model="materialForm.description" placeholder="请输入资料描述" />
        </el-form-item>
        
        <el-form-item label="上传文件">
          <el-upload
            v-model:file-list="fileList"
            class="upload-demo"
            action=""
            :auto-upload="false"
            :on-change="handleFileChange"
            :limit="materialForm.material_type === '图片' ? 20 : 1"
            :multiple="materialForm.material_type === '图片'"
          >
            <el-button type="primary">选择文件</el-button>
            <template #tip>
              <div class="el-upload__tip">
                {{ materialForm.material_type === '图片' ? '可上传多个图片作为图集，最多20个' : '只能上传单个文件' }}
              </div>
            </template>
          </el-upload>
        </el-form-item>
        
        <!-- 资源分类 -->
        <el-form-item label="资源分类" prop="category">
          <el-select v-model="materialForm.category" placeholder="请选择资源分类" style="width: 100%">
            <el-option label="展览" value="展览" />
            <el-option label="影音" value="影音" />
            <el-option label="图集" value="图集" />
          </el-select>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false" :disabled="loading">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="loading">{{ isEditing ? '更新' : '确定' }}</el-button>
        </span>
      </template>
     </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { UploadFile } from 'element-plus';
import axios from '../utils/axios';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.info(`[HeritageMaterialManagement] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[HeritageMaterialManagement] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[HeritageMaterialManagement] ${message}`, error);
  }
};

// 引入js-base64库
import { Base64 } from 'js-base64';

// 使用js-base64库实现base64编码，确保与kkFileView兼容
const base64Encode = (str: string): string => {
  return Base64.encode(str);
};

log.info('组件初始化');

// 定义资料类型接口（与后端实体类匹配）
interface HeritageMaterial {
  id: number;
  heritage_id: number; 
  material_type: string; 
  name: string;
  file_path: string; 
  fileType?: string;
  fileData?: string;
  description?: string;
  upload_time: string; 
  fileName?: string;
  category?: string; // 资源分类：展览、影音、图集
  gallery_id?: string; // 图集ID，用于关联多张图片
}

// 响应式数据
const materials = ref<HeritageMaterial[]>([]);
const dialogVisible = ref(false);
const isEditing = ref(false);
const materialFormRef = ref();
const fileList = ref<UploadFile[]>([]);
const selectedFile = ref<File | null>(null);
const loading = ref(false);
const usingMockData = ref(false); 
let reconnectTimer: ReturnType<typeof setInterval> | null = null;

// 搜索表单
const searchForm = reactive({
  heritageId: ''
});

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
});

// 资料表单
const materialForm = reactive<Partial<HeritageMaterial>>({
  id: undefined,
  heritage_id: undefined,
  material_type: '',
  name: '',
  file_path: '',
  description: '',
  category: '',
  gallery_id: undefined
});

// 资料类型列表
const materialTypes = [
  { label: '文档', value: '文档' },
  { label: '图片', value: '图片' },
  { label: '音频', value: '音频' },
  { label: '视频', value: '视频' },
  { label: '其他', value: '其他' }
];

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入资料名称', trigger: 'blur' }
  ],
  material_type: [
    { required: true, message: '请选择资料类型', trigger: 'change' }
  ],
  heritage_id: [
    { required: true, message: '请输入非遗项目ID', trigger: 'blur' },
    { type: 'number', message: '请输入有效数字', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择资源分类', trigger: 'change' }
  ]
};

// 生成唯一ID
const generateUniqueId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
};

// 带重试的请求封装
const requestWithRetry = async <T>(
  requestFn: () => Promise<T>,
  maxRetries = 2,
  retryDelay = 1000
): Promise<T> => {
  let lastError: any;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await requestFn();
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, retryDelay * Math.pow(2, attempt)));
      }
    }
  }
  throw lastError;
};

// 获取所有资料
const fetchMaterials = async () => {
  log.info('开始获取资料列表');
  loading.value = true;
  try { 
    const response = await requestWithRetry(() => 
      axios.get('/material') 
    );
  
    materials.value = response.data;
    pagination.total = materials.value.length;
    usingMockData.value = false;
    log.info('成功获取资料列表', { count: materials.value.length });
    if (reconnectTimer) {
      clearInterval(reconnectTimer);
      reconnectTimer = null;
      log.info('定时器已清理');
    }
  } catch (error) {
    log.error('获取资料列表失败', { error });
    ElMessage.error('加载数据失败，请检查网络连接');
  } finally {
    loading.value = false;
    log.info('获取资料列表完成');
  }
};

// 搜索资料
const searchMaterials = async () => {
  log.info('开始搜索资料', { heritageId: searchForm.heritageId });
  loading.value = true;
  try {
    if (!searchForm.heritageId) {
      log.info('未输入非遗项目ID，加载所有资料');
      fetchMaterials();
      return;
    }

    if (!usingMockData.value) {
      log.info('使用真实API搜索资料', { heritageId: searchForm.heritageId });
      try {
        const response = await requestWithRetry(() => 
          axios.get(`/material/heritage/${searchForm.heritageId}`)
        );
        materials.value = response.data;
        pagination.total = materials.value.length;
        log.info('API搜索成功', { count: materials.value.length, heritageId: searchForm.heritageId });
        ElMessage.success(`找到 ${materials.value.length} 条记录`);
      } catch (error) {
        log.error('API搜索失败', { error });
        ElMessage.error('搜索失败');
      }
    } else {
      log.warn('模拟环境无法进行搜索操作');
      ElMessage.warning('当前为模拟环境，无法执行搜索');
    }
  } catch (error) {
    log.error('搜索资料失败', { error });
    ElMessage.error('搜索失败');
  } finally {
    loading.value = false;
    log.info('搜索操作完成');
  }
};

// 重置搜索
const resetSearch = () => {
  log.info('重置搜索条件');
  searchForm.heritageId = '';
  log.info('重新加载资料列表');
  fetchMaterials();
};

// 文件变化处理
const handleFileChange = (uploadFile: UploadFile) => {
  log.info('文件选择变化', { fileName: uploadFile.name, fileSize: uploadFile.size });
};

// 编辑资料
const editMaterial = (material: HeritageMaterial) => {
  log.info('打开编辑资料对话框', { materialId: material.id, materialName: material.name });
  isEditing.value = true;
  materialForm.id = material.id;
  materialForm.material_type = material.material_type;
  materialForm.file_path = material.file_path;
  materialForm.name = material.name;
  materialForm.description = material.description;
  fileList.value = [];
  selectedFile.value = null;
  dialogVisible.value = true;
  log.info('编辑表单已填充', { materialId: material.id });
};

// 重置表单
const resetForm = () => {
  log.info('重置表单数据');
  if (materialFormRef.value) {
    materialFormRef.value.resetFields();
    log.info('表单验证状态已重置');
  }
  materialForm.id = undefined;
  materialForm.heritage_id = undefined;
  materialForm.material_type = '';
  materialForm.name = '';
  materialForm.file_path = '';
  materialForm.description = '';
  materialForm.category = '';
  materialForm.gallery_id = undefined;
  fileList.value = [];
  selectedFile.value = null;
  log.info('表单数据重置完成');
};

// 显示对话框
const showDialog = (editing: boolean, row?: HeritageMaterial) => {
  log.info(`显示${editing ? '编辑' : '新增'}对话框`, row ? { materialId: row.id } : undefined);
  dialogVisible.value = false;
  setTimeout(() => {
    resetForm();
    isEditing.value = editing;
    if (editing && row) {
      log.info('填充编辑数据', { materialId: row.id, materialName: row.name });
      materialForm.id = row.id;
      materialForm.heritage_id = row.heritage_id;
      materialForm.material_type = row.material_type;
      materialForm.name = row.name;
      materialForm.file_path = row.file_path || (row as any).filePath;
      materialForm.description = row.description;
    }
    dialogVisible.value = true;
    log.info(`${editing ? '编辑' : '新增'}对话框显示完成`);
  }, 100);
};

// 处理上传错误
const handleUploadError = (error: any) => {
  // 提供更详细的错误信息
  if (error.response) {
    if (error.response.status === 400) {
      ElMessage.error('请求参数错误，请检查输入');
    } else if (error.response.status === 403) {
      ElMessage.error('没有权限执行此操作');
    } else if (error.response.status === 500) {
      ElMessage.error('服务器错误，请稍后重试');
    } else {
      ElMessage.error(`请求失败: ${error.response.status}`);
    }
  } else if (error.request) {
    ElMessage.error('网络错误，请检查网络连接');
  } else {
    ElMessage.error(`操作失败: ${error.message}`);
  }
};

// 提交表单
const submitForm = async () => {
  log.info(`${isEditing.value ? '编辑' : '新增'}资料开始`);
  if (!materialFormRef.value) return;
  
  loading.value = true;
  try {
    await materialFormRef.value.validate();
    log.info('表单验证通过');
    
    // 检查是否选择了文件
    if (fileList.value.length === 0 && !isEditing.value) {
      log.warn('未选择文件，提示用户');
      ElMessage.warning('请选择要上传的文件');
      return;
    }
    
    // 如果是图片类型且多个文件，使用批量上传接口
    if (materialForm.material_type === '图片' && fileList.value.length > 1 && !isEditing.value) {
      const formData = new FormData();
      
      // 添加多个文件
      fileList.value.forEach(file => {
        if (file.raw) {
          // 检查每个文件大小
          const maxSize = 200 * 1024 * 1024; // 200MB
          if (file.raw.size > maxSize) {
            log.warn('文件大小超过限制', { fileName: file.name, fileSize: file.raw.size, maxSize });
            ElMessage.warning(`文件 ${file.name} 大小不能超过200MB`);
            return;
          }
          formData.append('files', file.raw);
          log.info('添加文件到表单数据', { fileName: file.name, fileSize: file.raw.size });
        }
      });
      
      // 添加其他字段
      formData.append('name', materialForm.name || '');
      formData.append('material_type', materialForm.material_type || '');
      formData.append('heritage_id', (materialForm.heritage_id || '').toString());
      if (materialForm.description) {
        formData.append('description', materialForm.description);
      }
      formData.append('category', materialForm.category || '');
      formData.append('gallery_id', materialForm.gallery_id || generateUniqueId());
      
      if (!usingMockData.value) {
        try {
          await axios.post('/material/batch', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (progressEvent) => {
              if (progressEvent.total) {
                const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                log.info(`文件上传进度: ${percentCompleted}%`);
              }
            }
          });
          log.info('批量上传图片成功');
          ElMessage.success('图集上传成功');
          dialogVisible.value = false;
          fetchMaterials();
          return;
        } catch (error: any) {
          log.error(`${isEditing.value ? '编辑' : '新增'}资料网络请求失败`, { error: error.message });
          handleUploadError(error);
          throw error;
        }
      }
    }
    
    // 单个文件上传情况
    const singleFormData = new FormData();
    const selectedFile = fileList.value[0]?.raw;
    
    if (selectedFile) {
      // 检查文件大小限制（200MB）
      const maxSize = 200 * 1024 * 1024;
      if (selectedFile.size > maxSize) {
        log.warn('文件大小超过限制', { fileName: selectedFile.name, fileSize: selectedFile.size, maxSize });
        ElMessage.warning('文件大小不能超过200MB');
        return;
      }
      
      // 检查文件类型
      const validTypes = [
        'video/mp4', 'video/webm', 'video/ogg',
        'image/jpeg', 'image/png', 'image/gif', 'image/bmp', 'image/svg+xml',
        'application/pdf', 'text/plain', 'application/json', 'text/xml',
        'audio/mpeg', 'audio/wav', 'audio/ogg',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ];
      if (!validTypes.includes(selectedFile.type)) {
        log.warn('文件类型不支持', { fileType: selectedFile.type });
        ElMessage.warning('请上传支持的文件类型');
        return;
      }
      
      singleFormData.append('file_path', selectedFile);
      log.info('添加文件到表单数据', { fileName: selectedFile.name, fileSize: selectedFile.size, fileType: selectedFile.type });
    }
    
    singleFormData.append('name', materialForm.name || '');
    singleFormData.append('material_type', materialForm.material_type || '');
    singleFormData.append('heritage_id', (materialForm.heritage_id || '').toString());
    if (materialForm.description) {
      singleFormData.append('description', materialForm.description);
    }
    singleFormData.append('category', materialForm.category || '');

    if (!usingMockData.value) {
      try {
        if (isEditing.value && materialForm.id) {
          await axios.put(`/material/${materialForm.id}`, singleFormData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (progressEvent) => {
              if (progressEvent.total) {
                const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                log.info(`文件上传进度: ${percentCompleted}%`);
              }
            }
          });
          log.info(`资料ID: ${materialForm.id} 更新成功`);
          ElMessage.success('更新成功');
        } else {  
          await axios.post('/material/add', singleFormData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (progressEvent) => {
              if (progressEvent.total) {
                const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                log.info(`文件上传进度: ${percentCompleted}%`);
              }
            }
          });
          log.info('新增资料成功');
          ElMessage.success('新增成功');
        }
        dialogVisible.value = false;
        fetchMaterials();
        return;
      } catch (error: any) {
        log.error(`${isEditing.value ? '编辑' : '新增'}资料网络请求失败`, { error: error.message });
        handleUploadError(error);
        throw error;
      }
    }

    throw new Error('模拟环境不支持提交操作');
  } catch (error) {
    log.error(`${isEditing.value ? '编辑' : '新增'}资料失败`, { error });
  } finally {
    loading.value = false;
    log.info(`${isEditing.value ? '编辑' : '新增'}资料操作完成`);
  }
};

// 删除资料
const deleteMaterial = async (id: number) => {
  log.info(`开始删除资料ID: ${id}`);
  try {
    log.info(`显示删除确认对话框`);
    await ElMessageBox.confirm('确定删除该资料吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    log.info(`用户确认删除资料ID: ${id}`);

    loading.value = true;
    if (!usingMockData.value) {
      log.info(`发送DELETE请求: /material/${id}`);
      await axios.delete(`/material/${id}`);
      log.info(`资料ID: ${id} 删除成功`);
      ElMessage.success('删除成功');
      fetchMaterials();
      return;
    }

    throw new Error('模拟环境不支持删除操作');
  } catch (error) {
    if (error !== 'cancel') {
      log.error(`删除资料ID: ${id} 失败`, error);
      ElMessage.error('删除失败');
    } else {
      log.info(`用户取消删除资料ID: ${id}`);
    }
  } finally {
    loading.value = false;
    log.info('删除操作完成');
  }
};

// 使用kkFileView或浏览器原生进行文件预览
const previewFile = async (material: HeritageMaterial) => {
  log.info('预览资料文件', { materialId: material.id, materialName: material.name });
  
  // 构建文件访问URL，使用127.0.0.1替代localhost，并添加/api前缀
  const fileUrl = `http://127.0.0.1:8082/api/material/file/${material.id}`;
  
  // 视频文件类型列表
  const videoTypes = ['mp4', 'flv', 'mpd', 'm3u8', 'ts', 'mpeg', 'avi', 'mov', 'wmv', 'mkv', '3gp', 'rm'];
  
  // 1. 优先从file_path字段提取文件名和扩展名
  let ext = '';
  const filePath = material.file_path || (material as any).filePath || '';
  if (filePath) {
    const fileNameFromPath = filePath.split('/').pop() || '';
    ext = fileNameFromPath.split('.').pop()?.toLowerCase() || '';
    log.info('从file_path提取扩展名', { filePath, ext });
  }
  
  // 2. 如果file_path没有扩展名，从name字段提取
  if (!ext) {
    const fileName = material.name || '';
    ext = fileName.split('.').pop()?.toLowerCase() || '';
    log.info('从name提取扩展名', { fileName, ext });
  }
  
  // 3. 结合material_type字段进行辅助判断
  const materialType = material.material_type || (material as any).materialType || '';
  const isVideoType = materialType.includes('视频') || materialType.includes('video');
  
  // 4. 判断是否为视频文件
  const isVideoFile = videoTypes.includes(ext) || isVideoType;
  
  if (isVideoFile) {
    // 视频文件，使用浏览器原生预览
    log.info('使用浏览器原生预览视频文件', { materialId: material.id, materialName: material.name, ext, materialType });
    
    // 打开新窗口，使用video标签预览
    const previewWindow = window.open('', '_blank');
    if (previewWindow) {
      previewWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>视频预览</title>
          <style>
            body { margin: 0; padding: 20px; background-color: #f0f0f0; }
            .video-container { max-width: 100%; margin: 0 auto; background-color: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            video { width: 100%; height: auto; }
          </style>
        </head>
        <body>
          <div class="video-container">
            <video controls autoplay>
              <source src="${fileUrl}" type="video/${ext || 'mp4'}">
              您的浏览器不支持视频播放
            </video>
          </div>
        </body>
        </html>
      `);
      previewWindow.document.close();
    }
  } else {
    // 非视频文件，使用kkFileView预览
    log.info('使用kkFileView预览资料文件', { materialId: material.id, materialName: material.name, ext, materialType });
    
    // 构建完整的预览URL，包含文件名参数，以便kkFileView能正确识别文件类型
    let fullPreviewUrl = fileUrl;
    
    // 提取文件名
    let fileName = '';
    if (filePath) {
      fileName = filePath.split('/').pop() || '';
    }
    if (!fileName) {
      fileName = material.name || '';
    }
    
    // 如果文件名不为空，添加fullfilename参数
    if (fileName) {
      fullPreviewUrl += `?fullfilename=${encodeURIComponent(fileName)}`;
    }
    
    // 使用js-base64库对URL进行编码
    const encodedUrl = base64Encode(fullPreviewUrl);
    // 打开kkFileView预览窗口
    window.open(`http://127.0.0.1:8012/onlinePreview?url=${encodeURIComponent(encodedUrl)}`);
  }
};

// 辅助函数：获取文件扩展名（增强版）
const getFileExtension = (fileName: string): string | null => {
  if (!fileName) return null;
  // 清理文件名，移除路径信息
  const cleanFileName = fileName.split('/').pop()?.split('\\').pop() || fileName;
  // 提取扩展名
  const match = cleanFileName.match(/\.([^.]+)$/);
  if (match && match[1] && match[1].length > 0 && match[1].length <= 10) {
    return match[1].toLowerCase();
  }
  log.warn('无法提取有效的文件扩展名', { fileName });
  return null;
};

// 根据资料类型和文件名推断文件MIME类型（与后端保持一致）
const getMimeTypeFromMaterial = (material: HeritageMaterial): string => {
  // 首先尝试从文件名获取MIME类型
  const fullFilePath = material.file_path || (material as any).filePath || '';
  // 规范化文件路径分隔符为斜杠
  const normalizedPath = fullFilePath.replace(/\\/g, '/');
  const fileName = normalizedPath.split('/').pop() || material.name || '';
  
  if (fileName.toLowerCase().endsWith('.pdf')) return 'application/pdf';
  if (fileName.toLowerCase().endsWith('.jpg') || fileName.toLowerCase().endsWith('.jpeg')) return 'image/jpeg';
  if (fileName.toLowerCase().endsWith('.png')) return 'image/png';
  if (fileName.toLowerCase().endsWith('.gif')) return 'image/gif';
  if (fileName.toLowerCase().endsWith('.bmp')) return 'image/bmp';
  if (fileName.toLowerCase().endsWith('.svg')) return 'image/svg+xml';
  if (fileName.toLowerCase().endsWith('.txt')) return 'text/plain; charset=utf-8';
  if (fileName.toLowerCase().endsWith('.json')) return 'application/json; charset=utf-8';
  if (fileName.toLowerCase().endsWith('.xml')) return 'text/xml; charset=utf-8';
  if (fileName.toLowerCase().endsWith('.mp4')) return 'video/mp4';
  if (fileName.toLowerCase().endsWith('.webm')) return 'video/webm';
  if (fileName.toLowerCase().endsWith('.ogg')) return 'video/ogg';
  if (fileName.toLowerCase().endsWith('.mp3')) return 'audio/mpeg';
  if (fileName.toLowerCase().endsWith('.wav')) return 'audio/wav';
  if (fileName.toLowerCase().endsWith('.docx')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (fileName.toLowerCase().endsWith('.xlsx')) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  
  // 如果无法从文件名判断，按资料类型兜底
  const materialType = material.material_type || '';
  const typeLower = materialType.toLowerCase();
  
  if (typeLower.includes('视频') || typeLower.includes('video')) {
    return 'video/mp4';
  } else if (typeLower.includes('音频') || typeLower.includes('audio')) {
    return 'audio/mpeg';
  } else if (typeLower.includes('图片') || typeLower.includes('image')) {
    return 'image/jpeg';
  } else if (typeLower.includes('文档') || typeLower.includes('doc') || typeLower.includes('pdf')) {
    return 'application/pdf';
  } else if (typeLower.includes('文本') || typeLower.includes('text')) {
    return 'text/plain; charset=utf-8';
  }
  return 'application/octet-stream';
};

// 下载文件
const downloadFile = () => {
  log.info('下载文件');
  if (usingMockData.value) {
    log.warn('模拟环境无法下载');
    ElMessage.info('模拟环境无法下载');
    return;
  }
  ElMessage.warning('下载功能需要重新实现');
};

// 分页处理
const handleSizeChange = (size: number) => {
  log.info('变更每页显示条数', { pageSize: size });
  pagination.pageSize = size;
  log.info('重新加载资料列表');
  fetchMaterials();
};

const handleCurrentChange = (current: number) => {
  log.info('变更当前页码', { currentPage: current });
  pagination.currentPage = current;
  log.info('重新加载资料列表');
  fetchMaterials();
};

// 重连机制
const startReconnectTimer = () => {
  log.info('启动重连定时器');
  if (reconnectTimer) {
    clearInterval(reconnectTimer);
  }
  reconnectTimer = setInterval(async () => {
    log.info('执行重连检查');
    if (usingMockData.value && !loading.value) {
      try {
        log.info('尝试连接后端API');
        await axios.get('/material', { timeout: 5000 });
        log.info('后端API连接成功');
        fetchMaterials();
        ElMessage.success('已连接到后端');
      } catch (error) {
        log.warn('后端API连接失败，继续使用模拟数据', { error });
      }
    }
  }, 10000);
};

// 组件挂载
onMounted(async () => {
  log.info('组件挂载，开始获取资料列表');
  await fetchMaterials();
  if (usingMockData.value) {
    log.info('使用模拟数据，启动重连机制');
    startReconnectTimer();
  }
  
  // 键盘事件
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
      e.preventDefault();
      (document.querySelector('.el-input__inner') as HTMLInputElement)?.focus();
    }
    if (e.key === 'Escape' && dialogVisible.value) {
      dialogVisible.value = false;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'n' && !dialogVisible.value) {
      e.preventDefault();
      showDialog(false);
    }
  });
});

// 组件卸载
onUnmounted(() => {
  log.info('组件卸载，清理定时器');
  if (reconnectTimer) {
    clearInterval(reconnectTimer);
    log.info('定时器已清理');
  }
});
</script>

<style scoped>
.material-management { padding: 20px; }
.header-section { display: flex; justify-content: space-between; margin-bottom: 20px; }
.toolbar { display: flex; justify-content: space-between; margin-bottom: 20px; }
.pagination { margin-top: 20px; text-align: right; }
.file-info { margin-top: 10px; padding: 10px; background: #f5f7fa; border-radius: 4px; }
.preview-content { padding: 20px; max-height: 600px; overflow-y: auto; }
.video-preview {
  position: relative;
}

.video-preview video {
  width: 100%;
  outline: none;
}

.loading-indicator {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 10px 20px;
  border-radius: 4px;
  z-index: 10;
}

.error-message {
  background: #fef0f0;
  border: 1px solid #fbc4c4;
  border-radius: 4px;
  padding: 15px;
  text-align: center;
  margin-top: 10px;
  color: #e74c3c;
}
.audio-preview audio {
  width: 100%;
  outline: none;
}
</style>
