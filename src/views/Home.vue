<template>
  <div class="home-container">
    <!-- 轮播图 -->
    <div class="carousel-section">
      <el-carousel height="450px" :interval="4000">
        <el-carousel-item v-for="item in carouselItems" :key="item.id">
          <div class="carousel-content" @click="goToDetail(item.link)">
            <img :src="item.image" :alt="item.title" class="carousel-image">
            <div class="carousel-overlay"></div>
            <div class="carousel-info">
              <h2>{{ item.title }}</h2>
              <p>{{ item.description }}</p>
              <el-button type="primary" size="large" class="carousel-btn">立即了解</el-button>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
    </div>

    <!-- 知识卡片区域 -->
    <div class="section knowledge-section">
      <div class="section-header">
        <h2 class="section-title">
          <el-icon><Reading /></el-icon>
          食品安全知识
        </h2>
        <p class="section-desc">全面了解食品安全相关知识，保障健康生活</p>
      </div>
      <el-row :gutter="24">
        <el-col :xs="12" :sm="6" v-for="card in knowledgeCards" :key="card.id">
          <el-card class="knowledge-card" shadow="hover" @click="goToKnowledge(card.categoryId)">
            <div class="card-icon">
              <el-icon :size="48">
                <component :is="card.icon" />
              </el-icon>
            </div>
            <h3>{{ card.title }}</h3>
            <p>{{ card.description }}</p>
            <div class="card-arrow">
              <el-icon><ArrowRight /></el-icon>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 最新资讯和热门课程 -->
    <div class="section content-section">
      <el-row :gutter="32">
        <!-- 最新资讯 -->
        <el-col :xs="24" :lg="12">
          <div class="news-section">
            <div class="section-header">
              <h2 class="section-title">
                <el-icon><Bell /></el-icon>
                最新资讯
              </h2>
              <el-button type="primary" text @click="router.push('/news')">查看更多</el-button>
            </div>
            <el-card class="news-card" shadow="hover">
              <ul class="news-list">
                <li v-for="news in latestNews" :key="news.id" @click="goToDetail(news.link)">
                  <div class="news-item">
                    <div class="news-badge">NEW</div>
                    <div class="news-content">
                      <div class="news-title">{{ news.title }}</div>
                      <div class="news-meta">
                        <span class="news-date">{{ news.date }}</span>
                        <span class="news-source">{{ news.source }}</span>
                      </div>
                    </div>
                    <el-icon class="news-arrow"><ArrowRight /></el-icon>
                  </div>
                </li>
              </ul>
            </el-card>
          </div>
        </el-col>

        <!-- 热门课程 -->
        <el-col :xs="24" :lg="12">
          <div class="course-section">
            <div class="section-header">
              <h2 class="section-title">
                <el-icon><VideoPlay /></el-icon>
                热门课程
              </h2>
              <el-button type="primary" text @click="router.push('/learning')">查看更多</el-button>
            </div>
            <el-card class="course-card" shadow="hover">
              <div class="course-list">
                <div v-for="course in popularCourses" :key="course.id" class="course-item"
                  @click="goToDetail(course.link)">
                  <div class="course-image">
                    <img v-if="course.cover" :src="course.cover" :alt="course.title" class="course-cover">
                    <div v-else class="course-placeholder">
                      <el-icon :size="32" color="white">
                        <component :is="course.icon" />
                      </el-icon>
                    </div>
                    <div class="course-play">
                      <el-icon><VideoPlay /></el-icon>
                    </div>
                  </div>
                  <div class="course-info">
                    <h3>{{ course.title }}</h3>
                    <div class="course-meta">
                      <span class="course-views">{{ course.views }} 次观看</span>
                      <span class="course-duration">15分钟</span>
                    </div>
                  </div>
                </div>
              </div>
            </el-card>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Food, Refrigerator, Warning, User, Notebook, Reading, Bell, VideoPlay, ArrowRight } from '@element-plus/icons-vue'
import NewsAPI from '@/api/news'
import { getPopularContents } from '@/api/learning'

const router = useRouter()

// 轮播图数据
const carouselItems = ref([
  {
    id: 1,
    title: '食品安全知识普及',
    image: 'https://picsum.photos/id/1005/1000/600',
    description: '了解食品安全基础知识，保障健康生活',
    bgColor: '#1E88E5',
    icon: 'Reading',
    link: '/knowledge'
  },
  {
    id: 2,
    title: '最新食品安全资讯',
    image: 'https://picsum.photos/id/1006/1000/600',
    description: '掌握最新食品安全动态，远离食品安全隐患',
    bgColor: '#26A69A',
    icon: 'Bell',
    link: '/news'
  },
  {
    id: 3,
    title: '在线学习课程',
    image: 'https://picsum.photos/id/1009/1000/600',
    description: '参与在线学习，提升食品安全意识',
    bgColor: '#0288D1',
    icon: 'VideoPlay',
    link: '/learning'
  }
])

// 知识卡片数据
const knowledgeCards = ref([
  {
    id: 1,
    title: '食品添加剂知识',
    description: '了解常见食品添加剂的作用与安全使用标准',
    icon: Food,
    categoryId: 1,
    link: '/knowledge'
  },
  {
    id: 2,
    title: '食品储存指南',
    description: '掌握正确的食品储存方法，延长食品保质期',
    icon: Refrigerator,
    categoryId: 2,
    link: '/knowledge'
  },
  {
    id: 3,
    title: '食物相克知识',
    description: '了解食物相克原理，避免不当食物搭配',
    icon: Warning,
    categoryId: 3,
    link: '/knowledge'
  },
  {
    id: 4,
    title: '特殊人群饮食',
    description: '孕妇、婴幼儿、老年人的食品安全注意事项',
    icon: User,
    categoryId: 4,
    link: '/knowledge'
  }
])

// 最新资讯
const latestNews = ref([])

// 热门课程
const popularCourses = ref([])

// 获取热门课程
const fetchPopularCourses = async () => {
  try {
    const response = await getPopularContents({
      limit: 3
    })
    console.log('response', response)
    
    if (response.data.success) {
      popularCourses.value = response.data.data.map(course => ({
        id: course.id,
        title: course.title,
        views: course.view_count || 0,
        cover: course.cover || '',
        bgColor: course.bgColor || '#1E88E5',
        icon: course.icon || 'VideoPlay',
        link: `/learning/${course.type === 'video' ? 'video' : 'article'}/${course.id}`
      }))
    } else {
      popularCourses.value = []
    }
  } catch (error) {
    console.error('获取热门课程失败:', error)
    popularCourses.value = []
  }
}

// 获取最新资讯
const fetchLatestNews = async () => {
  try {
    const response = await NewsAPI.getNewsList({
      page: 1,
      pageSize: 4
    })
    
    if (response.data.success) {
      latestNews.value = response.data.data.map(news => ({
        id: news.id,
        title: news.title,
        date: news.publish_date,
        source: news.source,
        link: `/news/detail/${news.id}`
      }))
    } else {
      latestNews.value = []
    }
  } catch (error) {
    console.error('获取最新资讯失败:', error)
    latestNews.value = []
  }
}

// 页面加载时获取数据
onMounted(async () => {
  await Promise.all([fetchLatestNews(), fetchPopularCourses()])
})

// 跳转到知识库页面并传递分类参数
const goToKnowledge = (categoryId) => {
  router.push({
    path: '/knowledge',
    query: { category: categoryId }
  })
}

// 跳转到详情页
const goToDetail = (path) => {
  router.push(path)
}
</script>

<style scoped>
.home-container {
  padding: 0;
  background: linear-gradient(135deg, #f8fdff 0%, #f0f9ff 100%);
  min-height: 100vh;
}

.section {
  margin-bottom: 80px;
  padding: 0 20px;
  position: relative;
}

.section::before {
  content: '';
  position: absolute;
  top: -40px;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 4px;
  background: linear-gradient(90deg, #1E88E5, #26A69A);
  border-radius: 2px;
}

.section-header {
  text-align: center;
  margin-bottom: 50px;
  position: relative;
}

.section-header::after {
  content: '';
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, #1E88E5, #26A69A);
  border-radius: 2px;
}

.section-title {
  font-size: 36px;
  margin-bottom: 16px;
  color: #1E88E5;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  position: relative;
}

.section-title::before {
  content: '';
  position: absolute;
  left: -20px;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 8px;
  background: #26A69A;
  border-radius: 50%;
}

.section-title .el-icon {
  font-size: 40px;
  color: #26A69A;
}

.section-desc {
  font-size: 18px;
  color: #546E7A;
  margin: 0;
  line-height: 1.6;
  font-weight: 400;
}

/* 轮播图样式 */
.carousel-section {
  margin-bottom: 100px;
  position: relative;
}

.carousel-section::after {
  content: '';
  position: absolute;
  bottom: -50px;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, #E3F2FD, transparent);
}

.carousel-content {
  position: relative;
  height: 100%;
  cursor: pointer;
  overflow: hidden;
}

.carousel-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.carousel-content:hover .carousel-image {
  transform: scale(1.05);
}

.carousel-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(45deg, rgba(30, 136, 229, 0.3), rgba(38, 166, 154, 0.3));
}

.carousel-info {
  position: absolute;
  top: 50%;
  left: 10%;
  transform: translateY(-50%);
  color: white;
  max-width: 500px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.carousel-info h2 {
  margin: 0 0 16px;
  font-size: 42px;
  font-weight: 700;
  line-height: 1.2;
}

.carousel-info p {
  margin: 0 0 24px;
  font-size: 18px;
  line-height: 1.6;
  opacity: 0.9;
}

.carousel-btn {
  background: linear-gradient(45deg, #1E88E5, #26A69A);
  border: none;
  padding: 12px 32px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 25px;
  box-shadow: 0 4px 15px rgba(30, 136, 229, 0.4);
  transition: all 0.3s ease;
}

.carousel-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(30, 136, 229, 0.6);
}

/* 知识卡片样式 */
.knowledge-section {
  margin-top: 60px;
  padding: 60px 40px;
  background: white;
  border-radius: 24px;
  box-shadow: 0 8px 40px rgba(30, 136, 229, 0.08);
  position: relative;
  overflow: hidden;
}

.knowledge-card {
  height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid #E3F2FD;
  border-radius: 20px;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #ffffff 0%, #f8fdff 100%);
  box-shadow: 0 4px 20px rgba(30, 136, 229, 0.1);
}

.knowledge-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(30, 136, 229, 0.1), transparent);
  transition: left 0.6s;
}

.knowledge-card:hover::before {
  left: 100%;
}

.knowledge-card:hover {
  transform: translateY(-8px);
  border-color: #1E88E5;
  box-shadow: 0 12px 40px rgba(30, 136, 229, 0.2);
}

.card-icon {
  margin-bottom: 20px;
  color: #1E88E5;
  transition: all 0.3s ease;
}

.knowledge-card:hover .card-icon {
  color: #26A69A;
  transform: scale(1.1);
}

.knowledge-card h3 {
  margin: 0 0 12px;
  font-size: 20px;
  color: #1E88E5;
  font-weight: 600;
}

.knowledge-card p {
  margin: 0;
  font-size: 14px;
  color: #546E7A;
  line-height: 1.5;
}

.card-arrow {
  position: absolute;
  bottom: 20px;
  right: 20px;
  color: #1E88E5;
  opacity: 0;
  transform: translateX(-10px);
  transition: all 0.3s ease;
}

.knowledge-card:hover .card-arrow {
  opacity: 1;
  transform: translateX(0);
}

/* 内容区域样式 */
.content-section {
  background: white;
  padding: 80px 40px;
  border-radius: 24px;
  box-shadow: 0 8px 40px rgba(30, 136, 229, 0.08);
  position: relative;
  margin-top: 40px;
}

.content-section .section-header {
  margin-bottom: 40px;
}

/* 新闻列表样式 */
.news-section {
  position: relative;
}

.news-section::before {
  content: '';
  position: absolute;
  top: -20px;
  left: 0;
  width: 4px;
  height: 40px;
  background: linear-gradient(180deg, #1E88E5, #26A69A);
  border-radius: 2px;
}

.news-card {
  border: 2px solid #E3F2FD;
  border-radius: 20px;
  overflow: hidden;
  background: linear-gradient(135deg, #ffffff 0%, #f8fdff 100%);
}

.news-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.news-item {
  padding: 20px;
  border-bottom: 1px solid #E3F2FD;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s ease;
  position: relative;
}

.news-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 0;
  background: linear-gradient(180deg, #1E88E5, #26A69A);
  border-radius: 2px;
  transition: height 0.3s ease;
}

.news-item:hover::before {
  height: 60%;
}

.news-item:hover {
  background: #F8FDFF;
  transform: translateX(8px);
  border-left: 4px solid #1E88E5;
}

.news-item:last-child {
  border-bottom: none;
}

.news-badge {
  background: linear-gradient(45deg, #FF6B6B, #FFA726);
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  min-width: 40px;
  text-align: center;
}

.news-content {
  flex: 1;
}

.news-title {
  font-size: 16px;
  color: #1E88E5;
  margin-bottom: 8px;
  font-weight: 600;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-meta {
  font-size: 12px;
  color: #78909C;
  display: flex;
  gap: 16px;
}

.news-arrow {
  color: #B0BEC5;
  transition: all 0.3s ease;
}

.news-item:hover .news-arrow {
  color: #1E88E5;
  transform: translateX(4px);
}

/* 课程列表样式 */
.course-section {
  position: relative;
}

.course-section::before {
  content: '';
  position: absolute;
  top: -20px;
  left: 0;
  width: 4px;
  height: 40px;
  background: linear-gradient(180deg, #26A69A, #1E88E5);
  border-radius: 2px;
}

.course-card {
  border: 2px solid #E3F2FD;
  border-radius: 20px;
  overflow: hidden;
  background: linear-gradient(135deg, #ffffff 0%, #f8fdff 100%);
}

.course-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.course-item {
  display: flex;
  cursor: pointer;
  gap: 16px;
  padding: 11px;
  border-radius: 12px;
  transition: all 0.3s ease;
  border: 1px solid transparent;
}

.course-item:hover {
  background: #F8FDFF;
  transform: translateY(-2px);
  border-color: #1E88E5;
  box-shadow: 0 4px 20px rgba(30, 136, 229, 0.1);
}

.course-image {
  width: 120px;
  height: 80px;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
  border: 2px solid #E3F2FD;
}

.course-cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.course-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(45deg, #1E88E5, #26A69A);
  display: flex;
  align-items: center;
  justify-content: center;
}

.course-play {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1E88E5;
  opacity: 0;
  transition: all 0.3s ease;
}

.course-item:hover .course-play {
  opacity: 1;
}

.course-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.course-info h3 {
  margin: 0 0 8px;
  font-size: 16px;
  color: #1E88E5;
  font-weight: 600;
  line-height: 1.4;
}

.course-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #78909C;
}

.course-views {
  color: #26A69A;
  font-weight: 500;
}

/* 分隔线样式 */
.section-divider {
  height: 1px;
  background: linear-gradient(90deg, transparent, #E3F2FD, transparent);
  margin: 60px 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .section {
    padding: 0 16px;
    margin-bottom: 60px;
  }
  
  .section-title {
    font-size: 28px;
  }
  
  .carousel-info h2 {
    font-size: 28px;
  }
  
  .carousel-info p {
    font-size: 16px;
  }
  
  .knowledge-card {
    height: 240px;
  }
  
  .course-image {
    width: 100px;
    height: 70px;
  }
  
  .knowledge-section,
  .content-section {
    padding: 40px 20px;
  }
}
</style>