# 部署指南

## 🌍 部署选项

### 1. GitHub Pages (推荐)

**优点**: 免费、自动HTTPS、CDN加速
**缺点**: 仅支持静态页面

```bash
# 1. 上传代码到GitHub仓库
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/用户名/仓库名.git
git push -u origin main

# 2. 启用GitHub Pages
# 访问仓库设置 → Pages → Source选择main分支

# 3. 访问地址
# https://用户名.github.io/仓库名
```

### 2. Netlify

**优点**: 自动部署、表单处理、重定向支持
**部署步骤**:
1. 访问 [netlify.com](https://netlify.com)
2. 拖拽项目文件夹到部署区域
3. 获得自动生成的域名

### 3. Vercel

**优点**: 极快的全球CDN、自动HTTPS
```bash
# 安装Vercel CLI
npm i -g vercel

# 部署
vercel --prod
```

### 4. 阿里云OSS

**适用**: 国内用户，访问速度快
```bash
# 1. 创建OSS Bucket
# 2. 配置静态网站托管
# 3. 上传文件
# 4. 绑定自定义域名(可选)
```

## 🔧 环境配置

### 生产环境配置

**config.js** (生产环境):
```javascript
window.CONFIG = {
  API_BASE_URL: 'https://devapi.qweather.com/v7',
  CACHE_EXPIRY: 30 * 60 * 1000,
  AUTO_REFRESH: 30 * 60 * 1000,
  DEBUG: false
};
```

**config.js** (开发环境):
```javascript
window.CONFIG = {
  API_BASE_URL: 'https://devapi.qweather.com/v7',
  CACHE_EXPIRY: 5 * 60 * 1000, // 5分钟缓存
  AUTO_REFRESH: 10 * 60 * 1000, // 10分钟刷新
  DEBUG: true
};
```

### 环境变量配置

**生产环境** (netlify.toml):
```toml
[build]
  publish = "."

[context.production.environment]
  NODE_ENV = "production"

[[headers]]
  for = "/*"
  [headers.values]
    Cache-Control = "public, max-age=3600"
    X-Content-Type-Options = "nosniff"
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
```

## 📊 性能优化

### 1. 静态资源优化

**CSS压缩**:
```bash
# 使用在线工具或命令行工具
npx clean-css-cli -o style.min.css style.css
```

**JavaScript压缩**:
```bash
# 使用Terser压缩
npx terser app.js -o app.min.js --compress --mangle
```

### 2. 图片优化

**图标优化**:
- 使用SVG替代PNG图标
- 启用gzip压缩
- 设置适当的缓存策略

### 3. CDN配置

**使用CDN加速**:
```html
<!-- 在index.html中添加 -->
<link rel="dns-prefetch" href="//cdn.jsdelivr.net">
<link rel="preconnect" href="https://devapi.qweather.com">
```

## 🔒 安全配置

### HTTPS配置

**Netlify**: 自动提供HTTPS
**GitHub Pages**: 自动提供HTTPS
**自定义服务器**: 使用Let's Encrypt

```nginx
# Nginx配置示例
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    location / {
        root /path/to/your/app;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
    
    # 缓存静态资源
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### CSP(内容安全策略)

```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline'; 
               style-src 'self' 'unsafe-inline';
               connect-src 'self' https://devapi.qweather.com https://api.openweathermap.org;
               img-src 'self' data:;">
```

## 🚀 CI/CD 自动部署

### GitHub Actions

**.github/workflows/deploy.yml**:
```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '16'
    
    - name: Install dependencies
      run: |
        npm install -g clean-css-cli terser
        
    - name: Build
      run: |
        clean-css-cli -o style.min.css style.css
        terser app.js -o app.min.js --compress --mangle
        
    - name: Deploy
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./
```

### Netlify配置

**netlify.toml**:
```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_ENV = "production"

# 重定向规则
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

# 头部设置
[[headers]]
  for = "/*.css"
  [headers.values]
    Cache-Control = "max-age=31536000"
    
[[headers]]
  for = "/*.js"
  [headers.values]
    Cache-Control = "max-age=31536000"
```

## 📱 PWA配置 (可选)

### Service Worker

**sw.js**:
```javascript
const CACHE_NAME = 'weather-app-v1';
const urlsToCache = [
  '/',
  '/style.css',
  '/app.js',
  '/cities.js',
  '/weather-api.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => response || fetch(event.request))
  );
});
```

### Manifest文件

**manifest.json**:
```json
{
  "name": "中国天气查询",
  "short_name": "天气查询",
  "description": "专业的天气预报服务",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#4F96FF",
  "theme_color": "#4F96FF",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

## 🔍 监控和分析

### 性能监控

```javascript
// 添加到app.js
if ('performance' in window) {
  window.addEventListener('load', () => {
    const perfData = performance.getEntriesByType('navigation')[0];
    console.log('页面加载时间:', perfData.loadEventEnd - perfData.fetchStart);
  });
}
```

### 错误监控

```javascript
window.addEventListener('error', (event) => {
  // 发送错误信息到监控服务
  console.error('应用错误:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('未处理的Promise错误:', event.reason);
});
```

## 📋 部署清单

### 上线前检查
- [ ] API密钥配置正确
- [ ] 所有功能测试通过
- [ ] 响应式设计测试
- [ ] 浏览器兼容性测试
- [ ] 性能优化完成
- [ ] HTTPS配置
- [ ] CDN配置
- [ ] 缓存策略设置
- [ ] 错误监控配置
- [ ] 备份策略确定

### 上线后验证
- [ ] 网站正常访问
- [ ] API调用成功
- [ ] 缓存功能正常
- [ ] 搜索功能正常
- [ ] 移动端显示正常
- [ ] 加载速度满意
- [ ] 错误处理正常

## 🆘 故障排除

### 部署失败
1. 检查文件路径是否正确
2. 验证API密钥配置
3. 查看部署日志
4. 检查网络连接

### 性能问题
1. 启用压缩
2. 配置CDN
3. 优化图片资源
4. 减少HTTP请求

### 兼容性问题
1. 添加Polyfill
2. 测试目标浏览器
3. 使用Babel转译
4. 检查CSS兼容性
