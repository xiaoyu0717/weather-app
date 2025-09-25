# 和风天气API配置信息

## 🔑 API凭据信息

- **凭据名称**: aitest  
- **凭据ID**: KFPNWJQJKG
- **API Key**: `b70615025fe4493aab6a837f1c4c86d5`
- **API版本**: v7
- **服务端点**: https://devapi.qweather.com/v7

## 📊 API使用限制

### 免费版限制
- **日调用量**: 1,000次/天
- **QPM(每分钟请求数)**: 无限制  
- **支持数据**: 实况天气、天气预报、空气质量
- **数据更新频率**: 10-20分钟

### 当前配置状态
- ✅ API密钥已配置到项目中
- ✅ 支持实时天气查询
- ✅ 支持7天天气预报  
- ✅ 支持空气质量查询
- ✅ 缓存策略已启用(30分钟)

## 🔧 技术配置

### API端点使用情况

| 功能 | 端点 | 调用频率 |
|------|------|----------|
| 实时天气 | `/weather/now` | 按需调用 |
| 天气预报 | `/weather/7d` | 按需调用 |
| 空气质量 | `/air/now` | 按需调用 |

### 缓存策略
- **缓存时间**: 30分钟
- **缓存类型**: 内存缓存 + LocalStorage
- **缓存覆盖**: 实时天气、预报数据、空气质量
- **自动刷新**: 30分钟间隔

## 📈 监控信息

可以通过以下方式查看API使用情况:

```javascript
// 查看缓存统计
console.log(weatherAPI.getCacheStats());

// 查看API配置
console.log(weatherAPI.qweatherConfig);

// 清除缓存
weatherAPI.clearCache();
```

## ⚠️ 注意事项

1. **API密钥安全**: 当前API密钥已硬编码到项目中，适用于演示。生产环境建议使用环境变量。

2. **调用限制**: 免费版每天1000次调用，注意使用频率。

3. **数据准确性**: 和风天气数据来源于官方气象部门，准确性较高。

4. **网络要求**: API调用需要稳定的网络连接，已配置10秒超时。

## 🔄 更换API密钥

如需更换API密钥：

1. **控制台配置**:
```javascript
weatherAPI.qweatherConfig.key = '新的API密钥';
```

2. **代码修改**:
编辑 `weather-api.js` 文件第7行：
```javascript
key: '你的新API密钥', // 和风天气API密钥
```

3. **验证配置**:
```javascript
// 测试API连接
weatherAPI.getCurrentWeather('101010100').then(console.log);
```

## 📞 技术支持

- 和风天气开发者文档: https://dev.qweather.com/docs/
- API状态页面: https://status.qweather.com/
- 技术支持邮箱: support@qweather.com
