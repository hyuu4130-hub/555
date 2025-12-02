// API请求类
class ApiService {
  constructor() {
    this.baseUrl = 'https://api.yunqing-study.com'; // 后端API地址
    this.timeout = 10000;
  }

  // 通用请求方法
  async request(options) {
    const { url, method = 'GET', data = {}, headers = {} } = options;
    
    // 添加认证头
    const token = Utils.getStorage('token');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    // 添加通用头部
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
    headers['X-Requested-With'] = 'XMLHttpRequest';

    try {
      const config = {
        method,
        headers,
        signal: AbortSignal.timeout(this.timeout)
      };

      if (method !== 'GET' && data) {
        config.body = JSON.stringify(data);
      }

      const response = await fetch(`${this.baseUrl}${url}`, config);
      
      if (response.ok) {
        const result = await response.json();
        
        if (result.success) {
          return result.data;
        } else {
          throw new Error(result.message || '请求失败');
        }
      } else if (response.status === 401) {
        // token过期，清除登录状态
        this.clearAuth();
        Utils.showError('登录已过期，请重新登录');
        throw new Error('登录已过期，请重新登录');
      } else {
        throw new Error(`请求失败: ${response.status}`);
      }
    } catch (error) {
      console.error('API请求错误:', error);
      this.handleError(error);
      throw error;
    }
  }

  // GET请求
  get(url, params = {}) {
    const queryString = Object.keys(params)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&');
    
    const fullUrl = queryString ? `${url}?${queryString}` : url;
    
    return this.request({
      url: fullUrl,
      method: 'GET'
    });
  }

  // POST请求
  post(url, data = {}) {
    return this.request({
      url,
      method: 'POST',
      data
    });
  }

  // PUT请求
  put(url, data = {}) {
    return this.request({
      url,
      method: 'PUT',
      data
    });
  }

  // DELETE请求
  delete(url) {
    return this.request({
      url,
      method: 'DELETE'
    });
  }

  // 错误处理
  handleError(error) {
    let message = '网络异常，请稍后重试';
    
    if (error.message) {
      message = error.message;
    } else if (error.name === 'AbortError') {
      message = '请求超时，请检查网络连接';
    }

    Utils.showError(message);
  }

  // 清除认证信息
  clearAuth() {
    Utils.removeStorage('token');
    Utils.removeStorage('userInfo');
  }

  // 模拟数据 - 用于演示
  getMockData(type) {
    const mockData = {
      rooms: [
        {
          id: 1,
          name: '一楼自习室',
          floor: 1,
          capacity: 120,
          facilities: ['WiFi', '空调', '插座'],
          status: 'active'
        },
        {
          id: 2,
          name: '二楼自习室',
          floor: 2,
          capacity: 80,
          facilities: ['WiFi', '空调', '插座', '打印机'],
          status: 'active'
        },
        {
          id: 3,
          name: '三楼研讨室',
          floor: 3,
          capacity: 40,
          facilities: ['WiFi', '空调', '投影仪', '白板'],
          status: 'active'
        }
      ],
      
      seats: Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        seatNumber: `A${(i + 1).toString().padStart(2, '0')}`,
        seatType: 'single',
        position: {
          x: 100 + (i % 10) * 60,
          y: 100 + Math.floor(i / 10) * 60
        },
        status: ['available', 'occupied', 'reserved'][Math.floor(Math.random() * 3)],
        environment: {
          lighting: 'good',
          plants: Math.random() > 0.5
        }
      })),
      
      resources: [
        {
          id: 1,
          title: '高等数学重点知识点总结',
          description: '涵盖微积分、线性代数等核心内容，适合期末复习使用',
          author: { nickname: '数学小王子', avatar: 'https://via.placeholder.com/40' },
          subject: '数学',
          tags: ['高数', '期末复习', '知识点'],
          like_count: 156,
          download_count: 89,
          created_at: '2024-01-15'
        },
        {
          id: 2,
          title: '英语四级词汇速记手册',
          description: '精选四级高频词汇，配有记忆技巧和例句',
          author: { nickname: '英语达人', avatar: 'https://via.placeholder.com/40' },
          subject: '英语',
          tags: ['四级', '词汇', '速记'],
          like_count: 203,
          download_count: 145,
          created_at: '2024-01-12'
        },
        {
          id: 3,
          title: 'JavaScript进阶学习笔记',
          description: '从基础到进阶，包含ES6+新特性和实战项目',
          author: { nickname: '前端小白', avatar: 'https://via.placeholder.com/40' },
          subject: '计算机',
          tags: ['JavaScript', 'ES6', '前端'],
          like_count: 89,
          download_count: 67,
          created_at: '2024-01-10'
        }
      ],
      
      matches: [
        {
          userId: 1,
          nickname: '学霸小明',
          avatar: 'https://via.placeholder.com/50',
          compatibility: 0.85,
          commonGoals: ['考研', '期末考试'],
          studyHours: 120
        },
        {
          userId: 2,
          nickname: '努力小红',
          avatar: 'https://via.placeholder.com/50',
          compatibility: 0.78,
          commonGoals: ['四六级', '技能提升'],
          studyHours: 95
        },
        {
          userId: 3,
          nickname: '专注小李',
          avatar: 'https://via.placeholder.com/50',
          compatibility: 0.72,
          commonGoals: ['考研'],
          studyHours: 150
        }
      ]
    };
    
    return Promise.resolve(mockData[type] || []);
  }

  // 座位管理相关API
  seats = {
    getRooms: () => this.getMockData('rooms'),
    getStatus: (roomId, date) => this.getMockData('seats'),
    getDetail: (seatId) => this.get(`/api/seats/${seatId}`)
  };

  // 预约管理相关API
  bookings = {
    create: (bookingData) => {
      Utils.showSuccess('预约成功！');
      return Promise.resolve({ bookingId: Utils.generateId() });
    },
    getUserBookings: (status) => this.get('/api/bookings/user', { status }),
    cancel: (bookingId) => this.delete(`/api/bookings/${bookingId}`)
  };

  // 学习搭子相关API
  matching = {
    setPreferences: (preferences) => {
      Utils.setStorage('userPreferences', preferences);
      return Promise.resolve({ success: true });
    },
    requestMatch: (preferences) => this.getMockData('matches')
  };

  // 资料共享相关API
  resources = {
    getList: (params) => this.getMockData('resources'),
    upload: (resourceData) => {
      Utils.showSuccess('资料上传成功！');
      return Promise.resolve({ resourceId: Utils.generateId() });
    },
    interact: (resourceId, action) => {
      Utils.showSuccess(action === 'like' ? '点赞成功' : '收藏成功');
      return Promise.resolve({ success: true });
    }
  };
}

// 创建全局API实例
window.api = new ApiService();