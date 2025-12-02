// 主应用程序
class App {
  constructor() {
    this.seatMap = null;
    this.currentPage = 'home';
    this.init();
  }

  init() {
    this.bindEvents();
    this.loadHomePage();
    this.initDateInputs();
  }

  bindEvents() {
    // 导航点击事件
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const pageId = link.getAttribute('href').substring(1);
        this.navigateToPage(pageId);
      });
    });

    // 功能卡片点击事件
    document.querySelectorAll('.card[data-page]').forEach(card => {
      card.addEventListener('click', () => {
        const pageId = card.getAttribute('data-page');
        this.navigateToPage(pageId);
      });
    });

    // 模态框关闭事件
    document.querySelector('.modal-close').addEventListener('click', () => {
      Utils.hideModal();
    });

    // 移动端导航切换
    document.querySelector('.nav-toggle').addEventListener('click', () => {
      document.querySelector('.nav-menu').classList.toggle('active');
    });
  }

  navigateToPage(pageId) {
    if (this.currentPage === pageId) return;
    
    this.currentPage = pageId;
    Utils.navigateTo(pageId);
    
    // 页面特定的初始化
    switch (pageId) {
      case 'booking':
        this.initBookingPage();
        break;
      case 'resources':
        this.loadResourcesPage();
        break;
      case 'matching':
        this.initMatchingPage();
        break;
      case 'profile':
        this.loadProfilePage();
        break;
    }
  }

  async loadHomePage() {
    try {
      // 加载房间列表
      const rooms = await api.seats.getRooms();
      this.renderRoomList(rooms);
      
      // 设置当前日期
      document.getElementById('currentDate').textContent = Utils.getCurrentDate();
      
      // 加载今日预约（如果有的话）
      this.loadTodayBookings();
      
    } catch (error) {
      console.error('加载首页数据失败:', error);
    }
  }

  renderRoomList(rooms) {
    const roomList = document.getElementById('roomList');
    
    if (rooms.length === 0) {
      roomList.innerHTML = '<div class="empty-state">暂无可用自习室</div>';
      return;
    }
    
    roomList.innerHTML = rooms.map(room => `
      <div class="room-card" onclick="app.goToBooking(${room.id})">
        <div class="room-info">
          <h3>${room.name}</h3>
          <span class="room-floor">${room.floor}楼</span>
          <span class="room-capacity">${room.capacity}个座位</span>
        </div>
        <div class="room-status">
          <span class="status-text">可预约</span>
          <span>→</span>
        </div>
      </div>
    `).join('');
  }

  async loadTodayBookings() {
    try {
      // 这里应该加载用户的今日预约
      // 暂时隐藏，因为是演示版本
      const todayBookingsSection = document.getElementById('todayBookingsSection');
      todayBookingsSection.style.display = 'none';
    } catch (error) {
      console.error('加载今日预约失败:', error);
    }
  }

  goToBooking(roomId = 1) {
    this.navigateToPage('booking');
    // 可以在这里设置选中的房间ID
  }

  initBookingPage() {
    if (!this.seatMap) {
      this.seatMap = new SeatMap('seatCanvas');
    }
    
    // 加载座位数据
    const roomId = 1; // 默认房间
    const date = Utils.getCurrentDate();
    this.seatMap.loadSeats(roomId, date);
  }

  async loadResourcesPage() {
    try {
      const resources = await api.resources.getList();
      this.renderResourceList(resources);
      
      // 绑定筛选事件
      this.bindResourceFilters();
      
    } catch (error) {
      console.error('加载资料列表失败:', error);
    }
  }

  renderResourceList(resources) {
    const resourceList = document.getElementById('resourceList');
    
    if (resources.length === 0) {
      resourceList.innerHTML = '<div class="empty-state">暂无资料</div>';
      return;
    }
    
    resourceList.innerHTML = resources.map(resource => `
      <div class="resource-card">
        <div class="resource-header">
          <div class="author-info">
            <img class="author-avatar" src="${resource.author.avatar}" alt="头像">
            <span class="author-name">${resource.author.nickname}</span>
          </div>
          <span class="upload-time">${Utils.getRelativeTime(resource.created_at)}</span>
        </div>
        
        <div class="resource-content">
          <h3 class="resource-title">${resource.title}</h3>
          <p class="resource-desc">${resource.description}</p>
          
          <div class="resource-tags">
            ${resource.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
          </div>
        </div>
        
        <div class="resource-footer">
          <div class="resource-stats">
            <span class="stat-item">👍 ${resource.like_count}</span>
            <span class="stat-item">📥 ${resource.download_count}</span>
          </div>
          
          <div class="resource-actions">
            <button class="action-btn-small" onclick="app.likeResource(${resource.id})">👍</button>
            <button class="action-btn-small" onclick="app.favoriteResource(${resource.id})">⭐</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  bindResourceFilters() {
    // 学科筛选
    document.getElementById('subjectFilter').addEventListener('change', (e) => {
      this.filterResources({ subject: e.target.value });
    });
    
    // 排序切换
    document.querySelectorAll('.sort-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.sort-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        const sortType = tab.getAttribute('data-sort');
        this.filterResources({ sort: sortType });
      });
    });
  }

  async filterResources(filters) {
    try {
      const resources = await api.resources.getList(filters);
      this.renderResourceList(resources);
    } catch (error) {
      console.error('筛选资料失败:', error);
    }
  }

  async likeResource(resourceId) {
    try {
      await api.resources.interact(resourceId, 'like');
      // 重新加载资料列表
      this.loadResourcesPage();
    } catch (error) {
      console.error('点赞失败:', error);
    }
  }

  async favoriteResource(resourceId) {
    try {
      await api.resources.interact(resourceId, 'favorite');
    } catch (error) {
      console.error('收藏失败:', error);
    }
  }

  initMatchingPage() {
    // 加载用户偏好设置
    const preferences = Utils.getStorage('userPreferences', {});
    this.loadUserPreferences(preferences);
  }

  loadUserPreferences(preferences) {
    // 设置学习目标
    if (preferences.studyGoals) {
      preferences.studyGoals.forEach(goal => {
        const checkbox = document.querySelector(`#studyGoals input[value="${goal}"]`);
        if (checkbox) checkbox.checked = true;
      });
    }
    
    // 设置偏好时间
    if (preferences.preferredTimes) {
      preferences.preferredTimes.forEach(time => {
        const checkbox = document.querySelector(`#preferredTimes input[value="${time}"]`);
        if (checkbox) checkbox.checked = true;
      });
    }
    
    // 设置专注程度
    if (preferences.focusLevel) {
      const radio = document.querySelector(`#focusLevel input[value="${preferences.focusLevel}"]`);
      if (radio) radio.checked = true;
    }
  }

  loadProfilePage() {
    // 加载用户信息和统计数据
    const userInfo = Utils.getStorage('userInfo', {
      nickname: '学习者',
      avatar: 'https://via.placeholder.com/80',
      studyHours: 0,
      sharePoints: 0,
      bookingCount: 0
    });
    
    this.renderUserProfile(userInfo);
  }

  renderUserProfile(userInfo) {
    // 更新用户信息显示
    const userInfoDiv = document.getElementById('userInfo');
    if (userInfoDiv) {
      userInfoDiv.querySelector('.avatar').src = userInfo.avatar;
      userInfoDiv.querySelector('.nickname').textContent = userInfo.nickname;
    }
    
    // 更新统计数据
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length >= 3) {
      statNumbers[0].textContent = userInfo.studyHours || 0;
      statNumbers[1].textContent = userInfo.sharePoints || 0;
      statNumbers[2].textContent = userInfo.bookingCount || 0;
    }
  }

  initDateInputs() {
    // 设置日期输入框的默认值和最小值
    const bookingDate = document.getElementById('bookingDate');
    const startTime = document.getElementById('startTime');
    const endTime = document.getElementById('endTime');
    
    if (bookingDate) {
      bookingDate.value = Utils.getCurrentDate();
      bookingDate.min = Utils.getCurrentDate();
      
      // 设置最大日期（7天后）
      const maxDate = new Date();
      maxDate.setDate(maxDate.getDate() + 7);
      bookingDate.max = Utils.formatTime(maxDate, 'YYYY-MM-DD');
    }
    
    if (startTime) {
      startTime.value = Utils.getCurrentTime();
    }
    
    if (endTime) {
      // 默认结束时间为开始时间后2小时
      const currentTime = new Date();
      currentTime.setHours(currentTime.getHours() + 2);
      endTime.value = Utils.formatTime(currentTime, 'HH:mm');
    }
  }
}

// 全局函数
window.refreshSeatMap = function() {
  if (app.seatMap) {
    app.seatMap.refresh();
  }
};

window.resetView = function() {
  if (app.seatMap) {
    app.seatMap.resetView();
  }
};

window.submitBooking = async function() {
  const selectedSeat = app.seatMap?.selectedSeat;
  const bookingDate = document.getElementById('bookingDate').value;
  const startTime = document.getElementById('startTime').value;
  const endTime = document.getElementById('endTime').value;
  
  if (!selectedSeat) {
    Utils.showError('请选择座位');
    return;
  }
  
  if (!startTime || !endTime) {
    Utils.showError('请选择时间');
    return;
  }
  
  if (startTime >= endTime) {
    Utils.showError('结束时间必须晚于开始时间');
    return;
  }
  
  try {
    const bookingData = {
      seatId: selectedSeat.id,
      startTime: `${bookingDate} ${startTime}:00`,
      endTime: `${bookingDate} ${endTime}:00`
    };
    
    await api.bookings.create(bookingData);
    
    // 重置表单
    document.getElementById('selectedSeat').style.display = 'none';
    app.seatMap.selectedSeat = null;
    app.seatMap.refresh();
    
  } catch (error) {
    console.error('预约失败:', error);
  }
};

window.searchMatches = async function() {
  // 收集用户偏好
  const studyGoals = Array.from(document.querySelectorAll('#studyGoals input:checked'))
    .map(input => input.value);
  const preferredTimes = Array.from(document.querySelectorAll('#preferredTimes input:checked'))
    .map(input => input.value);
  const focusLevel = document.querySelector('#focusLevel input:checked')?.value || 'medium';
  
  if (studyGoals.length === 0) {
    Utils.showError('请选择学习目标');
    return;
  }
  
  if (preferredTimes.length === 0) {
    Utils.showError('请选择偏好时间');
    return;
  }
  
  const preferences = { studyGoals, preferredTimes, focusLevel };
  
  try {
    // 保存偏好设置
    await api.matching.setPreferences(preferences);
    
    // 请求匹配
    const matches = await api.matching.requestMatch({ preferences });
    
    // 显示匹配结果
    app.renderMatchResults(matches);
    
  } catch (error) {
    console.error('搜索匹配失败:', error);
  }
};

window.showUploadModal = function() {
  const content = `
    <h3>上传学习资料</h3>
    <form id="uploadForm">
      <div class="form-item">
        <label class="form-label">资料标题</label>
        <input type="text" class="form-input" placeholder="请输入资料标题" required>
      </div>
      <div class="form-item">
        <label class="form-label">资料描述</label>
        <textarea class="form-input" rows="3" placeholder="请描述资料内容"></textarea>
      </div>
      <div class="form-item">
        <label class="form-label">学科分类</label>
        <select class="form-input" required>
          <option value="">请选择学科</option>
          <option value="数学">数学</option>
          <option value="英语">英语</option>
          <option value="计算机">计算机</option>
          <option value="物理">物理</option>
          <option value="化学">化学</option>
        </select>
      </div>
      <div class="form-item">
        <label class="form-label">选择文件</label>
        <input type="file" class="form-input" accept=".pdf,.doc,.docx,.txt,.jpg,.png" required>
      </div>
      <button type="submit" class="btn" style="width: 100%; margin-top: 20px;">上传资料</button>
    </form>
  `;
  
  Utils.showModal(content, '上传资料');
  
  // 绑定表单提交事件
  document.getElementById('uploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    try {
      await api.resources.upload({});
      Utils.hideModal();
      app.loadResourcesPage(); // 重新加载资料列表
    } catch (error) {
      console.error('上传失败:', error);
    }
  });
};

// 其他全局函数
window.showMyBookings = function() {
  Utils.showModal('<p>我的预约功能开发中...</p>', '我的预约');
};

window.showMyGroups = function() {
  Utils.showModal('<p>我的小组功能开发中...</p>', '我的小组');
};

window.showMyResources = function() {
  Utils.showModal('<p>我的资料功能开发中...</p>', '我的资料');
};

window.showSettings = function() {
  Utils.showModal('<p>设置功能开发中...</p>', '设置');
};

window.showPrivacy = function() {
  const content = `
    <h3>隐私政策</h3>
    <div style="max-height: 400px; overflow-y: auto; line-height: 1.6;">
      <h4>1. 信息收集</h4>
      <p>我们收集您主动提供的信息，包括但不限于：微信授权的基本信息、学习偏好和目标设置、座位预约记录、上传的学习资料。</p>
      
      <h4>2. 信息使用</h4>
      <p>我们使用收集的信息用于：提供座位预约服务、学习搭子匹配、资料共享功能、改善用户体验。</p>
      
      <h4>3. 信息保护</h4>
      <p>我们采取合理的安全措施保护您的个人信息：数据加密传输、访问权限控制、定期安全审计、数据备份保护。</p>
      
      <h4>4. 联系我们</h4>
      <p>如有任何问题，请联系我们：邮箱：privacy@yunqing-study.com</p>
    </div>
  `;
  Utils.showModal(content);
};

window.showTerms = function() {
  const content = `
    <h3>用户协议</h3>
    <div style="max-height: 400px; overflow-y: auto; line-height: 1.6;">
      <h4>1. 服务说明</h4>
      <p>云静自习室是一款智能自习室管理平台，为用户提供：座位预约服务、学习搭子匹配、学习资料共享、学习数据统计。</p>
      
      <h4>2. 用户义务</h4>
      <p>使用本服务时，您需要：提供真实有效的信息、遵守自习室管理规定、不得恶意占用座位、文明使用共享功能、尊重其他用户权益。</p>
      
      <h4>3. 服务规范</h4>
      <p>为维护良好的学习环境：预约后请按时到场、临时离开请设置保护、禁止上传违规内容、保持自习室安静整洁。</p>
      
      <h4>4. 联系我们</h4>
      <p>技术支持：support@yunqing-study.com</p>
    </div>
  `;
  Utils.showModal(content);
};

// 扩展App类的方法
App.prototype.renderMatchResults = function(matches) {
  const matchesSection = document.getElementById('matchesSection');
  const matchesList = document.getElementById('matchesList');
  
  if (matches.length === 0) {
    matchesList.innerHTML = `
      <div class="empty-matches">
        <p class="empty-text">暂无匹配的学习搭子</p>
        <p class="empty-tip">试试调整一下匹配条件吧</p>
      </div>
    `;
  } else {
    matchesList.innerHTML = matches.map(match => `
      <div class="match-card">
        <div class="match-header">
          <img class="match-avatar" src="${match.avatar}" alt="头像">
          <div class="match-info">
            <h4 class="match-name">${match.nickname}</h4>
            <span class="match-compatibility">匹配度: ${Math.round(match.compatibility * 100)}%</span>
          </div>
          <div class="match-stats">
            <span class="study-hours">${match.studyHours}h</span>
          </div>
        </div>
        
        <div class="match-goals">
          <span class="goals-label">共同目标:</span>
          <div class="goals-list">
            ${match.commonGoals.map(goal => `<span class="goal-tag">${goal}</span>`).join('')}
          </div>
        </div>
        
        <div class="match-actions">
          <button class="invite-btn" onclick="app.invitePartner(${match.userId})">发送邀请</button>
        </div>
      </div>
    `).join('');
  }
  
  matchesSection.style.display = 'block';
};

App.prototype.invitePartner = function(userId) {
  Utils.showSuccess('邀请已发送');
};

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
});