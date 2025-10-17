# 🔐 Google OAuth 授权服务

一个完整的 Google OAuth 2.0 授权管理系统，支持多账号管理、Token 自动刷新，数据按用户自定义名称分文件夹存储。

## ✨ 功能特性

- 🚀 **简单易用**：通过 Web 界面轻松管理 Google 账号授权
- 🔒 **安全可靠**：支持 PKCE 安全机制，Token 安全存储
- 📦 **多账号管理**：支持添加多个 Google 账号，按自定义名称存储
- 🔄 **自动刷新**：Token 自动刷新机制
- 📂 **分文件夹存储**：每个账号数据存储在独立的 JSON 文件中
- 🎨 **美观界面**：现代化的 UI 设计，响应式布局

## 📋 系统架构

```
google-oauth-service/
├── backend/              # 后端服务
│   ├── server.js        # Express 服务器
│   ├── package.json     # 后端依赖
│   └── data/            # 数据存储目录（自动创建）
│       └── accounts/    # 账号数据文件夹
│           ├── account1.json
│           ├── account2.json
│           └── ...
├── frontend/            # 前端页面
│   └── index.html      # 单页面应用
└── README.md           # 说明文档
```

## 🔄 授权流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant Frontend as 前端页面
    participant Backend as 后端服务
    participant Google as Google OAuth

    User->>Frontend: 1. 输入账号名称
    Frontend->>Backend: 2. POST /api/auth/init
    Backend->>Google: 3. 生成授权 URL
    Backend-->>Frontend: 4. 返回授权链接和 sessionId
    Frontend-->>User: 5. 显示授权链接
    User->>Google: 6. 访问链接并授权
    Google-->>User: 7. 返回授权码
    User->>Frontend: 8. 输入授权码
    Frontend->>Backend: 9. POST /api/auth/complete
    Backend->>Google: 10. 交换 Token
    Google-->>Backend: 11. 返回 access_token & refresh_token
    Backend->>Backend: 12. 保存到 data/accounts/{账号名}.json
    Backend-->>Frontend: 13. 返回成功
    Frontend-->>User: 14. 显示成功页面
```

## 🚀 快速开始

### 环境要求

- Node.js >= 20.0.0
- npm 或 yarn

### 1. 安装后端依赖

```bash
cd backend
npm install
```

### 2. 启动后端服务

```bash
npm start
```

后端服务将在 `http://localhost:3001` 启动。

### 3. 打开前端页面

直接在浏览器中打开 `frontend/index.html` 文件，或使用任何 HTTP 服务器：

```bash
# 使用 Python 3
cd frontend
python3 -m http.server 8080

# 或使用 Node.js http-server
npx http-server frontend -p 8080
```

然后访问 `http://localhost:8080`

## 📖 API 文档

### 1. 初始化授权

**请求：**
```http
POST /api/auth/init
Content-Type: application/json

{
  "accountName": "my-google-account"
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "sessionId": "abc123...",
    "authUrl": "https://accounts.google.com/o/oauth2/v2/auth?..."
  }
}
```

### 2. 完成授权

**请求：**
```http
POST /api/auth/complete
Content-Type: application/json

{
  "sessionId": "abc123...",
  "authCode": "4/0AY0e-g7..."
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "accountName": "my-google-account",
    "email": "user@gmail.com",
    "name": "User Name"
  }
}
```

### 3. 获取账号列表

**请求：**
```http
GET /api/accounts
```

**响应：**
```json
{
  "success": true,
  "data": [
    {
      "accountName": "my-google-account",
      "email": "user@gmail.com",
      "name": "User Name",
      "picture": "https://...",
      "createdAt": 1234567890000
    }
  ]
}
```

### 4. 获取账号详情

**请求：**
```http
GET /api/accounts/:accountName
```

**响应：**
```json
{
  "success": true,
  "data": {
    "accountName": "my-google-account",
    "email": "user@gmail.com",
    "name": "User Name",
    "picture": "https://...",
    "createdAt": 1234567890000,
    "updatedAt": 1234567890000
  }
}
```

### 5. 刷新 Token

**请求：**
```http
POST /api/accounts/:accountName/refresh
```

**响应：**
```json
{
  "success": true,
  "message": "Token 已刷新"
}
```

### 6. 删除账号

**请求：**
```http
DELETE /api/accounts/:accountName
```

**响应：**
```json
{
  "success": true,
  "message": "账号已删除"
}
```

## 💾 数据存储结构

每个授权账号的数据存储在 `backend/data/accounts/{accountName}.json` 文件中：

```json
{
  "accountName": "my-google-account",
  "email": "user@gmail.com",
  "tokens": {
    "access_token": "ya29.a0...",
    "refresh_token": "1//0g...",
    "expiry_date": 1234567890000,
    "token_type": "Bearer",
    "scope": "https://www.googleapis.com/auth/cloud-platform ..."
  },
  "userInfo": {
    "email": "user@gmail.com",
    "name": "User Name",
    "picture": "https://lh3.googleusercontent.com/..."
  },
  "createdAt": 1234567890000,
  "updatedAt": 1234567890000
}
```

## 🔑 OAuth 配置说明

当前使用的是 Gemini CLI 项目的 OAuth Client ID 和 Secret：

```javascript
```

**授权范围 (Scopes):**
- `https://www.googleapis.com/auth/cloud-platform` - Google Cloud Platform 完整访问
- `https://www.googleapis.com/auth/userinfo.email` - 用户邮箱
- `https://www.googleapis.com/auth/userinfo.profile` - 用户资料

> 💡 **注意：** 如需使用自己的 OAuth Client，请在 [Google Cloud Console](https://console.cloud.google.com/apis/credentials) 创建 OAuth 2.0 客户端，并替换 `server.js` 中的配置。

## 🛡️ 安全说明

1. **Token 存储安全**
   - Token 文件权限设置为 `0o600` (仅所有者可读写)
   - 建议在生产环境使用加密存储或密钥管理服务

2. **PKCE 保护**
   - 使用 PKCE (Proof Key for Code Exchange) 防止授权码拦截攻击
   - Code Challenge 使用 SHA-256 算法

3. **会话管理**
   - 授权会话 10 分钟后自动过期
   - 使用随机 state 参数防止 CSRF 攻击

4. **数据隔离**
   - 每个账号数据独立存储
   - API 不返回敏感的 Token 信息

## 📝 使用示例

### 通过前端页面添加账号

1. 打开前端页面
2. 在"添加新账号"部分输入账号名称，如 `my-work-account`
3. 点击"生成授权链接"
4. 点击显示的授权链接，在浏览器中完成 Google 登录和授权
5. 复制授权页面返回的授权码
6. 将授权码粘贴到输入框，点击"完成授权"
7. 授权成功后，账号将显示在列表中

### 通过 API 添加账号

```javascript
// 1. 初始化授权
const initResponse = await fetch('http://localhost:3001/api/auth/init', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ accountName: 'my-account' })
});
const { data: { sessionId, authUrl } } = await initResponse.json();

// 2. 用户访问 authUrl 并获取授权码
console.log('请访问:', authUrl);
const authCode = prompt('请输入授权码:');

// 3. 完成授权
const completeResponse = await fetch('http://localhost:3001/api/auth/complete', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ sessionId, authCode })
});
const result = await completeResponse.json();
console.log('授权完成:', result.data);
```

### 读取已授权账号的 Token

```javascript
const fs = require('fs');
const path = require('path');

// 读取账号数据
const accountName = 'my-google-account';
const accountPath = path.join(__dirname, 'backend/data/accounts', `${accountName}.json`);
const accountData = JSON.parse(fs.readFileSync(accountPath, 'utf-8'));

// 使用 Token 调用 Google API
const accessToken = accountData.tokens.access_token;
console.log('Access Token:', accessToken);

// 示例：调用 Google Drive API
const driveResponse = await fetch('https://www.googleapis.com/drive/v3/files', {
  headers: {
    Authorization: `Bearer ${accessToken}`
  }
});
const files = await driveResponse.json();
console.log('Drive Files:', files);
```

## 🔧 配置选项

### 后端环境变量

在 `backend` 目录创建 `.env` 文件：

```env
# 服务端口
PORT=3001

# 自定义 OAuth Client（可选）
OAUTH_CLIENT_ID=your-client-id
OAUTH_CLIENT_SECRET=your-client-secret

# 数据存储目录（可选）
DATA_DIR=./data
```

### 前端配置

修改 `frontend/index.html` 中的 `API_BASE` 变量：

```javascript
const API_BASE = 'http://localhost:3001/api';  // 后端 API 地址
```

## 🐛 故障排除

### 问题 1: 授权链接无法访问

**原因：** 后端服务未启动

**解决：**
```bash
cd backend
npm start
```

### 问题 2: 授权码无效

**原因：** 授权码已过期或已使用

**解决：** 重新生成授权链接并获取新的授权码

### 问题 3: Token 刷新失败

**原因：** Refresh Token 已失效

**解决：** 删除账号并重新授权

### 问题 4: 跨域错误

**原因：** 前端和后端在不同域名

**解决：** 后端已配置 CORS，确保 `cors()` 中间件正常工作

## 📚 扩展开发

### 添加新的 OAuth Scope

在 `backend/server.js` 中修改：

```javascript
const OAUTH_SCOPE = [
  'https://www.googleapis.com/auth/cloud-platform',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
  'https://www.googleapis.com/auth/drive',  // 添加 Google Drive 访问
];
```

### 集成到其他应用

```javascript
// 从账号文件读取 Token
const getAccountToken = async (accountName) => {
  const accountPath = path.join(__dirname, 'data/accounts', `${accountName}.json`);
  const accountData = JSON.parse(await fs.readFile(accountPath, 'utf-8'));
  return accountData.tokens.access_token;
};

// 使用 Token 调用 API
const token = await getAccountToken('my-account');
const response = await fetch('https://www.googleapis.com/your-api', {
  headers: { Authorization: `Bearer ${token}` }
});
```

## 📦 部署到生产环境

### 使用 Docker

创建 `Dockerfile`：

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci --production

COPY backend/ ./

EXPOSE 3001

CMD ["node", "server.js"]
```

构建并运行：

```bash
docker build -t google-oauth-service .
docker run -p 3001:3001 -v $(pwd)/data:/app/data google-oauth-service
```

### 使用 PM2

```bash
cd backend
npm install -g pm2
pm2 start server.js --name google-oauth-service
pm2 save
pm2 startup
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

本项目基于原 Gemini CLI 项目的授权流程提取，遵循 Apache 2.0 许可证。

## 🔗 相关链接

- [Google OAuth 2.0 文档](https://developers.google.com/identity/protocols/oauth2)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Gemini CLI 原项目](https://github.com/google-gemini/gemini-cli)

---

**注意：** 本项目仅供学习和开发使用，请遵守 Google 的服务条款和隐私政策。
