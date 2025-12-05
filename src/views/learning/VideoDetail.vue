<template>
  <div class="video-detail-container">
    <!-- 视频头部 -->
    <div class="video-header">
      <el-button type="primary" @click="handleBack()" class="back-btn">
        <el-icon>
          <ArrowLeft />
        </el-icon>
        返回首页
      </el-button>
      <h1>{{ videoInfo.title }}</h1>
    </div>

    <div class="video-content">
      <!-- 视频播放器 -->
      <div class="video-player">
        <video ref="videoPlayer" controls preload="metadata" :src="videoInfo.videoUrl" style="width:100%; height:400px"
          @timeupdate="handleTimeUpdate" @ended="handleVideoEnded" @error="handleVideoError"
          @loadedmetadata="handleLoadedMetadata">
          您的浏览器不支持视频播放。
        </video>
      </div>

      <!-- 视频信息 -->
      <div class="video-info">
        <div class="video-meta">
          <div class="meta-item">
            <el-icon>
              <User />
            </el-icon>
            <span>{{ videoInfo.author }}</span>
          </div>
          <div class="meta-item">
            <el-icon>
              <View />
            </el-icon>
            <span>{{ videoInfo.viewCount }} 次观看</span>
          </div>
          <div class="meta-item">
            <el-icon>
              <Clock />
            </el-icon>
            <span>{{ videoInfo.duration }}</span>
          </div>
          <div class="meta-item">
            <el-icon>
              <Calendar />
            </el-icon>
            <span>{{ videoInfo.publishDate }}</span>
          </div>
        </div>

        <div class="video-description">
          <h3>视频描述</h3>
          <p>{{ videoInfo.description || '暂无描述' }}</p>
        </div>

        <div class="progress-info" v-if="progressPercentage > 0">
          <el-progress :percentage="progressPercentage" :show-text="false" class="progress-bar" />
          <span class="progress-text">已观看 {{ progressPercentage }}%</span>
        </div>
      </div>
    </div>

    <!-- 相关视频推荐 -->
    <div class="related-videos-section">
      <h2 class="section-title">相关视频推荐</h2>
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="8" v-for="video in relatedVideos" :key="video.id" class="content-col">
          <el-card class="content-card" shadow="hover">
            <div class="content-cover" @click="handleVideoClick(video)">
              <img :src="video.thumbnail" :alt="video.title" @error="handleImageError">
              <div class="content-type-badge video">视频</div>
              <div class="content-duration">{{ video.duration }}</div>
            </div>
            <div class="content-info" @click="handleVideoClick(video)">
              <h3 class="content-title">{{ video.title }}</h3>
              <div class="content-meta">
                <span>{{ video.author }}</span>
                <span>{{ video.viewCount }} 次观看</span>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getContentDetail, updateLearningProgress, getPopularContents } from '@/api/learning'
import { ArrowLeft, User, View, Clock, Calendar, VideoPlay } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const videoPlayer = ref(null)

const videoInfo = reactive({
  id: 0,
  title: '',
  videoUrl: '',
  author: '',
  viewCount: 0,
  duration: '',
  publishDate: '',
  description: ''
})

const progressPercentage = ref(0)
const relatedVideos = ref([])
let progressTimer = null

// 获取视频详情
const fetchVideoDetail = async () => {
  try {
    const response = await getContentDetail(route.params.id)
    if (response.data.success) {
      const data = response.data.data
      const videoUrl = data.videoUrl
      if (!videoUrl) {
        ElMessage.warning('该视频文件不存在或已被删除')
        return
      }
      // 完整URL处理（使用本地视频URL）
      videoInfo.id = data.id
      videoInfo.title = data.title
      videoInfo.videoUrl = videoUrl.startsWith('http') ? videoUrl : `http://localhost:3000/uploads/videos/${videoUrl}`
      videoInfo.author = data.author
      videoInfo.viewCount = data.view_count
      videoInfo.duration = data.duration ? `${data.duration}分钟` : ''
      videoInfo.publishDate = data.publish_date
      videoInfo.description = data.summary || ''

      // 获取相关视频
      await fetchRelatedVideos()
    }
  } catch (error) {
    console.error('获取视频详情失败:', error)
  }
}

// 获取相关视频
const fetchRelatedVideos = async () => {
  try {
    // 使用热门内容接口获取相关视频
    const response = await getPopularContents({
      limit: 3,
      exclude: videoInfo.id, // 排除当前视频
      type: 'video'
    })

    if (response.data.success) {
      // 过滤掉当前视频，并处理数据格式
      const videos = response.data.data.filter(video => video.id !== videoInfo.id)
      relatedVideos.value = videos.slice(0, 3).map(video => ({
        id: video.id,
        title: video.title,
        thumbnail: video.cover,
        duration: video.duration ? `${video.duration}分钟` : '未知时长',
        author: video.author || '未知作者',
        viewCount: video.view_count || 0
      }))
    }
  } catch (error) {
    console.error('获取相关视频失败:', error)
    // 如果API调用失败，使用模拟数据
    relatedVideos.value = [
      {
        id: 1,
        title: 'Vue.js 基础教程',
        thumbnail: '/images/video-thumb-1.jpg',
        duration: '15:30',
        author: '张老师',
        viewCount: 1234
      },
      {
        id: 2,
        title: 'React 实战项目',
        thumbnail: '/images/video-thumb-2.jpg',
        duration: '22:15',
        author: '李老师',
        viewCount: 856
      },
      {
        id: 3,
        title: 'Node.js 后端开发',
        thumbnail: '/images/video-thumb-3.jpg',
        duration: '18:45',
        author: '王老师',
        viewCount: 567
      }
    ]
  }
}

// 返回首页
const handleBack = () => {
  router.push('/learning')
}
// 点击视频卡片
const handleVideoClick = async (video) => {
  // 更新当前页面的视频内容
  try {
    const response = await getContentDetail(video.id)
    if (response.data.success) {
      const data = response.data.data
      const videoUrl = data.videoUrl
      if (!videoUrl) {
        ElMessage.warning('该视频文件不存在或已被删除')
        return
      }

      // 更新视频信息
      videoInfo.id = data.id
      videoInfo.title = data.title
      videoInfo.videoUrl = videoUrl.startsWith('http') ? videoUrl : `http://localhost:3000/uploads/videos/${videoUrl}`
      videoInfo.author = data.author
      videoInfo.viewCount = data.view_count
      videoInfo.duration = data.duration ? `${data.duration}分钟` : ''
      videoInfo.publishDate = data.publish_date
      videoInfo.description = data.summary || ''

      // 重置进度
      progressPercentage.value = 0

      // 暂停当前视频
      if (videoPlayer.value) {
        videoPlayer.value.pause()
        videoPlayer.value.currentTime = 0
      }

      // 重新获取相关视频
      await fetchRelatedVideos()

      // 滚动到页面顶部
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  } catch (error) {
    console.error('更新视频内容失败:', error)
    ElMessage.error('视频加载失败，请稍后重试')
  }
}

// 图片加载失败处理
const handleImageError = (event) => {
  const img = event.target
  // 设置SVG占位图
  img.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjZjVmNWY1Ii8+CjxwYXRoIGQ9Ik0xMjUgODVIMTc1VjExNUgxMjVWODVaIiBmaWxsPSIjOTk5Ii8+CjxwYXRoIGQ9Ik0xMDAgNjBIMjAwVjE0MEgxMDBWNjBaIiBzdHJva2U9IiM5OTkiIHN0cm9rZS13aWR0aD0iMiIvPgo8dGV4dCB4PSIxNTAiIHk9IjE2MCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzY2NiIgZm9udC1zaXplPSIxNCIgZm9udC1mYW1pbHk9IkFyaWFsIj7mioDluIblkI08L3RleHQ+Cjwvc3ZnPg=='
}

// 视频时间更新
const handleTimeUpdate = () => {
  const video = videoPlayer.value
  if (!video || !video.duration) return

  const currentTime = video.currentTime
  const duration = video.duration
  const percentage = Math.round((currentTime / duration) * 100)
  progressPercentage.value = percentage

  // 每10秒更新一次进度
  if (currentTime % 10 < 1) {
    updateVideoProgress(currentTime, duration, percentage)
  }
}

// 视频播放结束
const handleVideoEnded = () => {
  progressPercentage.value = 100
  const video = videoPlayer.value
  if (!video) return
  updateVideoProgress(video.duration, video.duration, 100, true)
}

// 视频加载元数据
const handleLoadedMetadata = () => {
  const video = videoPlayer.value
  if (!video) return
}

// 更新学习进度
const updateVideoProgress = async (currentTime, duration, percentage, completed = false) => {
  try {
    const userId = localStorage.getItem('userId')
    if (!userId) return

    await updateLearningProgress({
      userId: parseInt(userId),
      contentId: videoInfo.id,
      progressType: 'video',
      progressData: {
        current_time: currentTime,
        duration: duration,
        percentage: percentage
      },
      completed: completed,
      timeSpent: Math.round(currentTime)
    })
  } catch (error) {
    console.error('更新学习进度失败:', error)
  }
}

onMounted(() => {
  fetchVideoDetail()
  const video = videoPlayer.value
  video?.play().catch(() => {
    console.error('自动播放被阻止，用户点击播放即可')
  })
})

onUnmounted(() => {
  if (progressTimer) clearInterval(progressTimer)
})
</script>

<style scoped>
.video-detail-container {
  padding: 20px;
  margin: 0 auto;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  min-height: 100vh;
}

.video-header {
  display: flex;
  align-items: center;
  margin-bottom: 30px;
  gap: 20px;
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.video-header h1 {
  font-size: 28px;
  color: white;
  margin: 0;
  font-weight: 600;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

:deep(.back-btn) {
  background: rgba(255, 255, 255, 0.2) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  color: white !important;
  backdrop-filter: blur(10px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

:deep(.back-btn:hover) {
  background: rgba(255, 255, 255, 0.3) !important;
  transform: translateY(-2px);
  box-shadow: 0 8px 15px -3px rgba(0, 0, 0, 0.1);
}

.video-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 30px;
}

.video-player {
  background: #000;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.video-player:hover {
  transform: translateY(-2px);
}

.video-info {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.video-meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #4b5563;
  font-size: 14px;
  font-weight: 500;
}

.meta-item .el-icon {
  color: #10b981;
}

.video-description {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.video-description h3 {
  margin: 0 0 15px;
  color: #1f2937;
  font-size: 18px;
  font-weight: 600;
  border-bottom: 2px solid #10b981;
  padding-bottom: 8px;
}

.video-description p {
  margin: 0;
  color: #6b7280;
  line-height: 1.7;
  font-size: 14px;
}

.progress-info {
  background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

:deep(.progress-bar .el-progress-bar__outer) {
  background: rgba(255, 255, 255, 0.3) !important;
  border-radius: 10px;
}

:deep(.progress-bar .el-progress-bar__inner) {
  background: white !important;
  border-radius: 10px;
}

.progress-text {
  font-size: 14px;
  color: white;
  text-align: center;
  display: block;
  font-weight: 500;
  margin-top: 8px;
}

/* 相关视频推荐样式 */
.related-videos-section {
  margin-top: 20px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 25px;
  border-bottom: 3px solid #10b981;
  padding-bottom: 10px;
}

.content-col {
  margin-bottom: 25px;
}

.content-card {
  height: 100%;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border: none;
  border-radius: 12px;
  overflow: hidden;
}

.content-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 40px rgba(16, 185, 129, 0.2);
}

:deep(.el-card__body) {
  padding: 0;
}

.content-cover {
  position: relative;
  height: 180px;
  overflow: hidden;
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
}

.content-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.content-card:hover .content-cover img {
  transform: scale(1.05);
}

.content-type-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.content-type-badge.video {
  background: linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%);
}

.content-duration {
  position: absolute;
  bottom: 12px;
  right: 12px;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  background-color: rgba(0, 0, 0, 0.7);
  color: white;
  backdrop-filter: blur(10px);
}

.content-info {
  padding: 20px;
}

.content-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.content-meta {
  display: flex;
  flex-wrap: wrap;
  font-size: 13px;
  color: #6b7280;
  font-weight: 500;
}

.content-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  background: #f9fafb;
  border-radius: 6px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.content-meta span:hover {
  background: linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%);
  color: #10b981;
}

/* 动画效果 */
.content-card {
  animation: fadeInUp 0.6s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .video-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .video-player video {
    height: 300px;
  }

  .video-meta {
    grid-template-columns: 1fr;
  }

  .video-header {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }

  .video-header h1 {
    font-size: 24px;
  }

  .related-videos-section {
    margin-top: 30px;
    padding: 20px;
  }

  .related-videos-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .section-title {
    font-size: 20px;
  }

  .video-thumbnail {
    height: 140px;
  }
}
</style>
