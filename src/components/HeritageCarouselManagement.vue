<template>
  <div class="carousel-management">
    <div class="header-section">
      <h2>非遗首页宣传影图</h2>
    </div>
    
    <!-- 操作工具栏 -->
    <div class="toolbar">
      <el-button type="primary" @click="showDialog(false)" :loading="loading">新增轮播图</el-button>
    </div>
    
    <!-- 轮播图列表 -->
    <el-card>
      <el-table :data="carouselItems" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="类型" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.type === 'image' ? 'success' : 'warning'">
              {{ scope.row.type === 'image' ? '图片' : '视频' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="轮播图" width="200">
          <template #default="scope">
            <div v-if="scope.row.type === 'image'">
              <el-image
                :src="getCarouselImageUrl(scope.row.id)"
                :preview-src-list="[getCarouselImageUrl(scope.row.id)]"
                style="width: 150px; height: 80px; object-fit: cover; cursor: pointer;"
              />
            </div>
            <div v-else>
              <video
                :src="getCarouselVideoUrl(scope.row.id)"
                controls
                style="width: 150px; height: 80px; object-fit: cover; cursor: pointer;"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="标题" min-width="150">
          <template #default="scope">
            {{ scope.row.title || '无标题' }}
          </template>
        </el-table-column>
        <el-table-column label="描述" min-width="200">
          <template #default="scope">
            {{ scope.row.description || '无描述' }}
          </template>
        </el-table-column>
        <el-table-column label="链接" min-width="150">
          <template #default="scope">
            <el-link :href="scope.row.link" target="_blank">{{ scope.row.link || '无链接' }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button size="small" type="primary" @click="editCarouselItem(scope.row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteCarouselItem(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 新增/编辑轮播图对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditing ? '编辑轮播项' : '新增轮播项'"
      width="600px"
    >
      <el-form :model="carouselForm" :rules="rules" ref="carouselFormRef" label-width="100px">
        <!-- 类型选择 -->
        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="carouselForm.type">
            <el-radio label="image">图片</el-radio>
            <el-radio label="video">视频</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <!-- 文件上传 -->
        <el-form-item label="文件">
          <el-upload
            class="avatar-uploader"
            :auto-upload="false"
            :on-change="handleFileChange"
            :show-file-list="true"
            :accept="carouselForm.type === 'image' ? 'image/*' : 'video/*'"
            :file-list="fileList"
            multiple
          >
            <el-button size="small" type="primary">{{ carouselForm.type === 'image' ? '选择图片' : '选择视频' }}</el-button>
            <div slot="tip" class="el-upload__tip">
              {{ carouselForm.type === 'image' ? '支持JPG、PNG等格式' : '支持MP4等格式' }}，可批量上传
            </div>
          </el-upload>
          
          <!-- 预览 -->
          <div v-if="previewImageUrl" class="image-preview">
            <img :src="previewImageUrl" alt="图片预览" style="width: 100%; max-height: 200px; object-fit: cover; margin-top: 10px;" />
          </div>
          <div v-else-if="previewVideoUrl" class="video-preview">
            <video :src="previewVideoUrl" controls style="width: 100%; max-height: 200px; margin-top: 10px;" />
          </div>
        </el-form-item>
        
        <!-- 标题 -->
        <el-form-item label="标题" prop="title">
          <el-input v-model="carouselForm.title" placeholder="请输入轮播标题" />
        </el-form-item>
        
        <!-- 描述 -->
        <el-form-item label="描述">
          <el-input
            v-model="carouselForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入轮播描述"
          />
        </el-form-item>
        
        <!-- 跳转链接 -->
        <el-form-item label="跳转链接">
          <el-input
            v-model="carouselForm.link"
            placeholder="请输入跳转链接，例如：/heritage/24-solar-terms"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="loading">{{ isEditing ? '更新' : '确定' }}</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from '../utils/axios';
import type { UploadFile } from 'element-plus';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.info(`[HeritageCarouselManagement] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[HeritageCarouselManagement] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[HeritageCarouselManagement] ${message}`, error);
  }
};

// 定义轮播图数据类型
interface HeritageCarousel {
  id: number;
  type: string; // image/video
  image?: string; // 文件系统中的相对路径
  video?: string; // 文件系统中的相对路径
  title?: string; // 轮播标题
  description?: string; // 轮播描述
  link?: string; // 跳转链接
}

// 响应式数据
const carouselItems = ref<HeritageCarousel[]>([]);
const dialogVisible = ref(false);
const isEditing = ref(false);
const carouselFormRef = ref();
const fileList = ref<UploadFile[]>([]);
const selectedFile = ref<File | null>(null);
const previewImageUrl = ref<string>('');
const previewVideoUrl = ref<string>('');
const loading = ref(false);

// 表单数据类型
interface CarouselForm {
  id: number | undefined;
  type: string; // image/video
  title: string;
  description: string;
  link: string;
  image: string;
  video: string;
}

// 表单数据
const carouselForm = reactive<CarouselForm>({
  id: undefined,
  type: 'image',
  title: '',
  description: '',
  link: '',
  image: '',
  video: ''
});

// 表单验证规则
const rules = {
  type: [
    { required: true, message: '请选择类型', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入标题', trigger: 'blur' }
  ]
};

// 获取轮播图图片URL
const getCarouselImageUrl = (id: number) => {
  const actualId = id.toString().replace(/[^0-9]/g, '');
  return `http://localhost:8082/api/heritage/carousel/image/${actualId}`;
};

// 辅助函数：获取文件扩展名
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

// 获取轮播视频URL
const getCarouselVideoUrl = (id: number) => {
  const actualId = id.toString().replace(/[^0-9]/g, '');
  return `http://localhost:8082/api/heritage/carousel/video/${actualId}`;
};

// 处理文件选择
const handleFileChange = (uploadFiles: UploadFile | UploadFile[]) => {
  log.info('文件选择变化', { files: uploadFiles });
  
  // 处理单个文件或多个文件
  const files = Array.isArray(uploadFiles) ? uploadFiles : [uploadFiles];
  fileList.value = files;
  
  // 只处理第一个文件用于预览
  const firstFile = files[0];
  if (firstFile && firstFile.raw) {
    selectedFile.value = firstFile.raw as File;
    
    // 生成预览URL
    const reader = new FileReader();
    reader.onload = (e) => {
      if (carouselForm.type === 'image') {
        previewImageUrl.value = e.target?.result as string;
        previewVideoUrl.value = '';
      } else {
        previewVideoUrl.value = e.target?.result as string;
        previewImageUrl.value = '';
      }
    };
    reader.readAsDataURL(firstFile.raw);
    
    log.info('文件已选择', { fileName: firstFile.name });
  }
};

// 编辑轮播图
const editCarouselItem = (carousel: HeritageCarousel) => {
  log.info('打开编辑轮播图对话框', { carouselId: carousel.id });
  isEditing.value = true;
  carouselForm.id = carousel.id;
  carouselForm.type = carousel.type;
  carouselForm.title = carousel.title || '';
  carouselForm.description = carousel.description || '';
  carouselForm.link = carousel.link || '';
  fileList.value = [];
  selectedFile.value = null;
  previewImageUrl.value = '';
  previewVideoUrl.value = '';
  dialogVisible.value = true;
  log.info('编辑表单已准备', { carouselId: carousel.id });
};

// 重置表单
const resetForm = () => {
  log.info('重置表单数据');
  if (carouselFormRef.value) {
    carouselFormRef.value.resetFields();
  }
  carouselForm.id = undefined;
  carouselForm.type = 'image';
  carouselForm.title = '';
  carouselForm.description = '';
  carouselForm.link = '';
  fileList.value = [];
  selectedFile.value = null;
  previewImageUrl.value = '';
  previewVideoUrl.value = '';
};

// 显示对话框
const showDialog = (editing: boolean, row?: HeritageCarousel) => {
  log.info(`显示${editing ? '编辑' : '新增'}轮播图对话框`, row ? { carouselId: row.id } : undefined);
  dialogVisible.value = false;
  setTimeout(() => {
    resetForm();
    isEditing.value = editing;
    if (editing && row) {
      editCarouselItem(row);
    } else {
      dialogVisible.value = true;
    }
  }, 100);
};

// 提交表单
const submitForm = async () => {
  log.info(`${isEditing.value ? '编辑' : '新增'}轮播项开始`);
  
  loading.value = true;
  try {
    // 检查是否选择了文件
    if (fileList.value.length === 0) {
      log.warn('未选择文件，提示用户');
      ElMessage.warning(`请选择要上传的${carouselForm.type === 'image' ? '图片' : '视频'}`);
      return;
    }
    
    log.info('文件已选择，准备提交', { fileCount: fileList.value.length });
    
    // 如果是批量上传，使用batch接口
    if (fileList.value.length > 1) {
      log.info('批量上传轮播项', { fileCount: fileList.value.length });
      
      // 处理批量上传
      const formData = new FormData();
      
      // 添加文件
      fileList.value.forEach(file => {
        if (file.raw) {
          formData.append('files', file.raw);
        }
      });
      
      // 添加其他字段
      formData.append('type', carouselForm.type);
      formData.append('title', carouselForm.title);
      formData.append('description', carouselForm.description);
      formData.append('link', carouselForm.link);
      
      // 调用批量上传接口
      const response = await axios.post('/heritage/carousel/batch', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      log.info('批量新增轮播项成功', { response: response.data });
      ElMessage.success(`成功上传 ${fileList.value.length} 个轮播项`);
    } else {
      // 单个上传
      const formData = new FormData();
      
      // 添加文件
      if (selectedFile.value) {
        const fileKey = carouselForm.type === 'image' ? 'image' : 'video';
        formData.append(fileKey, selectedFile.value);
      }
      
      // 添加其他字段
      formData.append('type', carouselForm.type);
      formData.append('title', carouselForm.title);
      formData.append('description', carouselForm.description);
      formData.append('link', carouselForm.link);
      
      if (isEditing.value && carouselForm.id) {
        // 更新轮播项
        log.info('更新轮播项', { carouselId: carouselForm.id });
        const response = await axios.put(`/heritage/carousel/${carouselForm.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        log.info('更新轮播项成功', { carouselId: carouselForm.id, response: response.data });
        ElMessage.success('更新轮播项成功');
      } else {
        // 新增轮播项
        log.info('新增轮播项');
        const response = await axios.post('/heritage/carousel', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        log.info('新增轮播项成功', { response: response.data });
        ElMessage.success('新增轮播项成功');
      }
    }
    
    dialogVisible.value = false;
    fetchCarouselItems();
  } catch (error: any) {
    log.error(`${isEditing.value ? '编辑' : '新增'}轮播项失败`, { error });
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
      ElMessage.error(`${isEditing.value ? '编辑' : '新增'}轮播项失败: ${error.message}`);
    }
  } finally {
    loading.value = false;
  }
};

// 删除轮播图
const deleteCarouselItem = async (id: number) => {
  log.info('删除轮播图确认', { carouselId: id });
  try {
    await ElMessageBox.confirm('确定要删除这个轮播图吗？', '删除轮播图', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    
    log.info('删除轮播图', { carouselId: id });
    loading.value = true;
    const response = await axios.delete(`/heritage/carousel/${id}`);
    log.info('删除轮播图成功', { carouselId: id, response: response.data });
    ElMessage.success('删除轮播图成功');
    fetchCarouselItems();
  } catch (error: any) {
    if (error === 'cancel') {
      log.info('删除轮播图已取消', { carouselId: id });
      return;
    }
    log.error('删除轮播图失败', { carouselId: id, error });
    ElMessage.error('删除轮播图失败');
  } finally {
    loading.value = false;
  }
};

// 获取轮播图列表
const fetchCarouselItems = async () => {
  log.info('开始获取轮播图列表');
  loading.value = true;
  try {
    const response = await axios.get('/heritage/carousel');
    log.info('获取轮播图列表成功', { count: response.data.length });
    carouselItems.value = response.data;
    
    // 检查数据格式和URL，处理视频路径
    carouselItems.value.forEach(item => {
      log.info('轮播图项', { 
        id: item.id, 
        type: item.type, 
        image: item.image || '不存在',
        video: item.video || '不存在'
      });
      
      if (item.type === 'image') {
        log.info('生成的图片URL', { url: getCarouselImageUrl(item.id) });
      } else {
        // 处理视频路径，提取文件名和扩展名
        const videoPath = item.video || '';
        if (videoPath) {
          // 提取文件名
          const fileName = videoPath.split('/').pop()?.split('\\').pop() || videoPath;
          // 提取扩展名
          const ext = getFileExtension(fileName);
          log.info('视频文件信息', { 
            id: item.id, 
            videoPath: videoPath, 
            fileName: fileName, 
            ext: ext 
          });
        }
        log.info('生成的视频URL', { url: getCarouselVideoUrl(item.id) });
      }
    });
  } catch (error: any) {
    log.error('获取轮播图列表失败', { error });
    ElMessage.error('获取轮播图列表失败');
  } finally {
    loading.value = false;
  }
};

// 组件挂载时获取轮播图列表
onMounted(() => {
  log.info('组件挂载，开始获取轮播图列表');
  fetchCarouselItems();
});
</script>

<style scoped>
.carousel-management {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-section h2 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.toolbar {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 20px;
}

.image-preview {
  margin-top: 10px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

/* 适配小屏幕 */
@media (max-width: 768px) {
  .carousel-management {
    padding: 10px;
  }
  
  .header-section h2 {
    font-size: 20px;
  }
  
  .toolbar {
    flex-direction: column;
    gap: 10px;
  }
}
</style>