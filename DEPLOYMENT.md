# 🌐 天气应用部署指南

## 🎯 项目特点
- ✅ 纯前端应用，无后端依赖
- ✅ 使用和风天气专用API Host
- ✅ 支持静态文件托管

## 🚀 推荐部署方案

### 1. GitHub Pages (免费 + 稳定)

#### 快速部署步骤：
```bash
# 1. 初始化Git仓库
git init
git add .
git commit -m "天气查询应用初始版本"

# 2. 创建GitHub仓库（在github.com上创建）
# 仓库名建议: weather-app 或 china-weather

# 3. 推送代码
git remote add origin https://github.com/你的用户名/weather-app.git
git branch -M main  
git push -u origin main

# 4. 启用GitHub Pages
# 进入仓库 → Settings → Pages → Source: Deploy from a branch → main branch → Save
```

#### 访问地址：
```
https://你的用户名.github.io/weather-app/
```

### 2. Netlify (功能丰富)

#### 方法A: 拖拽部署
1. 访问 [netlify.com](https://netlify.com)
2. 注册/登录账号
3. 直接拖拽项目文件夹到部署区域
4. 自动生成域名：`https://随机名称.netlify.app`

#### 方法B: Git集成
1. 连接GitHub仓库
2. 自动构建和部署
3. 支持自定义域名

### 3. Vercel (开发者友好)
```bash
# 安装Vercel CLI
npm install -g vercel

# 在项目目录下部署
vercel

# 按提示完成配置
```

### 4. Surge.sh (极简部署)
```bash
# 安装surge
npm install -g surge

# 部署项目
surge

# 选择项目目录，设置域名
```

## 🔧 部署前检查清单

### API配置验证
```javascript
// 确保weather-api.js中的配置正确
const qweatherConfig = {
  baseUrl: 'https://n83yfqyc86.re.qweatherapi.com/v7',  // ✅ 您的专用API Host
  key: 'b70615025fe4493aab6a837f1c4c86d5',              // ✅ 您的API Key
  useProxy: false,                                        // ✅ 使用直连
  useHeaderAuth: true                                     // ✅ 使用X-QW-Api-Key认证
}
```

### 和风天气控制台设置
1. 登录 [和风天气开发者控制台](https://console.qweather.com/)
2. 检查API密钥设置：
   - **Referer限制**: 建议设置为允许您的部署域名
   - **IP白名单**: 建议暂时关闭或添加CDN IP
   - **调用量限制**: 确保额度充足

## 📋 部署配置建议

### GitHub Pages配置
```yaml
# 如果需要自定义域名，创建 CNAME 文件
echo "your-domain.com" > CNAME
git add CNAME
git commit -m "添加自定义域名"
git push
```

### Netlify配置
```toml
# netlify.toml (可选)
[build]
  publish = "."

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
```

## 🌍 域名访问示例

| 平台 | 默认域名格式 | 自定义域名支持 |
|------|-------------|---------------|
| GitHub Pages | `username.github.io/repo-name` | ✅ 支持 |
| Netlify | `app-name.netlify.app` | ✅ 支持 |
| Vercel | `project-name.vercel.app` | ✅ 支持 |
| Surge.sh | `project-name.surge.sh` | ✅ 支持 |

## 🔍 部署后测试

部署完成后，请测试以下功能：
```
1. 城市搜索功能
2. 实时天气显示  
3. 7天天气预报
4. 空气质量数据
5. 缓存机制
```

## ⚠️ 常见问题解决

### CORS问题
如果部署后出现CORS错误：
```javascript
// 临时解决方案：启用代理模式
qweatherConfig.useProxy = true;
```

### API调用失败
1. 检查和风天气控制台的域名白名单
2. 确认API Key未过期
3. 验证调用量限制

### 缓存问题  
```javascript
// 清除浏览器缓存或添加版本号
// 在部署前可以清空localStorage缓存
localStorage.clear();
```

## 🎉 部署完成

部署成功后，您的天气应用将可以通过公网访问，支持：
- 📱 移动端响应式访问
- 🌍 全球CDN加速
- 🔒 HTTPS安全连接
- ⚡ 高性能缓存

## 💡 优化建议

1. **启用GZIP压缩**（大部分平台自动支持）
2. **设置合理的缓存策略**
3. **监控API调用量**
4. **定期检查API Key安全性**

选择GitHub Pages作为首选方案，简单可靠且完全免费！
