<template>
  <div class="forum-container">
    <div class="page-header">
      <h1>用户论坛</h1>
      <p>分享经验，交流讨论，共同提高食品安全意识</p>
    </div>

    <el-row :gutter="20">
      <!-- 左侧帖子列表 -->
      <el-col :span="18">
        <!-- 操作栏 -->
        <div class="action-bar">
          <div class="category-nav">
            <el-radio-group v-model="activeCategory" @change="changeCategory">
              <el-radio-button v-for="category in categories" :key="category.id" :label="category.id">
                {{ category.name }}
              </el-radio-button>
            </el-radio-group>
          </div>

          <div class="right-actions">
            <el-select v-model="currentSort" placeholder="排序方式" @change="changeSort" size="small">
              <el-option v-for="option in sortOptions" :key="option.value" :label="option.label"
                :value="option.value" />
            </el-select>

            <el-button type="primary" @click="openNewPostDialog">
              <el-icon>
                <Plus />
              </el-icon>发布帖子
            </el-button>
          </div>
        </div>

        <!-- 搜索框 -->
        <div class="search-box">
          <el-input v-model="searchKeyword" placeholder="搜索帖子" prefix-icon="Search" clearable
            @keyup.enter="searchPosts">
            <template #append>
              <el-button @click="searchPosts">搜索</el-button>
            </template>
          </el-input>
        </div>

        <!-- 帖子列表 -->
        <div class="post-list">
          <el-empty v-if="postList.length === 0" description="暂无相关帖子" />

          <el-card v-for="post in postList" :key="post.id" class="post-card" @click="viewPost(post.id)">
            <div class="post-header">
              <div class="post-author">
                <el-avatar :size="40" :src="post.author.avatar" />
                <div class="author-info">
                  <div class="author-name">{{ post.author.username }}</div>
                  <div class="post-time">{{ post.createTime }}</div>
                </div>
              </div>
              <div class="post-actions">
                <el-button text @click.stop="reportPost(post, $event)" type="danger" size="small">
                  <el-icon>
                    <Warning />
                  </el-icon>举报
                </el-button>
              </div>
            </div>

            <div class="post-content">
              <div class="post-category">
                <el-tag size="small"
                  :type="post.category === 'question' ? 'danger' : post.category === 'share' ? 'success' : 'primary'">
                  {{ getCategoryName(post.category) }}
                </el-tag>
                <h3 class="post-title">{{ post.title }}</h3>
              </div>
              <div class="post-summary">{{ post.content }}</div>
            </div>

            <div class="post-footer">
              <div class="post-stats">
                <span><el-icon>
                    <View />
                  </el-icon> {{ post.viewCount }}</span>
                <span><el-icon>
                    <ChatDotRound />
                  </el-icon> {{ post.replyCount }}</span>
                <span><el-icon>
                    <Star />
                  </el-icon> {{ post.likeCount }}</span>
              </div>
              <el-button text type="primary">查看详情</el-button>
            </div>
          </el-card>

          <!-- 分页 -->
          <div class="pagination" v-if="postList.length > 0">
            <el-pagination background layout="prev, pager, next" :total="pagination.total"
              :page-size="pagination.pageSize" :current-page="pagination.currentPage"
              @current-change="handlePageChange" />
          </div>
        </div>
      </el-col>

      <!-- 右侧热门帖子 -->
      <el-col :span="6">
        <div class="hot-posts">
          <h3 class="sidebar-title">热门讨论</h3>
          <el-card shadow="never" class="hot-posts-card">
            <ul class="hot-posts-list">
              <li v-for="post in hotPosts" :key="post.id" @click="viewPost(post.id)">
                <div class="hot-post-item">
                  <el-tag size="small"
                    :type="post.category === 'question' ? 'danger' : post.category === 'share' ? 'success' : 'primary'">
                    {{ getCategoryName(post.category) }}
                  </el-tag>
                  <div class="hot-post-title">{{ post.title }}</div>
                  <div class="hot-post-stats">
                    <span><el-icon>
                        <ChatDotRound />
                      </el-icon> {{ post.replyCount }}</span>
                    <span><el-icon>
                        <View />
                      </el-icon> {{ post.viewCount }}</span>
                  </div>
                </div>
              </li>
            </ul>
          </el-card>
        </div>

        <div class="forum-guide">
          <h3 class="sidebar-title">论坛指南</h3>
          <el-card shadow="never" class="guide-card">
            <div class="guide-content">
              <h4>发帖规则</h4>
              <ul>
                <li>请遵守相关法律法规</li>
                <li>不得发布虚假信息</li>
                <li>尊重他人，文明讨论</li>
                <li>不得发布广告或垃圾信息</li>
              </ul>
              <h4>举报说明</h4>
              <p>如发现违规内容，请及时举报，管理员将尽快处理。</p>
            </div>
          </el-card>
        </div>
      </el-col>
    </el-row>

    <!-- 发帖对话框 -->
    <el-dialog v-model="newPostDialogVisible" title="发布新帖子" width="600px">
      <el-form ref="newPostFormRef" :model="newPostForm" :rules="newPostRules" label-position="top">
        <el-form-item label="标题" prop="title">
          <el-input v-model="newPostForm.title" placeholder="请输入帖子标题（5-50个字符）" />
        </el-form-item>

        <el-form-item label="分类" prop="category">
          <el-select v-model="newPostForm.category" placeholder="请选择帖子分类">
            <el-option label="问题咨询" value="question" />
            <el-option label="经验分享" value="share" />
            <el-option label="讨论交流" value="discussion" />
          </el-select>
        </el-form-item>

        <el-form-item label="内容" prop="content">
          <el-input v-model="newPostForm.content" type="textarea" :rows="6" placeholder="请输入帖子内容（10-2000个字符）" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="newPostDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitNewPost">发布</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

// 帖子分类
const categories = ref([
  { id: 'all', name: '全部' },
  { id: 'question', name: '问题咨询' },
  { id: 'share', name: '经验分享' },
  { id: 'discussion', name: '讨论交流' }
])

// 当前选中的分类
const activeCategory = ref('all')

// 排序方式
const sortOptions = ref([
  { value: 'latest', label: '最新发布' },
  { value: 'hot', label: '热门讨论' },
  { value: 'reply', label: '回复最多' }
])

// 当前排序方式
const currentSort = ref('latest')

// 搜索关键词
const searchKeyword = ref('')

// 帖子列表
const postList = ref([])

// 热门帖子
const hotPosts = ref([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 新帖子对话框
const newPostDialogVisible = ref(false)
const newPostForm = reactive({
  title: '',
  category: 'question',
  content: ''
})
const newPostRules = {
  title: [
    { required: true, message: '请输入标题', trigger: 'blur' },
    { min: 5, max: 50, message: '标题长度应为5-50个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择分类', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入内容', trigger: 'blur' },
    { min: 10, max: 2000, message: '内容长度应为10-2000个字符', trigger: 'blur' }
  ]
}
const newPostFormRef = ref(null)

// 用户信息
const userInfo = ref({})
const isLoggedIn = ref(!!localStorage.getItem('token'))

// 初始化用户信息
if (isLoggedIn.value) {
  const storedUserInfo = localStorage.getItem('userInfo')
  if (storedUserInfo) {
    userInfo.value = JSON.parse(storedUserInfo)
  }
} else {
  // 确保未登录时清除所有用户相关数据
  localStorage.removeItem('token')
  localStorage.removeItem('userInfo')
  localStorage.removeItem('userRole')
  localStorage.removeItem('isGuest')
  userInfo.value = {}
}

// 模拟获取帖子列表
const fetchPostList = () => {
  // 实际项目中应该从API获取数据
  const mockPosts = [
    {
      id: 1,
      title: '如何识别食品中的非法添加剂？',
      category: 'question',
      content: '最近看到一些关于食品非法添加剂的新闻，想了解一下如何在日常生活中识别食品中的非法添加剂？有什么简单可行的方法吗？',
      author: {
        id: 101,
        username: '食品安全爱好者',
        avatar: 'https://via.placeholder.com/40'
      },
      createTime: '2025-09-25 14:30',
      viewCount: 256,
      replyCount: 18,
      likeCount: 45,
      isHot: true
    },
    {
      id: 2,
      title: '分享一些保存蔬菜水果的小技巧',
      category: 'share',
      content: '作为一个对食品保鲜有研究的人，我想分享一些保存蔬菜水果的小技巧，希望对大家有所帮助...',
      author: {
        id: 102,
        username: '健康生活家',
        avatar: 'https://via.placeholder.com/40'
      },
      createTime: '2025-09-24 10:15',
      viewCount: 189,
      replyCount: 12,
      likeCount: 36,
      isHot: true
    },
    {
      id: 3,
      title: '关于食品标签的那些"坑"，你知道多少？',
      category: 'discussion',
      content: '食品标签上有很多信息，但有些可能会误导消费者。让我们一起讨论一下食品标签上的那些"坑"...',
      author: {
        id: 103,
        username: '明眸善睐',
        avatar: 'https://via.placeholder.com/40'
      },
      createTime: '2025-09-23 16:45',
      viewCount: 210,
      replyCount: 24,
      likeCount: 52,
      isHot: true
    },
    {
      id: 4,
      title: '大家对转基因食品有什么看法？',
      category: 'discussion',
      content: '转基因食品一直是一个有争议的话题，想听听大家对转基因食品的看法和理解...',
      author: {
        id: 104,
        username: '科学探索者',
        avatar: 'https://via.placeholder.com/40'
      },
      createTime: '2025-09-22 09:30',
      viewCount: 315,
      replyCount: 42,
      likeCount: 28,
      isHot: false
    },
    {
      id: 5,
      title: '请问有人知道如何辨别有机食品的真假吗？',
      category: 'question',
      content: '市场上有很多标榜"有机"的食品，但价格差异很大，如何辨别真正的有机食品呢？',
      author: {
        id: 105,
        username: '有机生活',
        avatar: 'https://via.placeholder.com/40'
      },
      createTime: '2025-09-21 11:20',
      viewCount: 178,
      replyCount: 15,
      likeCount: 23,
      isHot: false
    },
    {
      id: 6,
      title: '分享一次食物中毒的经历及教训',
      category: 'share',
      content: '前段时间因为没有注意食品安全，导致了一次食物中毒，想分享这次经历和教训...',
      author: {
        id: 106,
        username: '吸取教训',
        avatar: 'https://via.placeholder.com/40'
      },
      createTime: '2025-09-20 15:10',
      viewCount: 267,
      replyCount: 31,
      likeCount: 47,
      isHot: true
    },
    {
      id: 7,
      title: '校园食品安全问题讨论',
      category: 'discussion',
      content: '作为一名大学生，对校园食品安全问题有一些看法和建议，希望能和大家一起讨论...',
      author: {
        id: 107,
        username: '校园安全卫士',
        avatar: 'https://via.placeholder.com/40'
      },
      createTime: '2025-09-19 14:25',
      viewCount: 198,
      replyCount: 27,
      likeCount: 39,
      isHot: false
    },
    {
      id: 8,
      title: '如何看待食品安全谣言的传播？',
      category: 'discussion',
      content: '近年来，关于食品安全的谣言层出不穷，这对公众认知和食品行业都造成了一定影响...',
      author: {
        id: 108,
        username: '理性思考者',
        avatar: 'https://via.placeholder.com/40'
      },
      createTime: '2025-09-18 10:40',
      viewCount: 245,
      replyCount: 36,
      likeCount: 58,
      isHot: true
    }
  ]

  // 筛选热门帖子
  hotPosts.value = mockPosts.filter(post => post.isHot).slice(0, 5)

  // 根据当前选中的分类筛选帖子
  let filteredPosts = mockPosts

  if (activeCategory.value !== 'all') {
    filteredPosts = mockPosts.filter(post => post.category === activeCategory.value)
  }

  // 如果有搜索关键词，则进行标题搜索
  if (searchKeyword.value) {
    filteredPosts = filteredPosts.filter(post =>
      post.title.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
      post.content.toLowerCase().includes(searchKeyword.value.toLowerCase())
    )
  }

  // 根据排序方式排序
  if (currentSort.value === 'latest') {
    filteredPosts.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
  } else if (currentSort.value === 'hot') {
    filteredPosts.sort((a, b) => b.viewCount - a.viewCount)
  } else if (currentSort.value === 'reply') {
    filteredPosts.sort((a, b) => b.replyCount - a.replyCount)
  }

  postList.value = filteredPosts

  // 更新分页信息
  pagination.total = filteredPosts.length
}

// 切换分类
const changeCategory = (category) => {
  activeCategory.value = category
  pagination.currentPage = 1
  fetchPostList()
}

// 切换排序方式
const changeSort = (sort) => {
  currentSort.value = sort
  fetchPostList()
}

// 搜索帖子
const searchPosts = () => {
  pagination.currentPage = 1
  fetchPostList()
}

// 查看帖子详情
const viewPost = (postId) => {
  router.push(`/forum/post/${postId}`)
}

// 打开发帖对话框
const openNewPostDialog = () => {
  if (!isLoggedIn.value) {
    ElMessageBox.confirm('发帖需要先登录，是否前往登录页面？', '提示', {
      confirmButtonText: '前往登录',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      router.push('/login')
    }).catch(() => { })
    return
  }

  newPostDialogVisible.value = true
}

// 提交新帖子
const submitNewPost = () => {
  if (!newPostFormRef.value) return

  newPostFormRef.value.validate((valid) => {
    if (valid) {
      // 实际项目中应该调用API提交帖子
      // 这里模拟提交成功
      setTimeout(() => {
        ElMessage.success('发帖成功')
        newPostDialogVisible.value = false

        // 重置表单
        newPostForm.title = ''
        newPostForm.category = 'question'
        newPostForm.content = ''

        // 刷新帖子列表
        fetchPostList()
      }, 1000)
    }
  })
}

// 举报帖子
const reportPost = (post, event) => {
  event.stopPropagation()

  if (!isLoggedIn.value) {
    ElMessageBox.confirm('举报需要先登录，是否前往登录页面？', '提示', {
      confirmButtonText: '前往登录',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      router.push('/login')
    }).catch(() => { })
    return
  }

  ElMessageBox.prompt('请输入举报原因', '举报帖子', {
    confirmButtonText: '提交',
    cancelButtonText: '取消',
    inputPlaceholder: '请简要说明举报原因'
  }).then(({ value }) => {
    if (value) {
      // 实际项目中应该调用API提交举报
      ElMessage.success('举报已提交，管理员将尽快处理')
    }
  }).catch(() => { })
}

// 页面加载时获取帖子列表
onMounted(() => {
  fetchPostList()
})

// 处理分页变化
const handlePageChange = (page) => {
  pagination.currentPage = page
  fetchPostList()
}

// 获取分类名称
const getCategoryName = (categoryId) => {
  const category = categories.value.find(item => item.id === categoryId)
  return category ? category.name : ''
}
</script>

<style scoped>
.forum-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h1 {
  font-size: 28px;
  color: #303133;
  margin: 0 0 10px;
}

.page-header p {
  font-size: 16px;
  color: #606266;
  margin: 0;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.right-actions {
  display: flex;
  gap: 15px;
  align-items: center;
}

.search-box {
  margin-bottom: 20px;
}

.post-list {
  margin-top: 20px;
}

.post-card {
  margin-bottom: 20px;
  cursor: pointer;
  transition: transform 0.3s;
}

.post-card:hover {
  transform: translateY(-5px);
}

.post-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.post-author {
  display: flex;
  align-items: center;
  gap: 10px;
}

.author-info {
  display: flex;
  flex-direction: column;
}

.author-name {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.post-time {
  font-size: 12px;
  color: #909399;
}

.post-category {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.post-title {
  font-size: 18px;
  color: #303133;
  margin: 0;
  flex: 1;
}

.post-summary {
  font-size: 14px;
  color: #606266;
  line-height: 1.6;
  margin-bottom: 15px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.post-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.post-stats {
  display: flex;
  gap: 15px;
  font-size: 12px;
  color: #909399;
}

.post-stats span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.pagination {
  margin-top: 30px;
  display: flex;
  justify-content: center;
}

.sidebar-title {
  font-size: 18px;
  color: #303133;
  margin: 0 0 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #EBEEF5;
}

.hot-posts {
  margin-bottom: 20px;
}

.hot-posts-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.hot-post-item {
  padding: 12px 0;
  border-bottom: 1px solid #EBEEF5;
  cursor: pointer;
}

.hot-post-item:last-child {
  border-bottom: none;
}

.hot-post-title {
  font-size: 14px;
  color: #303133;
  margin: 8px 0 5px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.hot-post-stats {
  display: flex;
  gap: 10px;
  font-size: 12px;
  color: #909399;
}

.hot-post-stats span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.guide-content h4 {
  font-size: 16px;
  color: #303133;
  margin: 0 0 10px;
}

.guide-content ul {
  padding-left: 20px;
  margin: 0 0 15px;
}

.guide-content li {
  font-size: 14px;
  color: #606266;
  margin-bottom: 5px;
}

.guide-content p {
  font-size: 14px;
  color: #606266;
  margin: 0;
}
</style>