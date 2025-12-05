import request from '@/utils/request'

const KNOWLEDGE_BASE_URL = "/knowledge"

class KnowledgeAPI {
  /**
   * 获取分类列表
   */
  static getCategories() {
    return request({
      url: `${KNOWLEDGE_BASE_URL}/categories`,
      method: "get"
    })
  }

  /**
   * 获取文章列表
   * @param {Object} params - 查询参数
   * @param {number} params.page - 页码
   * @param {number} params.pageSize - 每页数量
   * @param {number} params.categoryId - 分类ID筛选
   * @param {string} params.keyword - 关键词搜索
   */
  static getArticles(params = {}) {
    return request({
      url: `${KNOWLEDGE_BASE_URL}/articles`,
      method: "get",
      params: params
    })
  }

  /**
   * 获取文章列表（管理员接口）
   * @param {Object} params - 查询参数
   * @param {number} params.page - 页码
   * @param {number} params.pageSize - 每页数量
   * @param {number} params.categoryId - 分类ID筛选
   * @param {string} params.keyword - 关键词搜索
   * @param {string} params.status - 状态筛选
   */
  static getAdminArticles(params = {}) {
    return request({
      url: `${KNOWLEDGE_BASE_URL}/admin/articles`,
      method: "get",
      params: params
    })
  }

  /**
   * 获取文章详情
   * @param {number} id - 文章ID
   */
  static getArticleDetail(id) {
    return request({
      url: `${KNOWLEDGE_BASE_URL}/articles/${id}`,
      method: "get"
    })
  }

  /**
   * 获取热门文章
   * @param {number} limit - 限制数量
   */
  static getPopularArticles(limit = 5) {
    return request({
      url: `${KNOWLEDGE_BASE_URL}/articles/popular/${limit}`,
      method: "get"
    })
  }

  /**
   * 用户提交文章（待审核状态）
   * @param {Object} data - 文章数据
   * @param {string} data.title - 文章标题
   * @param {number} data.category_id - 分类ID
   * @param {string} data.summary - 文章摘要
   * @param {string} data.content - 文章内容
   * @param {string} data.author - 作者
   */
  static submitArticle(data) {
    return request({
      url: `${KNOWLEDGE_BASE_URL}/articles/submit`,
      method: "post",
      data: data
    })
  }

  /**
   * 获取用户提交的文章列表
   * @param {Object} params - 查询参数
   * @param {number} params.page - 页码
   * @param {number} params.pageSize - 每页数量
   */
  static getMyArticles(params = {}) {
    return request({
      url: `${KNOWLEDGE_BASE_URL}/articles/my`,
      method: "get",
      params: params
    })
  }

  /**
   * 创建文章（管理员权限）
   * @param {Object} data - 文章数据
   * @param {string} data.title - 文章标题
   * @param {number} data.category_id - 分类ID
   * @param {string} data.summary - 文章摘要
   * @param {string} data.content - 文章内容
   * @param {string} data.author - 作者
   * @param {string} data.publish_date - 发布日期
   */
  static createArticle(data) {
    return request({
      url: `${KNOWLEDGE_BASE_URL}/articles`,
      method: "post",
      data: data
    })
  }

  /**
   * 更新文章（管理员权限）
   * @param {number} id - 文章ID
   * @param {Object} data - 文章数据
   * @param {string} data.title - 文章标题
   * @param {number} data.category_id - 分类ID
   * @param {string} data.summary - 文章摘要
   * @param {string} data.content - 文章内容
   * @param {string} data.author - 作者
   * @param {string} data.publish_date - 发布日期
   * @param {number} data.status - 状态
   */
  static updateArticle(id, data) {
    return request({
      url: `${KNOWLEDGE_BASE_URL}/articles/${id}`,
      method: "put",
      data: data
    })
  }

  /**
   * 更新文章状态（管理员权限）
   * @param {number} id - 文章ID
   * @param {number} status - 状态
   * @param {string} reason - 原因
   */
  static updateArticleStatus(id, status, reason) {
    return request({
      url: `${KNOWLEDGE_BASE_URL}/articles/${id}/status`,
      method: "put",
      data: {
        status: status,
        reason: reason
      }
    })
  }

  /**
   * 删除文章（管理员权限）
   * @param {number} id - 文章ID
   */
  static deleteArticle(id) {
    return request({
      url: `${KNOWLEDGE_BASE_URL}/articles/${id}`,
      method: "delete"
    })
  }

  /**
   * 增加文章阅读量
   * @param {number} id - 文章ID
   */
  static incrementViewCount(id) {
    return request({
      url: `${KNOWLEDGE_BASE_URL}/articles/${id}/view`,
      method: "post"
    })
  }
}

export default KnowledgeAPI