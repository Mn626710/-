<template>
  <div class="decorative-title">
    <div class="title-frame">
      <div class="corner top-left"></div>
      <div class="corner top-right"></div>
      <div class="corner bottom-left"></div>
      <div class="corner bottom-right"></div>
      <h2 class="title-text">{{ title }}</h2>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps({
  title: {
    type: String,
    required: true
  }
});
</script>

<style scoped>
.decorative-title {
  display: flex;
  justify-content: center;
  margin: 20px 0;
}

.title-frame {
  position: relative;
  background-color: #c62f2f;
  color: white;
  padding: 20px 60px;
  border: 2px solid #8b1515;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  display: inline-block;
}

.title-text {
  margin: 0;
  font-size: 28px;
  font-weight: bold;
  text-align: center;
  letter-spacing: 2px;
}

/* 四角装饰 */
.corner {
  position: absolute;
  width: 20px;
  height: 20px;
  border: 2px solid #8b1515;
}

.corner.top-left {
  top: -8px;
  left: -8px;
  border-right: none;
  border-bottom: none;
}

.corner.top-right {
  top: -8px;
  right: -8px;
  border-left: none;
  border-bottom: none;
}

.corner.bottom-left {
  bottom: -8px;
  left: -8px;
  border-right: none;
  border-top: none;
}

.corner.bottom-right {
  bottom: -8px;
  right: -8px;
  border-left: none;
  border-top: none;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .title-frame {
    padding: 15px 40px;
  }
  
  .title-text {
    font-size: 24px;
  }
  
  .corner {
    width: 16px;
    height: 16px;
  }
  
  .corner.top-left,
  .corner.top-right {
    top: -6px;
  }
  
  .corner.bottom-left,
  .corner.bottom-right {
    bottom: -6px;
  }
  
  .corner.top-left,
  .corner.bottom-left {
    left: -6px;
  }
  
  .corner.top-right,
  .corner.bottom-right {
    right: -6px;
  }
}

@media (max-width: 480px) {
  .title-frame {
    padding: 12px 30px;
  }
  
  .title-text {
    font-size: 20px;
  }
  
  .corner {
    width: 12px;
    height: 12px;
  }
  
  .corner.top-left,
  .corner.top-right {
    top: -4px;
  }
  
  .corner.bottom-left,
  .corner.bottom-right {
    bottom: -4px;
  }
  
  .corner.top-left,
  .corner.bottom-left {
    left: -4px;
  }
  
  .corner.top-right,
  .corner.bottom-right {
    right: -4px;
  }
}
</style>