# 🚀 快速开始指南

## ✅ 服务已成功部署并运行！

### 📊 当前状态

- ✅ 后端服务运行中: `http://localhost:3001`
- ✅ 前端页面已打开: `frontend/index.html`
- ✅ 数据存储目录: `backend/data/accounts/`
- ✅ 所有 API 接口测试通过

---

## 🎯 使用步骤

### 1️⃣ 添加 Google 账号

在前端页面中：

1. **输入账号名称**
   - 在"添加新账号"区域输入自定义名称
   - 例如：`my-work-account`、`personal-account` 等

2. **点击"生成授权链接"**
   - 系统会生成一个 Google OAuth 授权链接
   - 点击链接会自动在新窗口打开

3. **完成 Google 授权**
   - 在打开的页面中选择你的 Google 账号
   - 授权应用访问你的 Google Cloud 资源
   - 授权成功后会显示一个授权码

4. **输入授权码**
   - 复制授权页面显示的授权码
   - 粘贴回前端页面的"授权码"输入框
   - 点击"完成授权"

5. **授权成功**
   - 页面会显示成功提示
   - 账号会出现在"已授权账号列表"中

---

## 📂 授权数据存储

每个授权成功的账号会在以下位置创建一个 JSON 文件：

```
backend/data/accounts/{账号名称}.json
```

**文件内容示例：**
```json
{
  "accountName": "my-google-account",
  "email": "user@gmail.com",
  "tokens": {
    "access_token": "ya29.a0...",
    "refresh_token": "1//0g...",
    "expiry_date": 1234567890000,
    "token_type": "Bearer",
    "scope": "..."
  },
  "userInfo": {
    "email": "user@gmail.com",
    "name": "User Name",
    "picture": "https://..."
  },
  "createdAt": 1234567890000,
  "updatedAt": 1234567890000
}
```

---

## 🔄 使用授权的 Token

### 方法 1: 直接读取 JSON 文件

```javascript
const fs = require('fs');
const path = require('path');

// 读取账号 Token
const accountName = 'my-google-account';
const accountPath = path.join(__dirname, 'backend/data/accounts', `${accountName}.json`);
const accountData = JSON.parse(fs.readFileSync(accountPath, 'utf-8'));

const accessToken = accountData.tokens.access_token;

// 使用 Token 调用 Google API
const response = await fetch('https://www.googleapis.com/your-api', {
  headers: {
    'Authorization': `Bearer ${accessToken}`
  }
});
```

### 方法 2: 通过 API 获取（推荐）

```javascript
// 获取账号列表
const accounts = await fetch('http://localhost:3001/api/accounts')
  .then(res => res.json());

console.log(accounts.data);

// 获取特定账号信息
const account = await fetch('http://localhost:3001/api/accounts/my-google-account')
  .then(res => res.json());

console.log(account.data);
```

---

## 🛠️ 管理功能

### 刷新 Token

在前端页面账号列表中点击"🔄 刷新"按钮，或通过 API：

```bash
curl -X POST http://localhost:3001/api/accounts/my-google-account/refresh
```

### 删除账号

在前端页面账号列表中点击"🗑️ 删除"按钮，或通过 API：

```bash
curl -X DELETE http://localhost:3001/api/accounts/my-google-account
```

---

## 🎨 前端页面功能

### 主要功能：

1. **账号管理**
   - 添加新账号
   - 查看账号列表
   - 删除账号
   - 刷新 Token

2. **界面特性**
   - 现代化设计
   - 响应式布局
   - 实时状态提示
   - 步骤引导

3. **用户体验**
   - 自动复制授权链接
   - 表单验证
   - 错误提示
   - 成功动画

---

## 🔧 服务管理

### 启动服务

**方式 1: 使用启动脚本**
```bash
cd google-oauth-service
./start.sh
```

**方式 2: 手动启动**
```bash
cd backend
npm start
```

### 停止服务

```bash
# 查找进程
ps aux | grep "node server.js"

# 停止进程
kill <进程ID>

# 或使用
pkill -f "node server.js"
```

### 查看日志

服务日志会直接输出到控制台。

---

## 🧪 测试 API

### 健康检查
```bash
curl http://localhost:3001/api/health
```

### 获取账号列表
```bash
curl http://localhost:3001/api/accounts
```

### 生成授权链接
```bash
curl -X POST http://localhost:3001/api/auth/init \
  -H "Content-Type: application/json" \
  -d '{"accountName":"test-account"}'
```

### 完成授权
```bash
curl -X POST http://localhost:3001/api/auth/complete \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId":"<会话ID>",
    "authCode":"<授权码>"
  }'
```

---

## 💡 使用技巧

### 1. 多账号管理

为不同的项目或环境创建不同的账号：

```
personal-gmail       - 个人 Gmail 账号
work-company         - 公司工作账号
project-a-dev        - 项目 A 开发环境
project-a-prod       - 项目 A 生产环境
```

### 2. Token 自动刷新

虽然后端提供了刷新 Token 的 API，但建议在使用 Token 时检查过期时间：

```javascript
const accountData = JSON.parse(fs.readFileSync(accountPath, 'utf-8'));
const now = Date.now();

if (accountData.tokens.expiry_date < now) {
  // Token 已过期，调用刷新 API
  await fetch(`http://localhost:3001/api/accounts/${accountName}/refresh`, {
    method: 'POST'
  });

  // 重新读取更新后的 Token
  accountData = JSON.parse(fs.readFileSync(accountPath, 'utf-8'));
}

const accessToken = accountData.tokens.access_token;
```

### 3. 安全建议

- 不要将 `backend/data/` 目录提交到 Git（已在 .gitignore 中）
- 生产环境建议使用环境变量或密钥管理服务
- 定期刷新 Token 以保持有效性
- 不使用的账号及时删除

### 4. 集成到应用

```javascript
// 创建一个 Token 管理模块
class GoogleTokenManager {
  constructor(accountName) {
    this.accountName = accountName;
    this.accountPath = path.join(__dirname, 'data/accounts', `${accountName}.json`);
  }

  getToken() {
    const accountData = JSON.parse(fs.readFileSync(this.accountPath, 'utf-8'));
    return accountData.tokens.access_token;
  }

  async refreshToken() {
    await fetch(`http://localhost:3001/api/accounts/${this.accountName}/refresh`, {
      method: 'POST'
    });
  }

  async getValidToken() {
    const accountData = JSON.parse(fs.readFileSync(this.accountPath, 'utf-8'));

    if (accountData.tokens.expiry_date < Date.now()) {
      await this.refreshToken();
      return this.getToken();
    }

    return accountData.tokens.access_token;
  }
}

// 使用示例
const tokenManager = new GoogleTokenManager('my-google-account');
const token = await tokenManager.getValidToken();

// 调用 Google API
const response = await fetch('https://www.googleapis.com/drive/v3/files', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

---

## ❓ 常见问题

### Q: 授权链接打不开？
A: 确保后端服务正在运行，检查 `http://localhost:3001/api/health`

### Q: 授权码输入后提示错误？
A: 授权码只能使用一次，请重新生成授权链接获取新的授权码

### Q: Token 过期了怎么办？
A: 点击账号列表中的"刷新"按钮，或调用刷新 API

### Q: 如何在其他应用中使用？
A: 直接读取 `backend/data/accounts/` 目录下的 JSON 文件即可

### Q: 可以在服务器上部署吗？
A: 可以，详见 README.md 中的"部署到生产环境"章节

---

## 📞 需要帮助？

如果遇到问题：

1. 查看 README.md 中的详细文档
2. 检查浏览器控制台的错误信息
3. 查看后端服务的日志输出
4. 确认网络连接正常

---

**祝你使用愉快！🎉**
