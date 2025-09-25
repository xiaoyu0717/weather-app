# 中国天气查询应用

> 基于和风天气API的专业天气查询平台，支持中国省会以上城市的实时天气、未来预报和空气质量查询。

## ✨ 功能特性

### 📱 核心功能
- **智能城市搜索** - 支持拼音、中文搜索，实时建议
- **实时天气** - 温度、湿度、风速、气压、能见度等详细信息
- **未来预报** - 7天天气预报，包含详细气象数据
- **空气质量** - PM2.5、PM10、AQI等空气质量指标
- **热门城市** - 快速选择常用城市

### 🚀 技术特性
- **高性能缓存** - 智能缓存机制，减少API调用
- **防抖搜索** - 优化搜索体验，避免频繁请求
- **错误重试** - 自动重试机制，提高稳定性
- **响应式设计** - 完美适配手机、平板、桌面设备
- **现代化UI** - 毛玻璃效果、动画交互、深色模式支持
- **离线提示** - PWA就绪，支持离线使用

## 🛠️ 技术栈

- **前端框架**: 原生 JavaScript (ES6+)
- **样式技术**: CSS3 (Grid、Flexbox、动画)
- **天气API**: 和风天气API v7
- **缓存策略**: LocalStorage + 内存缓存
- **打包工具**: 无需打包，直接使用

## 📦 项目结构

```
frontend-demo/
├── index.html          # 主页面
├── style.css           # 样式文件
├── app.js              # 主应用逻辑
├── cities.js           # 城市数据和搜索
├── weather-api.js      # 天气API封装
└── README.md           # 项目说明
```

## 🚀 快速开始

### 1. API密钥配置

**✅ 已预配置API密钥，基于官方标准！**
- 凭据名称: aitest
- 凭据ID: KFPNWJQJKG  
- API Key: `b70615025fe4493aab6a837f1c4c86d5`
- 认证方式: `X-QW-Api-Key` 头部认证（官方推荐）
- 参考文档: [和风天气API配置](https://dev.qweather.com/docs/configuration/api-config/)

如需更换API密钥，访问 [和风天气开发平台](https://dev.qweather.com)：
1. 注册并登录和风天气开发平台
2. 创建新应用，选择「Web应用」
3. 获取API Key (免费版每天1000次调用)

### 2. 使用应用

**🚀 API已按官方标准配置，可直接使用！**

**测试页面**:
- 🏠 **[主应用](http://localhost:8000/index.html)** - 完整的天气查询应用
- 🚀 **[连通性测试](http://localhost:8000/connectivity-test.html)** - ⭐ 快速验证API连通性
- 📋 **[官方标准测试](http://localhost:8000/official-standard-test.html)** - 基于官方文档的标准测试
- 🧪 **[官方API测试](http://localhost:8000/official-api-test.html)** - 多种测试方案
- 🔧 **[API调试工具](http://localhost:8000/debug-api.html)** - 深度调试和诊断
- ⚡ **[快速配置](http://localhost:8000/quick-start.html)** - 一键配置向导

**高级配置**:
```javascript
// 切换CORS代理模式
weatherAPI.toggleProxy(true/false);

// 切换认证方式
weatherAPI.toggleHeaderAuth(true/false);

// 设置新的API密钥
weatherAPI.qweatherConfig.key = '你的新API密钥';

// 查看当前配置
console.log(weatherAPI.qweatherConfig);
```

### 3. 部署运行

#### 方案一：本地开发
```bash
# 克隆或下载项目
# 使用任意HTTP服务器运行，例如：

# Python
python -m http.server 8000

# Node.js
npx http-server

# PHP
php -S localhost:8000
```

#### 方案二：在线部署

**GitHub Pages**
1. 上传代码到GitHub仓库
2. 在仓库设置中启用GitHub Pages
3. 访问 `https://用户名.github.io/仓库名`

**Netlify**
1. 拖拽项目文件夹到 [Netlify](https://netlify.com)
2. 自动部署完成

**Vercel**
```bash
npx vercel --prod
```

## 🎯 使用指南

### 城市搜索
- 在搜索框输入城市名称（如：北京、上海）
- 支持省份搜索（如：广东、江苏）
- 点击热门城市标签快速选择
- 使用键盘方向键导航搜索建议

### 天气查询
- 选择城市后自动加载天气数据
- 点击刷新按钮更新最新数据
- 数据自动缓存30分钟
- 支持自动刷新（每30分钟）

### 键盘快捷键
- `Enter` - 搜索天气
- `ESC` - 关闭搜索建议
- `F5` - 刷新天气数据
- `Ctrl+R` - 刷新天气数据

## 📊 支持的城市

### 直辖市
北京、上海、天津、重庆

### 省会城市
石家庄、太原、呼和浩特、沈阳、长春、哈尔滨、南京、杭州、合肥、福州、南昌、济南、郑州、武汉、长沙、广州、南宁、海口、成都、贵阳、昆明、拉萨、西安、兰州、西宁、银川、乌鲁木齐

### 重要城市
深圳、青岛、大连、厦门、宁波、苏州、无锡等

### 特别行政区
香港、澳门

## ⚡ 性能优化

### 缓存策略
- **内存缓存**: 实时天气数据缓存30分钟
- **本地存储**: 上次选择的城市持久化
- **智能更新**: 后台自动更新过期数据

### 加载优化
- **资源预加载**: 预加载核心JavaScript文件
- **防抖搜索**: 300ms防抖，减少无效请求
- **懒加载**: 按需加载天气图标和动画

### 体验优化
- **加载动画**: 优雅的加载状态提示
- **错误处理**: 友好的错误信息展示
- **离线支持**: 缓存数据离线可用

## 🔧 配置选项

### API配置
```javascript
// 和风天气API配置
weatherAPI.qweatherConfig = {
  baseUrl: 'https://devapi.qweather.com/v7',
  key: '你的API密钥',
  timeout: 10000  // 请求超时时间(ms)
};

// 缓存配置
weatherAPI.cacheExpiry = 30 * 60 * 1000; // 缓存过期时间(ms)
```

### 应用配置
```javascript
// 自动刷新间隔(ms) - 默认30分钟
weatherApp.refreshInterval = 30 * 60 * 1000;

// 搜索防抖延迟(ms) - 默认300ms
weatherApp.searchDebounce = 300;
```

## 🐛 故障排除

### 常见问题

**1. API调用失败**
- 检查API密钥是否正确配置
- 确认API调用额度是否充足
- 检查网络连接是否正常

**2. 城市搜索无结果**
- 确保输入的是中国城市名称
- 尝试使用省份名称搜索
- 检查cities.js文件是否完整

**3. 样式显示异常**
- 清除浏览器缓存
- 检查CSS文件是否正确加载
- 确认浏览器支持现代CSS特性

### 调试模式
```javascript
// 开启调试模式
weatherAPI.debug = true;

// 查看缓存状态
console.log(weatherAPI.getCacheStats());

// 清除所有缓存
weatherAPI.clearCache();
```

## 📱 浏览器支持

| 浏览器 | 版本要求 |
|--------|----------|
| Chrome | >= 60 |
| Firefox | >= 60 |
| Safari | >= 12 |
| Edge | >= 79 |

### 功能支持
- ✅ ES6+ 语法
- ✅ CSS Grid & Flexbox
- ✅ Fetch API
- ✅ LocalStorage
- ✅ CSS 自定义属性

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

### 开发环境
1. Fork本仓库
2. 创建功能分支
3. 提交变更
4. 创建Pull Request

### 代码规范
- 使用ES6+语法
- 遵循驼峰命名规则
- 添加必要的注释
- 保持代码简洁易读

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

- [和风天气](https://dev.qweather.com) - 提供专业的天气数据服务
- 所有贡献者和用户的支持

## 📞 支持

如果您在使用过程中遇到问题或有任何建议，欢迎：

- 提交 [GitHub Issue](https://github.com/你的用户名/weather-app/issues)
- 发送邮件至：your-email@example.com
- 参与讨论：[GitHub Discussions](https://github.com/你的用户名/weather-app/discussions)

---

**⭐ 如果这个项目对您有帮助，请给一个Star支持！**
