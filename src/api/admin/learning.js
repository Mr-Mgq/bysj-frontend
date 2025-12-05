import request from '@/utils/request'

// 获取学习内容列表
export function getLearningContents(params) {
  return request({
    url: '/admin/learning/contents',
    method: 'get',
    params
  })
}

// 获取学习内容详情
export function getLearningContent(id) {
  return request({
    url: `/admin/learning/contents/${id}`,
    method: 'get'
  })
}

// 创建学习内容
export function createLearningContent(data) {
  return request({
    url: '/admin/learning/contents',
    method: 'post',
    data
  })
}

// 更新学习内容
export function updateLearningContent(id, data) {
  return request({
    url: `/admin/learning/contents/${id}`,
    method: 'put',
    data
  })
}

// 更新学习内容状态
export function updateLearningContentStatus(id, status) {
  return request({
    url: `/admin/learning/contents/${id}/status`,
    method: 'put',
    data: { status }
  })
}

// 删除学习内容
export function deleteLearningContent(id) {
  return request({
    url: `/admin/learning/contents/${id}`,
    method: 'delete'
  })
}

// 批量删除学习内容
export function batchDeleteLearningContents(ids) {
  return request({
    url: '/admin/learning/contents/batch',
    method: 'delete',
    data: { ids }
  })
}

// 获取学习内容统计
export function getLearningStats() {
  return request({
    url: '/admin/learning/stats',
    method: 'get'
  })
}

// 获取答题测试题目列表
export function getQuizQuestions(contentId) {
  return request({
    url: `/admin/quiz/quizzes/${contentId}/questions`,
    method: 'get'
  })
}

// 添加答题测试题目
export function addQuizQuestion(contentId, data) {
  return request({
    url: `/admin/quiz/quizzes/${contentId}/questions`,
    method: 'post',
    data
  })
}

// 更新答题测试题目
export function updateQuizQuestion(questionId, data) {
  return request({
    url: `/admin/quiz/questions/${questionId}`,
    method: 'put',
    data
  })
}

// 删除答题测试题目
export function deleteQuizQuestion(questionId) {
  return request({
    url: `/admin/quiz/questions/${questionId}`,
    method: 'delete'
  })
}

// 获取用户答题记录
export function getUserQuizRecords(contentId, userId) {
  return request({
    url: `/admin/learning/quizzes/${contentId}/records`,
    method: 'get',
    params: { userId }
  })
}

// 提交答题结果
export function submitQuizAnswer(contentId, data) {
  return request({
    url: `/admin/learning/quizzes/${contentId}/submit`,
    method: 'post',
    data
  })
}

// 获取用户学习进度
export function getUserLearningProgress(params) {
  return request({
    url: '/admin/learning/progress',
    method: 'get',
    params
  })
}

// 导出学习数据
export function exportLearningData(params) {
  return request({
    url: '/admin/learning/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}