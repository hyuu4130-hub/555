// 座位地图绘制类
class SeatMap {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.seats = [];
    this.selectedSeat = null;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    
    this.initCanvas();
    this.bindEvents();
  }

  initCanvas() {
    // 设置画布尺寸
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
    
    // 设置高DPI支持
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.scale(dpr, dpr);
    this.canvas.style.width = rect.width + 'px';
    this.canvas.style.height = rect.height + 'px';
  }

  bindEvents() {
    // 点击事件
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const clickedSeat = this.findSeatAtPosition(x, y);
      if (clickedSeat && clickedSeat.status === 'available') {
        this.selectSeat(clickedSeat);
      }
    });

    // 窗口大小改变时重新初始化
    window.addEventListener('resize', Utils.debounce(() => {
      this.initCanvas();
      this.draw();
    }, 300));
  }

  async loadSeats(roomId, date) {
    try {
      this.seats = await api.seats.getStatus(roomId, date);
      this.draw();
    } catch (error) {
      console.error('加载座位数据失败:', error);
    }
  }

  draw() {
    const { width, height } = this.canvas;
    
    // 清空画布
    this.ctx.clearRect(0, 0, width, height);
    
    // 绘制背景
    this.drawBackground();
    
    // 绘制区域划分
    this.drawRegionDividers();
    
    // 绘制座位
    this.seats.forEach(seat => {
      this.drawSeat(seat);
    });
  }

  drawBackground() {
    const { width, height } = this.canvas;
    
    // 淡墨竹影背景
    const gradient = this.ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#F5F5DC'); // 米白
    gradient.addColorStop(0.5, '#FAFAFA');
    gradient.addColorStop(1, '#F0F8F0'); // 淡绿
    
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, width, height);
    
    // 添加竹影纹理效果
    this.ctx.globalAlpha = 0.1;
    this.ctx.strokeStyle = '#4A6741'; // 浅黛青
    this.ctx.lineWidth = 1;
    
    // 绘制竹叶纹样
    for (let i = 0; i < 5; i++) {
      const x = (width / 6) * (i + 1);
      const y = height * 0.2;
      this.drawBambooLeaf(x, y, 30, 15);
    }
    
    this.ctx.globalAlpha = 1;
  }

  drawBambooLeaf(x, y, width, height) {
    this.ctx.beginPath();
    this.ctx.moveTo(x, y);
    this.ctx.quadraticCurveTo(x + width/2, y - height, x + width, y);
    this.ctx.quadraticCurveTo(x + width/2, y + height/2, x, y);
    this.ctx.stroke();
  }

  drawRegionDividers() {
    const { width, height } = this.canvas;
    
    this.ctx.strokeStyle = '#CD853F'; // 赭石色
    this.ctx.lineWidth = 2;
    this.ctx.globalAlpha = 0.3;
    
    // 绘制榫卯风格的分割线
    const dividerCount = 3;
    for (let i = 1; i < dividerCount; i++) {
      const x = (width / dividerCount) * i;
      
      // 主分割线
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, height);
      this.ctx.stroke();
      
      // 榫卯装饰
      for (let j = 0; j < 4; j++) {
        const y = (height / 5) * (j + 1);
        this.drawMortiseDecoration(x, y, 20, 8);
      }
    }
    
    this.ctx.globalAlpha = 1;
  }

  drawMortiseDecoration(x, y, width, height) {
    this.ctx.fillStyle = '#CD853F';
    this.ctx.globalAlpha = 0.2;
    
    // 绘制榫卯形状
    this.ctx.fillRect(x - width/2, y - height/2, width, height);
    this.ctx.fillRect(x - width/4, y - height, width/2, height * 2);
    
    this.ctx.globalAlpha = 1;
  }

  drawSeat(seat) {
    const { position, status, seatNumber, seatType } = seat;
    const x = position.x;
    const y = position.y;
    const size = this.getSeatSize(seatType);
    const isSelected = this.selectedSeat && this.selectedSeat.id === seat.id;
    
    // 绘制座位背景
    this.drawSeatBackground(x, y, size, status, isSelected);
    
    // 绘制座位状态图标
    this.drawSeatStatusIcon(x, y, size, status);
    
    // 绘制座位号
    this.drawSeatNumber(x, y, size, seatNumber);
    
    // 绘制环境细节
    if (seat.environment) {
      this.drawEnvironmentDetails(x, y, size, seat.environment);
    }
  }

  getSeatSize(seatType) {
    const sizeMap = {
      'single': 40,
      'double': 60,
      'group': 80
    };
    return sizeMap[seatType] || 40;
  }

  drawSeatBackground(x, y, size, status, isSelected) {
    const colors = {
      'available': '#F5F5DC',    // 米白
      'occupied': '#CD853F',     // 赭石色
      'reserved': '#4A6741',     // 浅黛青
      'leave_protection': '#DDA0DD', // 淡紫色
      'maintenance': '#D3D3D3'   // 灰色
    };
    
    // 绘制圆角矩形背景
    const radius = 8;
    this.ctx.fillStyle = colors[status] || colors.available;
    
    if (isSelected) {
      this.ctx.shadowColor = '#4A6741';
      this.ctx.shadowBlur = 10;
      this.ctx.shadowOffsetX = 2;
      this.ctx.shadowOffsetY = 2;
    }
    
    this.drawRoundedRect(x - size/2, y - size/2, size, size, radius);
    this.ctx.fill();
    
    // 重置阴影
    this.ctx.shadowColor = 'transparent';
    this.ctx.shadowBlur = 0;
    this.ctx.shadowOffsetX = 0;
    this.ctx.shadowOffsetY = 0;
    
    // 绘制边框
    this.ctx.strokeStyle = status === 'available' ? '#4A6741' : '#FFFFFF';
    this.ctx.lineWidth = isSelected ? 3 : 1;
    this.drawRoundedRect(x - size/2, y - size/2, size, size, radius);
    this.ctx.stroke();
  }

  drawRoundedRect(x, y, width, height, radius) {
    this.ctx.beginPath();
    this.ctx.moveTo(x + radius, y);
    this.ctx.lineTo(x + width - radius, y);
    this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    this.ctx.lineTo(x + width, y + height - radius);
    this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    this.ctx.lineTo(x + radius, y + height);
    this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    this.ctx.lineTo(x, y + radius);
    this.ctx.quadraticCurveTo(x, y, x + radius, y);
    this.ctx.closePath();
  }

  drawSeatStatusIcon(x, y, size, status) {
    const iconSize = size * 0.4;
    
    this.ctx.save();
    this.ctx.translate(x, y - size * 0.1);
    
    switch (status) {
      case 'available':
        this.drawSealIcon(iconSize);
        break;
      case 'occupied':
      case 'reserved':
        this.drawBookIcon(iconSize);
        break;
      case 'leave_protection':
        this.drawProtectionIcon(iconSize);
        break;
      case 'maintenance':
        this.drawMaintenanceIcon(iconSize);
        break;
    }
    
    this.ctx.restore();
  }

  drawSealIcon(size) {
    this.ctx.fillStyle = '#4A6741';
    this.ctx.globalAlpha = 0.8;
    
    // 绘制圆形印章
    this.ctx.beginPath();
    this.ctx.arc(0, 0, size/2, 0, 2 * Math.PI);
    this.ctx.fill();
    
    // 绘制印章文字效果
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.font = `${size * 0.3}px serif`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('空', 0, 0);
    
    this.ctx.globalAlpha = 1;
  }

  drawBookIcon(size) {
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.globalAlpha = 0.9;
    
    // 绘制书本
    const bookWidth = size * 0.8;
    const bookHeight = size * 0.6;
    
    this.ctx.fillRect(-bookWidth/2, -bookHeight/2, bookWidth, bookHeight);
    
    // 绘制书脊
    this.ctx.fillStyle = '#F5F5DC';
    this.ctx.fillRect(-bookWidth/2, -bookHeight/2, bookWidth * 0.1, bookHeight);
    
    this.ctx.globalAlpha = 1;
  }

  drawProtectionIcon(size) {
    this.ctx.strokeStyle = '#DDA0DD';
    this.ctx.lineWidth = 2;
    this.ctx.globalAlpha = 0.8;
    
    // 绘制盾牌形状
    this.ctx.beginPath();
    this.ctx.moveTo(0, -size/2);
    this.ctx.quadraticCurveTo(size/2, -size/3, size/2, 0);
    this.ctx.quadraticCurveTo(size/2, size/3, 0, size/2);
    this.ctx.quadraticCurveTo(-size/2, size/3, -size/2, 0);
    this.ctx.quadraticCurveTo(-size/2, -size/3, 0, -size/2);
    this.ctx.stroke();
    
    this.ctx.globalAlpha = 1;
  }

  drawMaintenanceIcon(size) {
    this.ctx.strokeStyle = '#666666';
    this.ctx.lineWidth = 2;
    this.ctx.globalAlpha = 0.8;
    
    // 绘制工具图标
    this.ctx.beginPath();
    this.ctx.moveTo(-size/3, -size/3);
    this.ctx.lineTo(size/3, size/3);
    this.ctx.moveTo(size/3, -size/3);
    this.ctx.lineTo(-size/3, size/3);
    this.ctx.stroke();
    
    this.ctx.globalAlpha = 1;
  }

  drawSeatNumber(x, y, size, seatNumber) {
    this.ctx.fillStyle = '#333333';
    this.ctx.font = `${size * 0.25}px Arial`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(seatNumber, x, y + size * 0.3);
  }

  drawEnvironmentDetails(x, y, size, environment) {
    const detailSize = size * 0.15;
    let offsetX = size * 0.4;
    
    // 绘制绿植
    if (environment.plants) {
      this.ctx.fillStyle = '#228B22';
      this.ctx.globalAlpha = 0.6;
      this.ctx.beginPath();
      this.ctx.arc(x + offsetX, y - size * 0.4, detailSize, 0, 2 * Math.PI);
      this.ctx.fill();
      offsetX -= detailSize * 2;
      this.ctx.globalAlpha = 1;
    }
    
    // 绘制灯光
    if (environment.lighting === 'good') {
      this.ctx.fillStyle = '#FFD700';
      this.ctx.globalAlpha = 0.6;
      this.ctx.beginPath();
      this.ctx.arc(x + offsetX, y - size * 0.4, detailSize, 0, 2 * Math.PI);
      this.ctx.fill();
      this.ctx.globalAlpha = 1;
    }
  }

  findSeatAtPosition(x, y) {
    return this.seats.find(seat => {
      const seatX = seat.position.x;
      const seatY = seat.position.y;
      const size = this.getSeatSize(seat.seatType);
      
      return x >= seatX - size/2 && x <= seatX + size/2 &&
             y >= seatY - size/2 && y <= seatY + size/2;
    });
  }

  selectSeat(seat) {
    if (seat.status !== 'available') {
      Utils.showError('该座位不可选择');
      return;
    }
    
    this.selectedSeat = seat;
    this.draw();
    
    // 更新UI
    const selectedSeatDiv = document.getElementById('selectedSeat');
    const selectedSeatNumber = document.getElementById('selectedSeatNumber');
    
    if (selectedSeatDiv && selectedSeatNumber) {
      selectedSeatDiv.style.display = 'block';
      selectedSeatNumber.textContent = seat.seatNumber;
    }
  }

  refresh() {
    // 重新加载座位数据
    const roomId = 1; // 默认房间
    const date = Utils.getCurrentDate();
    this.loadSeats(roomId, date);
  }

  resetView() {
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.draw();
  }
}

// 导出座位地图类
window.SeatMap = SeatMap;