import request from '@/utils/request';

const AUTH_BASE_URL = "/auth";

class AuthAPI {
  /**
   * 用户登录
   * @param {Object} credentials - 登录凭证
   * @param {string} credentials.username - 用户名
   * @param {string} credentials.password - 密码
   */
  static login(credentials) {
    return request({
      url: `${AUTH_BASE_URL}/login`,
      method: "post",
      data: credentials
    });
  }

  /**
   * 用户注册
   * @param {Object|FormData} userData - 用户数据或FormData对象
   * @param {string} userData.username - 用户名
   * @param {string} userData.password - 密码
   * @param {string} userData.email - 邮箱
   * @param {File} userData.avatar - 头像文件
   */
  static register(userData) {
    // 如果是FormData对象，需要设置不同的Content-Type
    const config = {
      url: `${AUTH_BASE_URL}/register`,
      method: "post",
      data: userData
    };
    
    // 如果是FormData，设置multipart/form-data
    if (userData instanceof FormData) {
      config.headers = {
        'Content-Type': 'multipart/form-data'
      };
    }
    
    return request(config);
  }

  /**
   * 获取当前用户信息
   */
  static getCurrentUser() {
    return request({
      url: `${AUTH_BASE_URL}/me`,
      method: "get"
    });
  }

  /**
   * 退出登录
   */
  static logout() {
    return request({
      url: `${AUTH_BASE_URL}/logout`,
      method: "post"
    });
  }
}

export default AuthAPI;