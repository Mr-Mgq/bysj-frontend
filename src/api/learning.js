import request from '../utils/request'

// 获取学习内容列表
export function getLearningContents(params) {
  return request({
    url: '/learning/contents',
    method: 'get',
    params
  })
}

// 获取内容详情
export function getContentDetail(id) {
  return request({
    url: `/learning/contents/${id}`,
    method: 'get'
  })
}

// 获取测试题目
export function getQuizQuestions(quizId) {
  return request({
    url: `/learning/quizzes/${quizId}/questions`,
    method: 'get'
  })
}

// 提交测试答案
export function submitQuizAnswer(quizId, data) {
  return request({
    url: `/learning/quizzes/${quizId}/submit`,
    method: 'post',
    data
  })
}

// 更新学习进度
export function updateLearningProgress(data) {
  return request({
    url: '/learning/progress',
    method: 'post',
    data
  })
}

// 获取用户学习进度
export function getUserLearningProgress(userId, params) {
  return request({
    url: `/learning/progress/${userId}`,
    method: 'get',
    params
  })
}

// 获取用户学习统计
export function getUserLearningStats(userId) {
  return request({
    url: `/learning/stats/${userId}`,
    method: 'get'
  })
}

// 获取热门内容
export function getPopularContents(params) {
  return request({
    url: '/learning/popular',
    method: 'get',
    params
  })
}

// 获取内容类型统计
export function getContentStats() {
  return request({
    url: '/learning/stats',
    method: 'get'
  })
}

// 获取用户答题记录
export function getUserQuizRecords(userId, params) {
  return request({
    url: `/learning/quiz-records/${userId}`,
    method: 'get',
    params
  })
}

// 获取用户答题统计
export function getUserQuizStats(userId) {
  return request({
    url: `/learning/quiz-stats/${userId}`,
    method: 'get'
  })
}

// 获取答题记录详情
export function getQuizRecordDetail(recordId) {
  return request({
    url: `/learning/quiz-records/detail/${recordId}`,
    method: 'get'
  })
}

// 获取相关视频推荐
export function getRelatedVideos(contentId) {
  return request({
    url: `/learning/related-videos/${contentId}`,
    method: 'get'
  })
}