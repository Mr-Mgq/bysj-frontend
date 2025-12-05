import request from '../../utils/request'

// 获取学习记录列表
export function getLearningRecords(params) {
  return request({
    url: '/admin/learning-records',
    method: 'get',
    params
  })
}

// 获取学习记录详情
export function getLearningRecordDetail(id) {
  return request({
    url: `/admin/learning-records/${id}`,
    method: 'get'
  })
}

// 删除学习记录
export function deleteLearningRecord(id) {
  return request({
    url: `/admin/learning-records/${id}`,
    method: 'delete'
  })
}

// 批量删除学习记录
export function batchDeleteLearningRecords(ids) {
  return request({
    url: '/admin/learning-records/batch-delete',
    method: 'post',
    data: { ids }
  })
}

// 导出学习记录
export function exportLearningRecords(params) {
  return request({
    url: '/admin/learning-records/export',
    method: 'get',
    params,
    responseType: 'blob'
  })
}

// 更新学习记录
export function updateLearningRecord(id, data) {
  return request({
    url: `/admin/learning-records/${id}`,
    method: 'put',
    data
  })
}

// 获取学习记录统计
export function getLearningRecordStats(params) {
  return request({
    url: '/admin/learning-records/stats',
    method: 'get',
    params
  })
}