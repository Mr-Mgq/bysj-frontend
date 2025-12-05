import request from '@/utils/request';

const USERS_BASE_URL = "/users";

class UsersAPI {
  /**
   * 获取当前用户信息
   */
  static getProfile() {
    return request({
      url: `${USERS_BASE_URL}/profile`,
      method: "get"
    });
  }

  /**
   * 更新用户信息
   * @param {Object} userData - 用户数据
   * @param {string} userData.username - 用户名
   * @param {string} userData.email - 邮箱
   * @param {string} userData.bio - 个人简介
   * @param {File} userData.avatar - 头像文件
   */
  static updateProfile(userData) {
    const formData = new FormData();
    
    // 添加文本字段
    if (userData.username) formData.append('username', userData.username);
    if (userData.email) formData.append('email', userData.email);
    if (userData.bio) formData.append('bio', userData.bio);
    
    // 添加头像文件
    if (userData.avatar && userData.avatar instanceof File) {
      formData.append('avatar', userData.avatar);
    }

    return request({
      url: `${USERS_BASE_URL}/profile`,
      method: "put",
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }

  /**
   * 上传头像
   * @param {File} avatarFile - 头像文件
   */
  static uploadAvatar(avatarFile) {
    const formData = new FormData();
    formData.append('avatar', avatarFile);

    return request({
      url: `${USERS_BASE_URL}/avatar`,
      method: "post",
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }

  /**
   * 获取用户列表（管理员功能）
   * @param {Object} params - 查询参数
   * @param {number} params.page - 页码
   * @param {number} params.pageSize - 每页数量
   * @param {string} params.username - 用户名搜索
   * @param {string} params.role - 角色筛选
   * @param {string} params.status - 状态筛选
   */
  static getUserList(params = {}) {
    return request({
      url: USERS_BASE_URL,
      method: "get",
      params: params
    });
  }



  /**
   * 更新用户信息（管理员功能）
   * @param {number} userId - 用户ID
   * @param {Object} userData - 用户数据
   * @param {string} userData.username - 用户名
   * @param {string} userData.email - 邮箱
   * @param {string} userData.role - 角色
   * @param {string} userData.bio - 个人简介
   */
  static updateUser(userId, userData) {
    return request({
      url: `${USERS_BASE_URL}/${userId}`,
      method: "put",
      data: userData
    });
  }

  /**
   * 删除用户
   * @param {number} userId - 用户ID
   */
  static deleteUser(userId) {
    return request({
      url: `${USERS_BASE_URL}/${userId}`,
      method: "delete"
    });
  }
}

export default UsersAPI;