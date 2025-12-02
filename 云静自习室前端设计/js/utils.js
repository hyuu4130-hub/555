// 工具函数
class Utils {
  // 格式化时间
  static formatTime(date, format = 'YYYY-MM-DD HH:mm:ss') {
    if (!date) return '';
    
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hour = String(d.getHours()).padStart(2, '0');
    const minute = String(d.getMinutes()).padStart(2, '0');
    const second = String(d.getSeconds()).padStart(2, '0');

    return format
      .replace('YYYY', year)
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hour)
      .replace('mm', minute)
      .replace('ss', second);
  }

  // 获取相对时间描述
  static getRelativeTime(date) {
    if (!date) return '';
    
    const now = new Date();
    const target = new Date(date);
    const diff = now.getTime() - target.getTime();
    
    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;
    const week = 7 * day;
    const month = 30 * day;
    
    if (diff < minute) {
      return '刚刚';
    } else if (diff < hour) {
      return `${Math.floor(diff / minute)}分钟前`;
    } else if (diff < day) {
      return `${Math.floor(diff / hour)}小时前`;
    } else if (diff < week) {
      return `${Math.floor(diff / day)}天前`;
    } else if (diff < month) {
      return `${Math.floor(diff / week)}周前`;
    } else {
      return this.formatTime(date, 'YYYY-MM-DD');
    }
  }

  // 防抖函数
  static debounce(func, delay = 300) {
    let timer = null;
    return function(...args) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        func.apply(this, args);
      }, delay);
    };
  }

  // 节流函数
  static throttle(func, delay = 300) {
    let timer = null;
    return function(...args) {
      if (!timer) {
        timer = setTimeout(() => {
          func.apply(this, args);
          timer = null;
        }, delay);
      }
    };
  }

  // 深拷贝对象
  static deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj);
    if (obj instanceof Array) return obj.map(item => this.deepClone(item));
    if (typeof obj === 'object') {
      const cloned = {};
      Object.keys(obj).forEach(key => {
        cloned[key] = this.deepClone(obj[key]);
      });
      return cloned;
    }
  }

  // 生成唯一ID
  static generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // 验证手机号
  static validatePhone(phone) {
    const phoneReg = /^1[3-9]\d{9}$/;
    return phoneReg.test(phone);
  }

  // 格式化文件大小
  static formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // 获取文件扩展名
  static getFileExtension(filename) {
    return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
  }

  // 检查文件类型是否允许
  static isFileTypeAllowed(filename, allowedTypes = ['pdf', 'doc', 'docx', 'txt', 'jpg', 'png']) {
    const extension = this.getFileExtension(filename).toLowerCase();
    return allowedTypes.includes(extension);
  }

  // 本地存储
  static setStorage(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('存储数据失败:', error);
      return false;
    }
  }

  static getStorage(key, defaultValue = null) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
      console.error('获取数据失败:', error);
      return defaultValue;
    }
  }

  static removeStorage(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('删除数据失败:', error);
      return false;
    }
  }

  // 显示提示
  static showToast(message, type = 'info', duration = 3000) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
      toast.className = 'toast';
    }, duration);
  }

  static showSuccess(message) {
    this.showToast(message, 'success');
  }

  static showError(message) {
    this.showToast(message, 'error');
  }

  static showWarning(message) {
    this.showToast(message, 'warning');
  }

  // 显示确认对话框
  static showConfirm(message, title = '提示') {
    return new Promise((resolve) => {
      const result = confirm(`${title}\n\n${message}`);
      resolve(result);
    });
  }

  // 显示模态框
  static showModal(content, title = '') {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
      ${title ? `<h3 style="margin-bottom: 20px; color: var(--primary-color);">${title}</h3>` : ''}
      ${content}
    `;
    
    modal.style.display = 'block';
    
    // 点击外部关闭
    modal.onclick = (e) => {
      if (e.target === modal) {
        this.hideModal();
      }
    };
  }

  static hideModal() {
    const modal = document.getElementById('modal');
    modal.style.display = 'none';
  }

  // 书币积分格式化显示
  static formatPoints(points) {
    if (points < 1000) {
      return points.toString();
    } else if (points < 10000) {
      return (points / 1000).toFixed(1) + 'k';
    } else {
      return (points / 10000).toFixed(1) + 'w';
    }
  }

  // 座位状态文字描述
  static getSeatStatusText(status) {
    const statusMap = {
      'available': '空闲',
      'occupied': '使用中',
      'reserved': '已预约',
      'maintenance': '维护中',
      'disabled': '不可用'
    };
    return statusMap[status] || '未知';
  }

  // 预约状态文字描述
  static getBookingStatusText(status) {
    const statusMap = {
      'pending': '待确认',
      'confirmed': '已确认',
      'in_use': '使用中',
      'completed': '已完成',
      'cancelled': '已取消',
      'no_show': '未到场'
    };
    return statusMap[status] || '未知';
  }

  // 页面跳转
  static navigateTo(pageId) {
    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(page => {
      page.classList.remove('active');
    });
    
    // 显示目标页面
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
      targetPage.classList.add('active');
    }
    
    // 更新导航状态
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
    });
    
    const targetNav = document.querySelector(`[href="#${pageId}"]`);
    if (targetNav) {
      targetNav.classList.add('active');
    }
    
    // 滚动到顶部
    window.scrollTo(0, 0);
  }

  // 获取当前日期
  static getCurrentDate() {
    return this.formatTime(new Date(), 'YYYY-MM-DD');
  }

  // 获取当前时间
  static getCurrentTime() {
    return this.formatTime(new Date(), 'HH:mm');
  }
}

// 导出工具类
window.Utils = Utils;