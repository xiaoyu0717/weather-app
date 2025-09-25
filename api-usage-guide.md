# 和风天气API使用指南

基于[官方API配置文档](https://dev.qweather.com/docs/configuration/api-config/)的标准使用方法。

## 🎯 关键发现

通过分析和风天气官方文档，我们发现了之前配置的几个关键问题：

### ❌ 之前的问题

1. **缺少标准认证头**: 官方推荐使用 `X-QW-Api-Key` 头部认证
2. **请求格式不完整**: 缺少 `Accept-Encoding: gzip, deflate` 等推荐头部
3. **错误处理不当**: 没有按官方错误码规范处理响应

### ✅ 官方标准格式

根据[官方文档](https://dev.qweather.com/docs/configuration/api-config/)，正确的API调用格式：

```bash
# 官方推荐格式
curl --compressed \
-H "X-QW-Api-Key: b70615025fe4493aab6a837f1c4c86d5" \
'https://devapi.qweather.com/v7/weather/now?location=101010100'
```

## 🛠️ 技术实现方案

### 方案1：标准认证头 + CORS代理 ⭐

**优点**: 完全符合官方标准，支持Gzip压缩
**实现**: 
- 使用 `X-QW-Api-Key` 认证头
- 通过CORS代理转发请求
- 支持官方推荐的所有HTTP头

```javascript
// 配置
this.qweatherConfig = {
  baseUrl: 'https://devapi.qweather.com/v7',
  key: 'b70615025fe4493aab6a837f1c4c86d5',
  useProxy: true,
  useHeaderAuth: true,
  proxyUrl: 'https://api.allorigins.win/get?url='
};

// 请求头
headers = {
  'Accept': 'application/json',
  'Accept-Encoding': 'gzip, deflate',
  'X-QW-Api-Key': this.qweatherConfig.key,
  'User-Agent': 'WeatherApp/1.0'
};
```

### 方案2：URL参数认证 + 直连

**优点**: 简单直接，无需额外配置
**缺点**: 可能受CORS限制，不符合官方推荐

```javascript
// URL格式
const url = `${baseUrl}/weather/now?location=${cityCode}&key=${apiKey}`;
```

### 方案3：JWT认证（高级）

**官方支持**: 是的，但需要额外配置
**适用场景**: 企业级应用

```javascript
// JWT认证头
headers = {
  'Authorization': 'Bearer eyJhbGciOiAiRWREU0EiLCJraWQiOi...'
};
```

## 📊 API响应格式

### 成功响应
```json
{
  "code": "200",
  "updateTime": "2024-09-25T19:00+08:00",
  "fxLink": "http://hfx.link/2ax1",
  "now": {
    "obsTime": "2024-09-25T18:00+08:00",
    "temp": "25",
    "feelsLike": "26",
    "icon": "101",
    "text": "多云",
    "wind360": "90",
    "windDir": "东风",
    "windScale": "2",
    "windSpeed": "8",
    "humidity": "65",
    "precip": "0.0",
    "pressure": "1013",
    "vis": "16",
    "cloud": "40",
    "dew": "18"
  },
  "refer": {
    "sources": ["QWeather", "NMC", "ECMWF"],
    "license": ["commercial license"]
  }
}
```

### 错误响应
```json
{
  "code": "401",
  "error": "invalid key"
}
```

## 🚫 常见错误码

| 错误码 | 含义 | 解决方法 |
|--------|------|----------|
| 200 | 成功 | - |
| 401 | API Key无效 | 检查API Key是否正确 |
| 402 | 超出调用次数或余额不足 | 检查配额和余额 |
| 403 | 请求被禁止 | 检查IP白名单或权限设置 |
| 404 | 查询的城市不存在 | 使用正确的城市代码 |
| 429 | 超过限制QPM | 降低请求频率 |

## 🔧 配置步骤

### 1. 验证API Key有效性
```javascript
// 在控制台执行
console.log('API Key:', weatherAPI.qweatherConfig.key);
weatherAPI.getCurrentWeather('101010100').then(console.log);
```

### 2. 测试不同认证方式
```javascript
// 启用头部认证
weatherAPI.toggleHeaderAuth(true);

// 启用CORS代理
weatherAPI.toggleProxy(true);

// 查看当前配置
console.log(weatherAPI.qweatherConfig);
```

### 3. 调试请求详情
访问测试页面查看详细的请求和响应信息。

## 🧪 测试工具

我们提供了多个测试页面：

1. **[官方标准API测试](official-api-test.html)** - 基于官方文档的标准测试
2. **[修复后的测试](test-fixed.html)** - CORS代理方案测试
3. **[API调试工具](debug-api.html)** - 深度调试工具

## 📈 性能优化建议

### 1. 启用Gzip压缩
```javascript
headers['Accept-Encoding'] = 'gzip, deflate';
```

### 2. 合理使用缓存
- 实时天气: 10-30分钟缓存
- 天气预报: 3-6小时缓存
- 空气质量: 1小时缓存

### 3. 请求优化
- 批量请求多个数据类型
- 使用Promise.allSettled避免单点失败
- 实现智能重试机制

## 🔒 安全考虑

### 1. API Key保护
- 生产环境中将API Key配置在环境变量
- 考虑使用服务器端代理转发请求
- 定期轮换API Key

### 2. 请求频率控制
```javascript
// 实现请求节流
const throttledRequest = throttle(apiCall, 1000); // 1秒间隔
```

### 3. 错误处理
```javascript
try {
  const data = await weatherAPI.getCurrentWeather(cityCode);
  return data;
} catch (error) {
  if (error.code === '401') {
    // API Key问题
  } else if (error.code === '429') {
    // 请求过于频繁
  }
  throw error;
}
```

## 📱 生产部署建议

### 1. 服务器端代理
```javascript
// Express.js 示例
app.get('/api/weather/:location', async (req, res) => {
  const { location } = req.params;
  const response = await fetch(`https://devapi.qweather.com/v7/weather/now?location=${location}`, {
    headers: {
      'X-QW-Api-Key': process.env.QWEATHER_API_KEY
    }
  });
  const data = await response.json();
  res.json(data);
});
```

### 2. 环境变量配置
```bash
# .env 文件
QWEATHER_API_KEY=b70615025fe4493aab6a837f1c4c86d5
QWEATHER_BASE_URL=https://devapi.qweather.com/v7
```

### 3. CDN和缓存
- 使用CDN分发静态资源
- 配置适当的HTTP缓存头
- 实现边缘缓存策略

## 🆘 故障排除

### 问题: CORS错误
**解决**: 启用CORS代理或使用服务器端代理

### 问题: 401认证失败
**解决**: 检查API Key配置和格式

### 问题: 请求超时
**解决**: 调整timeout设置，检查网络连接

### 问题: 数据格式异常
**解决**: 检查Gzip解压和JSON解析

---

## 🔗 参考链接

- [和风天气API配置文档](https://dev.qweather.com/docs/configuration/api-config/)
- [和风天气错误码说明](https://dev.qweather.com/docs/resource/status-code/)
- [和风天气开发者控制台](https://console.qweather.com/)

## 📞 技术支持

如果遇到问题：
1. 查看浏览器控制台错误信息
2. 使用提供的测试工具进行诊断
3. 参考官方文档和错误码说明
4. 检查API Key有效性和调用配额
