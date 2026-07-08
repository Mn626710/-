<template>
  <div class="exhibition-upload">
    <!-- 顶部导航栏 -->
    <header class="upload-header">
      <div class="header-left">
        <h1>上传非遗展览活动</h1>
      </div>
      <div class="header-right">
        <button class="back-btn" @click="goBack">返回仪表盘</button>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <main class="upload-content">
      <div class="upload-form-container">
        <form @submit.prevent="handleSubmit">
          <!-- 基本信息 -->
          <section class="form-section">
            <h2>基本信息</h2>
            <div class="form-grid">
              <div class="form-item">
                <label for="title">展览标题 *</label>
                <input 
                  type="text" 
                  id="title" 
                  v-model="formData.title" 
                  placeholder="请输入展览标题"
                  required
                >
                <span v-if="errors.title" class="error-text">{{ errors.title }}</span>
              </div>
              
              <div class="form-item">
                <label for="location">展览地点 *</label>
                <input 
                  type="text" 
                  id="location" 
                  v-model="formData.location" 
                  placeholder="请输入展览地点"
                  required
                >
                <span v-if="errors.location" class="error-text">{{ errors.location }}</span>
              </div>
              
              <div class="form-item">
                <label for="startDate">开始日期 *</label>
                <input 
                  type="date" 
                  id="startDate" 
                  v-model="formData.startDate" 
                  required
                >
                <span v-if="errors.startDate" class="error-text">{{ errors.startDate }}</span>
              </div>
              
              <div class="form-item">
                <label for="endDate">结束日期 *</label>
                <input 
                  type="date" 
                  id="endDate" 
                  v-model="formData.endDate" 
                  required
                >
                <span v-if="errors.endDate" class="error-text">{{ errors.endDate }}</span>
              </div>
              
              <div class="form-item">
                <label for="maxParticipants">最大参与人数 *</label>
                <input 
                  type="number" 
                  id="maxParticipants" 
                  v-model="formData.maxParticipants" 
                  placeholder="请输入最大参与人数"
                  required
                  min="1"
                >
                <span v-if="errors.maxParticipants" class="error-text">{{ errors.maxParticipants }}</span>
              </div>
            </div>
          </section>

          <!-- 展览描述 -->
          <section class="form-section">
            <h2>展览描述</h2>
            <div class="form-item full-width">
              <label for="description">描述 *</label>
              <textarea 
                id="description" 
                v-model="formData.description" 
                placeholder="请详细描述展览内容、亮点和意义"
                rows="5"
                required
              ></textarea>
              <span v-if="errors.description" class="error-text">{{ errors.description }}</span>
            </div>
          </section>

          <!-- 图片上传 -->
          <section class="form-section">
            <h2>展览图片</h2>
            <div class="form-item full-width">
              <label for="image">上传图片 *</label>
              <div class="file-upload">
                <input 
                  type="file" 
                  id="image" 
                  @change="handleImageUpload" 
                  accept="image/*"
                  required
                >
                <div v-if="imagePreview" class="image-preview">
                  <img :src="imagePreview" alt="预览图片">
                  <button type="button" class="remove-image" @click="removeImage">移除</button>
                </div>
              </div>
              <span v-if="errors.image" class="error-text">{{ errors.image }}</span>
            </div>
          </section>

          <!-- 提交按钮 -->
          <section class="form-section">
            <div class="form-actions">
              <button type="submit" :disabled="loading" class="submit-btn">
                {{ loading ? '上传中...' : '提交审核' }}
              </button>
              <button type="button" @click="resetForm" class="reset-btn">重置</button>
            </div>
          </section>

          <!-- 提示信息 -->
          <div v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>
          <div v-if="successMessage" class="success-message">
            {{ successMessage }}
          </div>
        </form>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import axios from '../utils/axios';

// 日志记录
const log = {
  info: (message: string, data?: any) => {
    console.log(`[ExhibitionUpload] ${message}`, data);
  },
  warn: (message: string, data?: any) => {
    console.warn(`[ExhibitionUpload] ${message}`, data);
  },
  error: (message: string, error?: any) => {
    console.error(`[ExhibitionUpload] ${message}`, error);
  }
};

log.info('组件初始化');

const router = useRouter();
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const imagePreview = ref('');
let imageFile: File | null = null;

// 表单数据
const formData = reactive({
  title: '',
  description: '',
  location: '',
  startDate: '',
  endDate: '',
  maxParticipants: 0
});

// 错误信息
const errors = reactive({
  title: '',
  description: '',
  location: '',
  startDate: '',
  endDate: '',
  maxParticipants: '',
  image: ''
});

// 图片上传处理
const handleImageUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    imageFile = target.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.value = e.target?.result as string;
    };
    reader.readAsDataURL(imageFile);
  }
};

// 移除图片
const removeImage = () => {
  imagePreview.value = '';
  imageFile = null;
  const input = document.getElementById('image') as HTMLInputElement;
  if (input) {
    input.value = '';
  }
};

// 表单验证
const validateForm = (): boolean => {
  let isValid = true;
  
  // 重置错误信息
  Object.keys(errors).forEach(key => {
    (errors as any)[key] = '';
  });
  
  // 验证标题
  if (!formData.title.trim()) {
    errors.title = '展览标题不能为空';
    isValid = false;
  }
  
  // 验证描述
  if (!formData.description.trim()) {
    errors.description = '展览描述不能为空';
    isValid = false;
  }
  
  // 验证地点
  if (!formData.location.trim()) {
    errors.location = '展览地点不能为空';
    isValid = false;
  }
  
  // 验证开始日期
  if (!formData.startDate) {
    errors.startDate = '开始日期不能为空';
    isValid = false;
  }
  
  // 验证结束日期
  if (!formData.endDate) {
    errors.endDate = '结束日期不能为空';
    isValid = false;
  } else if (formData.endDate < formData.startDate) {
    errors.endDate = '结束日期不能早于开始日期';
    isValid = false;
  }
  
  // 验证最大参与人数
  if (formData.maxParticipants <= 0) {
    errors.maxParticipants = '最大参与人数必须大于0';
    isValid = false;
  }
  
  // 验证图片
  if (!imageFile) {
    errors.image = '请上传展览图片';
    isValid = false;
  }
  
  return isValid;
};

// 提交表单
const handleSubmit = async () => {
  // 清除之前的消息
  errorMessage.value = '';
  successMessage.value = '';
  
  // 表单验证
  if (!validateForm()) {
    return;
  }
  
  loading.value = true;
  
  try {
    // 创建FormData对象
    const form = new FormData();
    form.append('title', formData.title);
    form.append('description', formData.description);
    form.append('location', formData.location);
    form.append('startDate', formData.startDate);
    form.append('endDate', formData.endDate);
    form.append('maxParticipants', formData.maxParticipants.toString());
    form.append('image', imageFile as File);
    form.append('userId', localStorage.getItem('userId') || '');
    
    // 调用上传接口
    const response = await axios.post('/inheritor/exhibition/upload', form, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    if (response.status === 201) {
      successMessage.value = '展览活动上传成功，等待管理员审核';
      // 重置表单
      resetForm();
      // 3秒后跳转到仪表盘
      setTimeout(() => {
        router.push('/inheritor/dashboard');
      }, 3000);
    } else {
      errorMessage.value = '上传失败，请稍后重试';
    }
  } catch (error) {
    log.error('上传展览活动失败', error);
    errorMessage.value = '上传失败，请稍后重试';
  } finally {
    loading.value = false;
  }
};

// 重置表单
const resetForm = () => {
  formData.title = '';
  formData.description = '';
  formData.location = '';
  formData.startDate = '';
  formData.endDate = '';
  formData.maxParticipants = 0;
  removeImage();
  errorMessage.value = '';
  successMessage.value = '';
};

// 返回仪表盘
const goBack = () => {
  router.push('/inheritor/dashboard');
};
</script>

<style scoped>
/* 全局样式 */
.exhibition-upload {
  min-height: 100vh;
  background-color: #f5f5f5;
  font-family: 'Noto Serif SC', serif;
}

/* 顶部导航栏 */
.upload-header {
  background-color: #8b4513;
  color: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-left h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
}

.back-btn {
  background-color: rgba(255, 255, 255, 0.2);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  font-family: 'Noto Serif SC', serif;
}

.back-btn:hover {
  background-color: rgba(255, 255, 255, 0.3);
}

/* 主要内容区域 */
.upload-content {
  padding: 2rem;
  max-width: 1000px;
  margin: 0 auto;
}

.upload-form-container {
  background-color: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* 表单部分 */
.form-section {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #eee;
}

.form-section:last-child {
  border-bottom: none;
}

.form-section h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: #8b4513;
  font-size: 1.25rem;
  font-weight: 700;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.form-item {
  margin-bottom: 1rem;
}

.form-item.full-width {
  grid-column: 1 / -1;
}

.form-item label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #333;
}

.form-item input,
.form-item textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  box-sizing: border-box;
  font-size: 1rem;
  transition: border-color 0.2s;
  font-family: 'Noto Serif SC', serif;
}

.form-item input:focus,
.form-item textarea:focus {
  outline: none;
  border-color: #8b4513;
}

.form-item textarea {
  resize: vertical;
  min-height: 120px;
}

.error-text {
  display: block;
  color: #f56c6c;
  font-size: 0.8rem;
  margin-top: 0.25rem;
}

/* 文件上传 */
.file-upload {
  position: relative;
  border: 2px dashed #dcdfe6;
  border-radius: 4px;
  padding: 2rem;
  text-align: center;
  background-color: #f9f9f9;
  transition: border-color 0.2s;
}

.file-upload:hover {
  border-color: #8b4513;
}

.file-upload input[type="file"] {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.image-preview {
  position: relative;
  margin-top: 1rem;
}

.image-preview img {
  max-width: 100%;
  max-height: 300px;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.remove-image {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  border: none;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  transition: background-color 0.3s ease;
}

.remove-image:hover {
  background-color: rgba(0, 0, 0, 0.8);
}

/* 表单操作 */
.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.submit-btn {
  background-color: #8b4513;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: background-color 0.3s ease;
  font-family: 'Noto Serif SC', serif;
}

.submit-btn:hover:not(:disabled) {
  background-color: #654321;
}

.submit-btn:disabled {
  background-color: #d2b48c;
  cursor: not-allowed;
}

.reset-btn {
  background-color: #f0f0f0;
  color: #333;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: background-color 0.3s ease;
  font-family: 'Noto Serif SC', serif;
}

.reset-btn:hover {
  background-color: #e0e0e0;
}

/* 提示信息 */
.error-message {
  color: #f56c6c;
  margin-top: 1rem;
  padding: 1rem;
  background-color: #fef0f0;
  border: 1px solid #fbc4c4;
  border-radius: 4px;
  font-size: 0.9rem;
}

.success-message {
  color: #67c23a;
  margin-top: 1rem;
  padding: 1rem;
  background-color: #f0f9ff;
  border: 1px solid #95d4ff;
  border-radius: 4px;
  font-size: 0.9rem;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .upload-header {
    padding: 1rem;
  }

  .header-left h1 {
    font-size: 1.25rem;
  }

  .upload-content {
    padding: 1rem;
  }

  .upload-form-container {
    padding: 1.5rem;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-actions {
    flex-direction: column;
  }

  .form-actions button {
    width: 100%;
  }
}
</style>