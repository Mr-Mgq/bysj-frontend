/**
 * 格式化工具函数
 */

/**
 * 格式化日期时间
 * @param {string|Date} date - 日期字符串或Date对象
 * @param {string} format - 格式，默认 'YYYY-MM-DD HH:mm:ss'
 * @returns {string} 格式化后的日期字符串
 */
export const formatDateTime = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
  if (!date) return ''
  
  const d = new Date(date)
  if (isNaN(d.getTime())) return ''
  
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

/**
 * 格式化时间（秒数转换为时分秒）
 * @param {number} seconds - 秒数
 * @returns {string} 格式化后的时间字符串
 */
export const formatTime = (seconds) => {
  if (!seconds && seconds !== 0) return '0秒'
  
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  
  const parts = []
  if (h > 0) parts.push(`${h}小时`)
  if (m > 0) parts.push(`${m}分钟`)
  if (s > 0 || parts.length === 0) parts.push(`${s}秒`)
  
  return parts.join('')
}

/**
 * 格式化文件大小
 * @param {number} bytes - 字节数
 * @returns {string} 格式化后的文件大小
 */
export const formatFileSize = (bytes) => {
  if (!bytes) return '0 B'
  
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = bytes
  let unitIndex = 0
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  
  return `${size.toFixed(1)} ${units[unitIndex]}`
}

/**
 * 格式化数字（添加千分位分隔符）
 * @param {number} num - 数字
 * @returns {string} 格式化后的数字字符串
 */
export const formatNumber = (num) => {
  if (!num && num !== 0) return '0'
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

/**
 * 格式化百分比
 * @param {number} value - 数值（0-1或0-100）
 * @param {boolean} isDecimal - 是否为小数格式（0-1）
 * @returns {string} 格式化后的百分比字符串
 */
export const formatPercent = (value, isDecimal = false) => {
  if (!value && value !== 0) return '0%'
  
  const num = isDecimal ? value * 100 : value
  return `${Math.round(num)}%`
}

/**
 * 截断文本
 * @param {string} text - 文本
 * @param {number} length - 最大长度
 * @param {string} suffix - 后缀，默认 '...'
 * @returns {string} 截断后的文本
 */
export const truncateText = (text, length = 50, suffix = '...') => {
  if (!text) return ''
  if (text.length <= length) return text
  
  return text.substring(0, length) + suffix
}

/**
 * 获取学习类型文本
 * @param {string} type - 类型标识
 * @returns {string} 类型文本
 */
export const getTypeText = (type) => {
  const typeMap = {
    video: '视频',
    article: '文章',
    quiz: '测试'
  }
  return typeMap[type] || type
}

/**
 * 获取学习类型标签类型
 * @param {string} type - 类型标识
 * @returns {string} Element Plus标签类型
 */
export const getTypeTagType = (type) => {
  const typeMap = {
    video: 'primary',
    article: 'success',
    quiz: 'warning'
  }
  return typeMap[type] || 'info'
}

/**
 * 获取状态文本
 * @param {string} status - 状态标识
 * @returns {string} 状态文本
 */
export const getStatusText = (status) => {
  const statusMap = {
    completed: '已完成',
    in_progress: '进行中',
    not_started: '未开始'
  }
  return statusMap[status] || status
}

/**
 * 获取状态标签类型
 * @param {string} status - 状态标识
 * @returns {string} Element Plus标签类型
 */
export const getStatusTagType = (status) => {
  const typeMap = {
    completed: 'success',
    in_progress: 'primary',
    not_started: 'info'
  }
  return typeMap[status] || 'info'
}

/**
 * 获取得分样式类名
 * @param {number} score - 得分
 * @returns {string} 样式类名
 */
export const getScoreClass = (score) => {
  if (score >= 90) return 'score-excellent'
  if (score >= 80) return 'score-good'
  if (score >= 60) return 'score-pass'
  return 'score-fail'
}

/**
 * 防抖函数
 * @param {Function} func - 要防抖的函数
 * @param {number} wait - 等待时间（毫秒）
 * @returns {Function} 防抖后的函数
 */
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * 节流函数
 * @param {Function} func - 要节流的函数
 * @param {number} limit - 限制时间（毫秒）
 * @returns {Function} 节流后的函数
 */
export const throttle = (func, limit) => {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}