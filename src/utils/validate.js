/**
 * 验证工具函数
 */

/**
 * 验证邮箱格式
 * @param {string} email - 邮箱地址
 * @returns {boolean} 是否有效
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * 验证手机号格式
 * @param {string} phone - 手机号
 * @returns {boolean} 是否有效
 */
export const validatePhone = (phone) => {
  const phoneRegex = /^1[3-9]\d{9}$/
  return phoneRegex.test(phone)
}

/**
 * 验证密码强度
 * @param {string} password - 密码
 * @returns {Object} 验证结果
 */
export const validatePassword = (password) => {
  const result = {
    isValid: false,
    strength: 0,
    message: ''
  }
  
  if (!password) {
    result.message = '密码不能为空'
    return result
  }
  
  if (password.length < 6) {
    result.message = '密码长度至少6位'
    return result
  }
  
  // 计算密码强度
  let strength = 0
  if (/[a-z]/.test(password)) strength++
  if (/[A-Z]/.test(password)) strength++
  if (/\d/.test(password)) strength++
  if (/[^a-zA-Z\d]/.test(password)) strength++
  
  result.strength = strength
  result.isValid = strength >= 2
  
  if (!result.isValid) {
    result.message = '密码需要包含字母、数字或特殊字符'
  }
  
  return result
}

/**
 * 验证用户名格式
 * @param {string} username - 用户名
 * @returns {Object} 验证结果
 */
export const validateUsername = (username) => {
  const result = {
    isValid: false,
    message: ''
  }
  
  if (!username) {
    result.message = '用户名不能为空'
    return result
  }
  
  if (username.length < 2 || username.length > 20) {
    result.message = '用户名长度需在2-20个字符之间'
    return result
  }
  
  const usernameRegex = /^[a-zA-Z0-9\u4e00-\u9fa5_-]+$/
  if (!usernameRegex.test(username)) {
    result.message = '用户名只能包含中文、字母、数字、下划线和连字符'
    return result
  }
  
  result.isValid = true
  return result
}

/**
 * 验证URL格式
 * @param {string} url - URL地址
 * @returns {boolean} 是否有效
 */
export const validateUrl = (url) => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

/**
 * 验证身份证号格式
 * @param {string} idCard - 身份证号
 * @returns {boolean} 是否有效
 */
export const validateIdCard = (idCard) => {
  const idCardRegex = /^[1-9]\d{5}(18|19|20)\d{2}((0[1-9])|(1[0-2]))(([0-2][1-9])|10|20|30|31)\d{3}[0-9Xx]$/
  return idCardRegex.test(idCard)
}

/**
 * 验证数字范围
 * @param {number} num - 数字
 * @param {number} min - 最小值
 * @param {number} max - 最大值
 * @returns {boolean} 是否在范围内
 */
export const validateNumberRange = (num, min, max) => {
  return num >= min && num <= max
}

/**
 * 验证必填字段
 * @param {*} value - 字段值
 * @param {string} fieldName - 字段名称
 * @returns {Object} 验证结果
 */
export const validateRequired = (value, fieldName) => {
  const result = {
    isValid: false,
    message: ''
  }
  
  if (value === null || value === undefined || value === '') {
    result.message = `${fieldName}不能为空`
    return result
  }
  
  if (Array.isArray(value) && value.length === 0) {
    result.message = `${fieldName}不能为空`
    return result
  }
  
  result.isValid = true
  return result
}

/**
 * 验证文件类型
 * @param {File} file - 文件对象
 * @param {string[]} allowedTypes - 允许的文件类型
 * @returns {Object} 验证结果
 */
export const validateFileType = (file, allowedTypes) => {
  const result = {
    isValid: false,
    message: ''
  }
  
  if (!file) {
    result.message = '文件不能为空'
    return result
  }
  
  const fileType = file.type
  const isValidType = allowedTypes.some(type => fileType.includes(type))
  
  if (!isValidType) {
    result.message = `只支持 ${allowedTypes.join(', ')} 格式的文件`
    return result
  }
  
  result.isValid = true
  return result
}

/**
 * 验证文件大小
 * @param {File} file - 文件对象
 * @param {number} maxSize - 最大文件大小（MB）
 * @returns {Object} 验证结果
 */
export const validateFileSize = (file, maxSize) => {
  const result = {
    isValid: false,
    message: ''
  }
  
  if (!file) {
    result.message = '文件不能为空'
    return result
  }
  
  const fileSizeMB = file.size / 1024 / 1024
  
  if (fileSizeMB > maxSize) {
    result.message = `文件大小不能超过 ${maxSize}MB`
    return result
  }
  
  result.isValid = true
  return result
}

/**
 * 表单验证器
 * @param {Object} rules - 验证规则
 * @param {Object} formData - 表单数据
 * @returns {Object} 验证结果
 */
export const validateForm = (rules, formData) => {
  const errors = {}
  let isValid = true
  
  for (const [field, rule] of Object.entries(rules)) {
    const value = formData[field]
    
    if (rule.required) {
      const requiredResult = validateRequired(value, rule.label || field)
      if (!requiredResult.isValid) {
        errors[field] = requiredResult.message
        isValid = false
        continue
      }
    }
    
    if (rule.validator) {
      const validatorResult = rule.validator(value, formData)
      if (!validatorResult.isValid) {
        errors[field] = validatorResult.message
        isValid = false
      }
    }
  }
  
  return {
    isValid,
    errors
  }
}