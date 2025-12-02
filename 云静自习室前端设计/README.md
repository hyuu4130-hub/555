# 云静·智慧自习室平台

## 项目简介

云静·智慧自习室是一个集座位预约、学习社交、资源共享于一体的智能自习室管理平台。平台以"书院雅韵+闲适禅意"为设计理念，为用户提供温润雅致的学习环境预约体验。

## 核心功能

### 用户端功能
- **快速预约**: 30秒内完成座位预约，支持按时段、座位类型一键预约
- **离座保护**: 临时离座可设置保护期，超时自动释放座位
- **学习搭子匹配**: 智能匹配学习伙伴，支持组队打卡、互相提醒
- **资料共享墙**: 上传分享学习资料，通过点赞/收藏积累"书币"积分
- **信息服务**: 浏览活动通知、最新资讯，使用问题求助功能

### 管理端功能
- **数据可视化**: 自习室热力图、违规预警、物品清理记录
- **规则自定义**: 自主设置开放时长、清场规则
- **运营监管**: 座位使用状态、用户违规行为动态监管

## 技术架构

### 前端技术栈
- 微信小程序原生开发
- Canvas API (座位图渲染)
- WebSocket (实时通信)

### 后端技术栈
- Node.js + Express.js
- Socket.io (WebSocket服务)
- MySQL 8.0 (关系型数据)
- Redis 6.0 (缓存和会话)
- MongoDB (文档和日志)
- 阿里云OSS (文件存储)

### 基础设施
- Docker容器化部署
- Nginx反向代理
- RabbitMQ消息队列
- ELK日志分析栈

## 项目结构

```
├── miniprogram/          # 微信小程序前端
│   ├── pages/           # 页面文件
│   ├── components/      # 组件文件
│   ├── utils/          # 工具函数
│   └── app.js          # 小程序入口
├── backend/             # Node.js后端
│   ├── config/         # 配置文件
│   ├── models/         # 数据模型
│   ├── routes/         # 路由文件
│   ├── middleware/     # 中间件
│   ├── utils/          # 工具函数
│   ├── socket/         # WebSocket处理
│   └── app.js          # 服务器入口
└── .kiro/              # 项目规格文档
    └── specs/
        └── study-room-booking-platform/
            ├── requirements.md  # 需求文档
            ├── design.md       # 设计文档
            └── tasks.md        # 任务列表
```

## 快速开始

### 环境要求
- Node.js >= 16.0.0
- MySQL >= 8.0
- Redis >= 6.0
- 微信开发者工具

### 后端部署

1. 安装依赖
```bash
cd backend
npm install
```

2. 配置环境变量
```bash
cp .env.example .env
# 编辑 .env 文件，填入实际配置
```

3. 初始化数据库
```bash
# 创建数据库
mysql -u root -p -e "CREATE DATABASE yunqing_study_room CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 启动服务器（会自动创建表结构）
npm start
```

4. 启动服务
```bash
npm run dev  # 开发模式
npm start    # 生产模式
```

### 前端部署

1. 使用微信开发者工具打开 `miniprogram` 目录
2. 配置小程序AppID
3. 修改 `app.js` 中的服务器地址
4. 编译并预览

## 设计特色

### 书院雅韵主题
- **色彩方案**: 浅黛青、米白、赭石色
- **视觉元素**: 淡墨竹影、榫卯纹样、水墨印章
- **交互设计**: 毛笔笔触动画、水滴入砚加载效果
- **音效设计**: 轻敲木鱼、书页翻动声

### 用户体验
- **响应速度**: 座位状态查询 < 3秒，预约流程 < 30秒
- **实时同步**: WebSocket实现座位状态实时更新
- **智能匹配**: 基于偏好相似度的学习搭子匹配算法
- **积分激励**: "书币"积分体系激励资料分享

## 核心特性

- ✅ 30秒内完成预约流程
- ✅ 3秒内座位状态响应
- ✅ 实时WebSocket通信
- ✅ 智能匹配算法
- ✅ 完整的积分体系
- ✅ 书院风格UI设计
- ✅ 离座保护机制
- ✅ 资料共享平台

## 许可证

MIT License

## 联系我们

- 邮箱: contact@yunqing-study.com
- 官网: https://yunqing-study.com
- 技术支持: support@yunqing-study.com

---

*云静自习室 - 闲敲棋子落灯花*