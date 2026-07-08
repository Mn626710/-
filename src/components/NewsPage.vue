<template>
  <div class="news-page">
    <!-- 面包屑导航 -->
    <div class="breadcrumb">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item>资讯</el-breadcrumb-item>
        <el-breadcrumb-item>新闻动态</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 页面标题 -->
    <h2 class="page-title">新闻动态</h2>

    <!-- 新闻分类标签 -->
    <div class="news-tabs">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="全部" name="all"></el-tab-pane>
        <el-tab-pane label="要闻" name="important"></el-tab-pane>
        <el-tab-pane label="地方新闻" name="local"></el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新闻列表 -->
    <div class="news-list">
      <!-- 火虎舞2026年观赏指南 -->
      <el-card class="news-card">
        <div class="news-content">
          <h3 class="news-title">
            <a href="#" @click.prevent="viewNewsDetail('huohu-2026')">
              2026年火虎舞观赏指南
            </a>
          </h3>
          <div class="news-meta">
            <span class="news-date">2025-12-19</span>
            <span class="news-source">来源：中国非物质文化遗产网</span>
          </div>
          <div class="news-summary">
            以下是火虎舞（含邹城火虎、凤台火老虎）的最新核心资讯，涵盖2025年演出、传播破圈、传承创新与保护进展，以及2026年观赏指南。
          </div>
        </div>
      </el-card>

      <!-- 其他新闻示例 -->
      <el-card class="news-card">
        <div class="news-content">
          <h3 class="news-title">
            <a href="#" @click.prevent="viewNewsDetail('news-2')">
              习近平：民族的特色，很古朴也很时尚
            </a>
          </h3>
          <div class="news-meta">
            <span class="news-date">2025-03-18</span>
            <span class="news-source">来源：新华社</span>
          </div>
          <div class="news-summary">
            3月17日下午，习近平总书记在贵州黔东南苗族侗族自治州考察了黎平县肇兴侗寨，了解当地加强基层党建引领乡村治理、保护传承民族传统文化、推进乡村全面振兴等情况。
          </div>
        </div>
      </el-card>
    </div>

    <!-- 新闻详情对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="selectedNews?.title || '新闻详情'"
      width="80%"
      :close-on-click-modal="false"
    >
      <div v-if="selectedNews" class="news-detail-content">
        <div class="detail-header">
          <h2>{{ selectedNews.title }}</h2>
          <div class="detail-meta">
            <span class="detail-date">{{ selectedNews.date }}</span>
            <span class="detail-source">{{ selectedNews.source }}</span>
          </div>
        </div>
        <div class="detail-body" v-html="selectedNews.content"></div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

// 新闻数据类型
interface NewsItem {
  id: string;
  title: string;
  date: string;
  source: string;
  summary: string;
  content: string;
  category: string;
}

// 响应式数据
const activeTab = ref('all');
const dialogVisible = ref(false);
const selectedNews = ref<NewsItem | null>(null);

// 新闻数据
const newsData: NewsItem[] = [
  {
    id: 'huohu-2026',
    title: '2026年火虎舞观赏指南',
    date: '2025-12-19',
    source: '中国非物质文化遗产网',
    summary: '以下是火虎舞（含邹城火虎、凤台火老虎）的最新核心资讯，涵盖2025年演出、传播破圈、传承创新与保护进展，以及2026年观赏指南。',
    category: 'important',
    content: `
      <h3>一、2025年核心演出动态</h3>
      <table border="1" style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr>
            <th>流派</th>
            <th>时间</th>
            <th>地点</th>
            <th>关键内容亮点</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>邹城火虎</td>
            <td>2025.2.16</td>
            <td>邹城上九山古村</td>
            <td>时隔四年复演，周家班出演，3600根火捻，"人虎相搏"经典桥段</td>
          </tr>
          <tr>
            <td>凤台火老虎</td>
            <td>2025.1.30</td>
            <td>凤台县人才公园</td>
            <td>国家级非遗展演，虎狮相斗，火虎"跳塘灭火"叙事</td>
          </tr>
          <tr>
            <td>邹城火虎</td>
            <td>2025.8.21</td>
            <td>邹城太平镇</td>
            <td>博主南翔联合元气森林呈现，全网播放破亿，登抖音热榜TOP1</td>
          </tr>
        </tbody>
      </table>

      <h3>二、传播破圈：青年博主推动"火虎"走红</h3>
      <p>2025年8月，博主"南翔不爱吃饭"发布邹城火虎记录视频，全网播放量超1亿，话题登上抖音热榜TOP1，带动非遗热度与文旅关注。</p>
      <p><strong>核心细节：</strong>表演需当天搓制3600根火捻，虎衣重约50斤，表演者15分钟内完成全套动作，承受高温与体能极限。</p>
      <p><strong>联动品牌：</strong>元气森林"非遗充电计划"提供支持，半年内4次到访邹城，筹备2年完成拍摄。</p>

      <h3>三、传承与创新：安全升级 + 技艺改良</h3>
      <h4>道具与安全革新</h4>
      <p>邹城：传承人周长来改用阻燃碳纤维骨架、冷光烟花替代传统火捻，配合无人机灯光秀，降低风险、提升视觉效果。</p>
      <p>凤台：优化防火衣与防护面具，保留"21块泡桐板 + 数千火捻"传统结构，强化表演者培训。</p>

      <h4>人才培养困境与举措</h4>
      <p><strong>痛点：</strong>表演高危、周期长、年轻人参与意愿低，邹城火虎曾沉寂十余年。</p>
      <p><strong>突破：</strong>邹城启动"火虎训练营"，首批20名学员中Z世代过半；凤台非遗中心开展传承人培训，纳入文旅研学课程。</p>

      <h4>工艺标准化</h4>
      <p>火捻配方：木炭粉 + 特殊粘合剂，确保燃烧稳定、火花可控，单场用量统一为3600根，流程标准化。</p>

      <h3>四、保护与文旅融合进展</h3>
      <h4>非遗级别与政策</h4>
      <p>凤台火老虎：国家级非遗扩展项目，获专项资金支持，纳入省级文旅推广名录。</p>
      <p>邹城火虎：山东省第二批非遗，2025年纳入"齐鲁非遗活化计划"，获文创开发补贴。</p>

      <h4>文旅融合案例</h4>
      <p>邹城：上九山古村将火虎表演列为春节/元宵固定项目，配套民俗市集与非遗体验工坊。</p>
      <p>凤台：人才公园设"火老虎文化广场"，常态化展演 + 非遗研学，带动周边消费。</p>

      <h4>数字化记录</h4>
      <p>2025年9月，邹城火虎完成3D建模与数字档案建设，用于线上展示与教学，解决道具遗失难题。</p>

      <h3>五、2026年火虎舞观赏指南</h3>
      <h4>核心演出信息（2026年春节/民俗档）</h4>
      <table border="1" style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead>
          <tr>
            <th>表演流派</th>
            <th>预计演出时间</th>
            <th>演出地点</th>
            <th>核心看点</th>
            <th>表演时长</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>山东邹城火虎（周家班）</td>
            <td>农历正月十五（元宵节）晚19:30-21:00</td>
            <td>邹城上九山古村中心广场</td>
            <td>李存孝打虎经典桥段，3600根火捻齐燃，人虎相搏 + 锣鼓鞭炮伴奏</td>
            <td>单场10-15分钟（含民俗暖场表演）</td>
          </tr>
          <tr>
            <td>安徽凤台火老虎</td>
            <td>农历正月初十晚19:00-20:30</td>
            <td>凤台县人才公园火老虎文化广场</td>
            <td>虎狮斗叙事表演，火虎跳塘灭火仪式，淮河民俗特色</td>
            <td>单场12分钟左右</td>
          </tr>
          <tr>
            <td>邹城火虎加演场</td>
            <td>农历二月初二（龙抬头）晚19:00起</td>
            <td>邹城太平镇文化广场</td>
            <td>非遗专场展演，搭配高跷、舞龙灯等民俗综合演出</td>
            <td>10分钟/场，共2场</td>
          </tr>
        </tbody>
      </table>

      <h4>预约方式与票务信息</h4>
      <ol>
        <li>
          <strong>邹城上九山古村场次</strong>
          <ul>
            <li>预约渠道："邹城文旅"微信公众号 → 菜单栏"文旅服务"→"火虎舞预约"</li>
            <li>预约时间：演出前7天开放（例：正月十五场正月初八开始预约）</li>
            <li>票务类型：免费预约制，每人限约2张，需实名登记（身份证 + 手机号）</li>
            <li>注意：预约成功后凭核销码入场，开场前30分钟停止核销</li>
          </ul>
        </li>
        <li>
          <strong>凤台县人才公园场次</strong>
          <ul>
            <li>预约渠道："凤台文旅"官方小程序 → "民俗展演预约"板块</li>
            <li>预约时间：演出前5天开放，额满即止</li>
            <li>辅助方式：现场少量余票（限100张），演出前1小时线下排队领取</li>
          </ul>
        </li>
        <li>
          <strong>邹城太平镇加演场</strong>
          <ul>
            <li>预约渠道："邹鲁文旅"抖音号直播间预约</li>
            <li>特别说明：需关注直播间预告，预约后需转发非遗推广视频方可核销</li>
          </ul>
        </li>
      </ol>

      <h4>现场观赏安全须知</h4>
      <ul>
        <li>必须与表演区保持≥20米安全距离，禁止跨越安全隔离带，听从工作人员引导有序站位。</li>
        <li>穿棉质等不易燃衣物，避免穿化纤材质；勿携带易燃物品、无人机等进入观演区。</li>
        <li>儿童需由成人全程陪同，禁止在人群中追逐打闹；老人、孕妇建议选择观演区后排安全位置。</li>
        <li>现场配备灭火助手和消防设施，若遇火花飞溅，请勿惊慌，保持原位或按指引疏散，切勿推挤。</li>
        <li>禁止使用闪光灯近距离拍摄表演者，避免影响其视线；拍摄时手机等设备需拿稳，防止掉落。</li>
      </ul>

      <h4>观演实用贴士</h4>
      <ul>
        <li><strong>交通建议：</strong>邹城上九山古村可乘邹城19路公交直达景区门口，建议18:30前抵达，避开高峰期拥堵；凤台人才公园可乘3路、8路公交至"人才公园站"，周边有临时停车场。</li>
        <li><strong>装备准备：</strong>夜间气温较低，建议穿戴保暖衣物；可携带小手电筒（避免强光照射表演区），勿带打火机等火源。</li>
        <li><strong>配套体验：</strong>邹城上九山古村场次可搭配逛民俗市集，体验火捻制作非遗工坊；凤台场次周边设淮河民俗展区，可免费参观火老虎道具复刻品。</li>
        <li><strong>时长提示：</strong>火虎舞核心表演仅10余分钟（受火捻燃烧时间限制），需提前到场观看暖场表演，避免错过正场。</li>
      </ul>

      <h4>最新动态获取渠道</h4>
      <ul>
        <li>官方公众号：邹城文旅、凤台文旅（实时更新演出调整、预约提醒）</li>
        <li>咨询电话：邹城非遗中心 0537-5212XXX；凤台非遗保护中心 0554-868XXXX</li>
        <li>注意：若遇雨天等恶劣天气，演出可能顺延，将通过预约渠道推送通知</li>
      </ul>

      <h3>六、风险提示与观赏建议</h3>
      <p>表演多在夜间，需遵守现场安全指引，与表演区保持安全距离。</p>
      <p>火虎演出为高危民俗，场次稀少，可关注当地文旅局公众号（如"邹城文旅""凤台文旅"）获取预告。</p>
      <p>2026年春节档预计加演：邹城上九山古村、凤台人才公园将设专场，建议提前预约。</p>
    `
  },
  {
    id: 'news-2',
    title: '习近平：民族的特色，很古朴也很时尚',
    date: '2025-03-18',
    source: '新华社',
    summary: '3月17日下午，习近平总书记在贵州黔东南苗族侗族自治州考察了黎平县肇兴侗寨，了解当地加强基层党建引领乡村治理、保护传承民族传统文化、推进乡村全面振兴等情况。',
    category: 'important',
    content: `
      <p>新华社贵阳3月17日电 3月17日下午，习近平总书记在贵州黔东南苗族侗族自治州考察了黎平县肇兴侗寨，了解当地加强基层党建引领乡村治理、保护传承民族传统文化、推进乡村全面振兴等情况。</p>
      <p>习近平指出，民族的就是世界的。特色苗绣既传统又时尚，既是文化又是产业，不仅能够弘扬传统文化，而且能够推动乡村振兴，要把包括苗绣在内的民族传统文化传承好、发展好。</p>
      <p>考察中，习近平沿着石板路步行，先后参观了肇兴镇堂安村卫生室、堂安侗族生态博物馆、肇兴侗寨鼓楼群，了解当地推动文旅融合、带动村民增收等情况。他强调，乡村振兴是包括产业振兴、人才振兴、文化振兴、生态振兴、组织振兴的全面振兴，希望大家继续努力，把乡村振兴这篇大文章做好。</p>
      <p>习近平总书记的到来，让当地干部群众深受鼓舞。大家表示，要牢记总书记嘱托，立足资源禀赋，发展特色产业，保护好民族传统文化，努力实现共同富裕。</p>
    `
  }
];

// 查看新闻详情
const viewNewsDetail = (newsId: string) => {
  const news = newsData.find(item => item.id === newsId);
  if (news) {
    selectedNews.value = news;
    dialogVisible.value = true;
  } else {
    ElMessage.error('新闻不存在');
  }
};

// 切换标签页
const handleTabChange = (tab: any) => {
  console.log('切换到标签页:', tab);
  // 这里可以添加根据标签过滤新闻的逻辑
};
</script>

<style scoped>
.news-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  min-height: 100vh;
  background-color: #f5f7fa;
}

.breadcrumb {
  margin-bottom: 20px;
  font-size: 14px;
  color: #606266;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 30px;
  padding-bottom: 10px;
  border-bottom: 2px solid #409eff;
}

.news-tabs {
  margin-bottom: 30px;
}

.news-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.news-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.news-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px 0 rgba(0, 0, 0, 0.15);
}

.news-content {
  padding: 20px;
}

.news-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 10px;
}

.news-title a {
  color: #303133;
  text-decoration: none;
  transition: color 0.3s ease;
}

.news-title a:hover {
  color: #409eff;
}

.news-meta {
  font-size: 14px;
  color: #909399;
  margin-bottom: 10px;
  display: flex;
  gap: 20px;
}

.news-summary {
  font-size: 16px;
  color: #606266;
  line-height: 1.6;
}

.news-detail-content {
  padding: 20px 0;
}

.detail-header {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid #ebeef5;
}

.detail-header h2 {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 10px;
}

.detail-meta {
  font-size: 14px;
  color: #909399;
  display: flex;
  gap: 20px;
}

.detail-body {
  font-size: 16px;
  color: #606266;
  line-height: 1.8;
}

.detail-body h3 {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 25px 0 15px 0;
}

.detail-body h4 {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  margin: 20px 0 10px 0;
}

.detail-body p {
  margin: 10px 0;
}

.detail-body ul,
.detail-body ol {
  margin: 15px 0;
  padding-left: 25px;
}

.detail-body li {
  margin: 8px 0;
}

.detail-body table {
  width: 100%;
  border-collapse: collapse;
  margin: 20px 0;
  background-color: white;
}

.detail-body th,
.detail-body td {
  padding: 12px;
  border: 1px solid #ebeef5;
  text-align: left;
}

.detail-body th {
  background-color: #f5f7fa;
  font-weight: bold;
  color: #303133;
}

.detail-body strong {
  color: #303133;
}
</style>
