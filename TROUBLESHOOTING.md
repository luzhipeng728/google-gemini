# 🔧 故障排查指南

## ❌ 错误：invalid_grant

### 问题描述
在输入授权码后，后端返回：
```json
{"success":false,"error":"invalid_grant"}
```

### 常见原因

#### 1. 授权码已被使用 ⭐️ 最常见
**原因：** 每个授权码只能使用一次。如果你已经尝试过一次（即使失败），该授权码就无效了。

**解决方案：**
1. 在前端页面点击"取消"按钮
2. 重新输入账号名称
3. 点击"生成授权链接"获取新的授权链接
4. 重新访问授权链接，获取新的授权码
5. 输入新的授权码完成授权

#### 2. 授权码过期
**原因：** 授权码通常在生成后 5-10 分钟内有效。

**解决方案：**
- 加快操作速度，在获取授权码后立即输入
- 如果过期，重新生成授权链接

#### 3. 网络代理问题
**原因：** 系统可能使用了代理，导致与 Google OAuth 服务器通信失败。

**解决方案：**
```bash
# 临时禁用代理
unset HTTP_PROXY
unset HTTPS_PROXY
unset http_proxy
unset https_proxy

# 重启后端服务
cd backend
npm start
```

#### 4. 系统时间不同步
**原因：** OAuth 验证依赖系统时间，如果时间不准确会导致失败。

**解决方案：**
```bash
# macOS - 检查时间
date

# 如果时间不对，去系统偏好设置 > 日期与时间 > 自动设置日期与时间
```

#### 5. PKCE 验证失败
**原因：** code_challenge 和 code_verifier 不匹配。

**解决方案：**
- 确保完整复制授权码，不要有多余的空格或换行
- 不要修改或编辑授权码

---

## 📝 正确的操作流程

### ✅ 推荐步骤

1. **清空缓存，从头开始**
   ```bash
   # 如果有旧的会话或失败记录，重启后端
   pkill -f "node server.js"
   cd backend
   npm start
   ```

2. **在前端生成授权链接**
   - 输入账号名称（例如：`test-account-1`）
   - 点击"生成授权链接"

3. **立即访问授权链接**
   - 点击显示的链接
   - 选择 Google 账号
   - 同意授权

4. **复制授权码**
   - Google 会跳转到一个页面显示授权码
   - **完整复制授权码**（不要有空格或换行）

5. **立即输入授权码**
   - 在 5 分钟内粘贴到前端页面
   - 点击"完成授权"

6. **如果失败**
   - **不要重试使用相同的授权码**
   - 点击"取消"按钮
   - 从步骤 2 重新开始

---

## 🐛 其他常见问题

### 问题 1: 跨域错误 (CORS)

**错误信息：**
```
Access to fetch at 'http://localhost:3001/api/...' from origin 'null' has been blocked by CORS policy
```

**解决方案：**
后端已配置 CORS，但如果仍然遇到问题：

1. 使用 HTTP 服务器访问前端（而不是直接打开 HTML 文件）：
```bash
cd frontend
python3 -m http.server 8080
# 然后访问 http://localhost:8080
```

2. 或者修改浏览器启动参数（仅用于开发）：
```bash
# Chrome
open -na "Google Chrome" --args --disable-web-security --user-data-dir=/tmp/chrome-dev
```

### 问题 2: 后端服务无响应

**检查服务状态：**
```bash
# 测试健康检查
curl http://localhost:3001/api/health

# 如果无响应，检查进程
ps aux | grep "node server.js"

# 查看端口占用
lsof -i :3001
```

**解决方案：**
```bash
# 停止现有进程
pkill -f "node server.js"

# 重启服务
cd backend
npm start
```

### 问题 3: 数据文件损坏

**错误信息：**
```
SyntaxError: Unexpected token in JSON
```

**解决方案：**
```bash
# 删除损坏的账号文件
rm backend/data/accounts/损坏的账号名.json

# 或清空所有数据重新开始
rm -rf backend/data/accounts/*
```

### 问题 4: 授权链接显示 400 错误

**原因：** OAuth Client ID 或 Secret 配置错误。

**解决方案：**
检查 `backend/server.js` 中的配置：
```javascript
```

如果使用自定义的 OAuth Client，确保：
- Redirect URI 包含 `https://codeassist.google.com/authcode`
- 应用类型为 "桌面应用" 或支持 "Out-of-band" 模式

### 问题 5: Token 无法刷新

**错误信息：**
```json
{"success":false,"error":"invalid_grant"}
```

**原因：** Refresh Token 已失效或被撤销。

**解决方案：**
- 删除该账号
- 重新进行授权流程

---

## 🔍 调试技巧

### 1. 查看详细日志

修改 `backend/server.js`，添加更详细的日志：

```javascript
// 在 auth/complete 接口中添加
console.log('Session:', session);
console.log('Auth Code:', authCode);
console.log('Code Verifier:', session.codeVerifier);
```

### 2. 使用 Postman 测试 API

1. **生成授权链接**
```
POST http://localhost:3001/api/auth/init
Content-Type: application/json

{
  "accountName": "test-account"
}
```

2. **复制返回的 authUrl 在浏览器中访问**

3. **完成授权**
```
POST http://localhost:3001/api/auth/complete
Content-Type: application/json

{
  "sessionId": "从第1步返回的sessionId",
  "authCode": "从Google获取的授权码"
}
```

### 3. 检查授权码格式

正确的授权码格式：
```
4/0AVGzR1DXNh8HAt4F4fkI-2QgvEGOjfjIbfRzif0MDKDLPfMfEAqj_VkiVRN5nJxBRsnkuA
```

特征：
- 以 `4/0` 或 `4/1` 开头
- 包含字母、数字、下划线、连字符
- 长度通常在 60-80 个字符

### 4. 网络抓包

使用 Charles 或 Wireshark 查看与 Google OAuth 服务器的通信：

关注这些请求：
- `https://accounts.google.com/o/oauth2/v2/auth` - 授权请求
- `https://oauth2.googleapis.com/token` - Token 交换请求

---

## 💡 最佳实践

### 1. 快速完成授权流程
- 准备好 Google 账号
- 一次性完成所有步骤
- 不要在中间暂停太久

### 2. 使用测试账号
- 先用测试账号验证流程
- 确认无误后再添加正式账号

### 3. 保持网络稳定
- 确保网络连接正常
- 避免使用不稳定的 VPN
- 关闭不必要的代理

### 4. 定期清理
```bash
# 清理旧的会话数据
# 会话会在 10 分钟后自动过期，但重启服务会清空所有会话

# 清理测试账号
rm backend/data/accounts/test-*.json
```

---

## 📞 仍然无法解决？

### 检查清单

- [ ] 后端服务正在运行
- [ ] 网络连接正常
- [ ] 系统时间准确
- [ ] 授权码是新生成的
- [ ] 授权码完整且无多余字符
- [ ] 在 5 分钟内完成操作
- [ ] 没有使用代理或 VPN
- [ ] 浏览器控制台没有 CORS 错误

### 完全重置

如果所有方法都不行，尝试完全重置：

```bash
# 1. 停止所有相关进程
pkill -f "node server.js"

# 2. 删除所有数据
rm -rf backend/data/accounts/*
rm -rf backend/node_modules
rm backend/package-lock.json

# 3. 重新安装依赖
cd backend
npm install

# 4. 重启服务
npm start

# 5. 在新的浏览器隐身窗口中打开前端
# 避免使用缓存
```

### 环境信息收集

如果需要报告问题，请提供：

```bash
# Node.js 版本
node -v

# npm 版本
npm -v

# 操作系统
uname -a

# 网络配置
echo $HTTP_PROXY
echo $HTTPS_PROXY

# 后端日志（最后 50 行）
# 从终端复制

# 浏览器控制台错误
# 截图或复制
```

---

## ✅ 成功标志

授权成功后，你会看到：

1. **前端页面：**
   - ✅ 图标和成功消息
   - 账号出现在列表中
   - 显示邮箱和头像

2. **后端日志：**
   - 没有错误信息
   - 可能显示创建文件的日志

3. **文件系统：**
   ```bash
   ls -la backend/data/accounts/
   # 应该看到新创建的 JSON 文件
   ```

4. **API 测试：**
   ```bash
   curl http://localhost:3001/api/accounts
   # 返回的列表中包含新账号
   ```

---

**祝你授权顺利！如果还有问题，欢迎查看 README.md 或 QUICKSTART.md**
