# 测试文件说明

这个文件夹包含了天气应用开发过程中的各种测试工具。

## 🧪 测试文件分类

### API认证测试
- `auth-test.html` - 多种认证方式测试
- `official-api-test.html` - 官方API标准测试  
- `official-doc-test.html` - 严格按官方文档测试
- `official-standard-test.html` - 官方标准验证

### 连接性测试
- `connectivity-test.html` - 快速连通性检查
- `direct-test.html` - 直接连接测试
- `quick-test-personal-host.html` - 专用Host测试

### 数据格式测试
- `debug-data-test.html` - 数据格式修复验证
- `debug-api.html` - API调用调试工具

### 功能测试
- `final-test.html` - 完整功能测试
- `test-api.html` - API端点测试
- `test-fixed.html` - 修复后验证

### CORS相关
- `cors-proxy.html` - CORS代理说明
- `quick-fix.html` - 一键CORS修复

## 🚀 使用方法

1. **启动HTTP服务器**（在根目录）:
   ```bash
   python -m http.server 8000
   ```

2. **访问测试页面**:
   ```
   http://localhost:8000/tests/[测试文件名]
   ```

## 📝 注意事项

- 所有测试文件都需要在HTTP服务器环境下运行
- 测试前确保API配置正确
- 测试文件中的相对路径已自动修复

## ✅ 推荐测试顺序

1. `connectivity-test.html` - 检查基本连通性
2. `auth-test.html` - 验证认证方式
3. `debug-data-test.html` - 检查数据格式
4. `final-test.html` - 完整功能验证
