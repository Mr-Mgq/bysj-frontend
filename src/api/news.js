import request from '@/utils/request';

const NEWS_BASE_URL = '/news';

class NewsAPI {
  /**
   * 获取新闻列表（公开接口）
   * @param {Object} params - 查询参数
   * @param {number} params.page - 页码
   * @param {number} params.pageSize - 每页数量
   * @param {string} params.category - 新闻分类
   * @param {string} params.keyword - 搜索关键词
   */
  static getNewsList(params = {}) {
    return request({
      url: `${NEWS_BASE_URL}/articles`,
      method: 'get',
      params
    });
  }

  /**
   * 获取新闻列表（管理员接口）
   * @param {Object} params - 查询参数
   * @param {number} params.page - 页码
   * @param {number} params.pageSize - 每页数量
   * @param {string} params.type - 新闻类型
   * @param {string} params.keyword - 搜索关键词
   * @param {string} params.categoryId - 分类ID
   * @param {string} params.status - 状态
   */
  static getAdminNewsList(params = {}) {
    return request({
      url: `${NEWS_BASE_URL}/admin/articles`,
      method: 'get',
      params
    });
  }

  /**
   * 获取新闻详情
   * @param {number|string} id - 新闻ID
   */
  static getNewsDetail(id) {
    return request({
      url: `${NEWS_BASE_URL}/articles/${id}`,
      method: 'get'
    });
  }

  /**
   * 增加新闻阅读量
   * @param {number|string} id - 新闻ID
   */
  static incrementViewCount(id) {
    return request({
      url: `${NEWS_BASE_URL}/articles/${id}/view`,
      method: 'post'
    });
  }

  /**
   * 获取热门新闻
   * @param {number} limit - 限制数量（默认 5）
   */
  static getPopularNews(limit = 5) {
    return request({
      url: `${NEWS_BASE_URL}/articles/popular`,
      method: 'get',
      params: { limit }
    });
  }

  /**
   * 获取新闻分类
   */
  static getNewsCategories() {
    return request({
      url: `${NEWS_BASE_URL}/categories`,
      method: 'get'
    });
  }

  /**
   * 创建新闻（管理员功能）
   * @param {Object} data - 新闻数据
   * @param {string} data.title - 新闻标题
   * @param {string} data.content - 新闻内容
   * @param {string} data.category - 新闻分类
   * @param {string} data.author - 作者
   * @param {string} [data.coverImage] - 封面图片URL
   */
  static createNews(data) {
    return request({
      url: `${NEWS_BASE_URL}/articles`,
      method: 'post',
      data
    });
  }

  /**
   * 更新新闻（管理员功能）
   * @param {number|string} id - 新闻ID
   * @param {Object} data - 新闻数据
   */
  static updateNews(id, data) {
    return request({
      url: `${NEWS_BASE_URL}/articles/${id}`,
      method: 'put',
      data
    });
  }

  /**
   * 删除新闻（管理员功能）
   * @param {number|string} id - 新闻ID
   */
  static deleteNews(id) {
    return request({
      url: `${NEWS_BASE_URL}/articles/${id}`,
      method: 'delete'
    });
  }
}

export default NewsAPI;
