# 📚 数据库版本 API 文档

## 🎯 新功能特性

### ✨ 主要改进

1. **支持重复账号名称** - 多个账号可以使用相同的名称
2. **唯一 ID 标识** - 每个账号有唯一的自增 ID
3. **SQLite 数据库存储** - 使用 better-sqlite3，高性能本地数据库
4. **oauth_creds.json 格式导出** - 灵活的凭据获取方式

---

## 🚀 快速开始

### 启动数据库版本服务

```bash
cd backend
node server-db.js
```

或使用无代理启动脚本：
```bash
cd backend
unset http_proxy https_proxy all_proxy
node server-db.js
```

---

## 📡 API 接口

### 1. 健康检查
```http
GET /api/health
```

**响应示例：**
```json
{
  "success": true,
  "message": "Google OAuth Service (Database Version) is running",
  "timestamp": 1760674805037,
  "stats": {
    "total": 5,           // 总账号数
    "uniqueNames": 3,     // 唯一名称数
    "uniqueEmails": 4     // 唯一邮箱数
  }
}
```

---

### 2. 初始化授权（支持重复名称）
```http
POST /api/auth/init
Content-Type: application/json

{
  "accountName": "my-account"  // 可以重复
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "sessionId": "abc123...",
    "authUrl": "https://accounts.google.com/..."
  }
}
```

---

### 3. 完成授权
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
    "id": 1,                    // ⭐ 新增：账号唯一 ID
    "accountName": "my-account",
    "email": "user@gmail.com",
    "name": "User Name"
  }
}
```

---

### 4. 获取所有账号列表
```http
GET /api/accounts
```

**响应：**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,                    // ⭐ 唯一 ID
      "name": "my-account",
      "email": "user1@gmail.com",
      "user_name": "User One",
      "user_picture": "https://...",
      "created_at": 1234567890000,
      "updated_at": 1234567890000
    },
    {
      "id": 2,                    // ⭐ 另一个账号，名称可以相同
      "name": "my-account",       // 名称相同但 ID 不同
      "email": "user2@gmail.com",
      "user_name": "User Two",
      "user_picture": "https://...",
      "created_at": 1234567890001,
      "updated_at": 1234567890001
    }
  ],
  "stats": {
    "total": 2,
    "uniqueNames": 1,     // 只有1个唯一名称
    "uniqueEmails": 2     // 有2个唯一邮箱
  }
}
```

---

### 5. 根据 ID 获取账号详情
```http
GET /api/accounts/id/:id
```

**示例：**
```bash
curl http://localhost:3001/api/accounts/id/1
```

**响应：**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "my-account",
    "email": "user@gmail.com",
    "user_name": "User Name",
    "user_picture": "https://...",
    "created_at": 1234567890000,
    "updated_at": 1234567890000
  }
}
```

---

### 6. 根据名称获取账号列表
```http
GET /api/accounts/name/:name
```

**示例：**
```bash
curl http://localhost:3001/api/accounts/name/my-account
```

**响应（返回所有同名账号）：**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "my-account",
      "email": "user1@gmail.com",
      ...
    },
    {
      "id": 2,
      "name": "my-account",
      "email": "user2@gmail.com",
      ...
    }
  ]
}
```

---

### 7. 删除账号（通过 ID）
```http
DELETE /api/accounts/:id
```

**示例：**
```bash
curl -X DELETE http://localhost:3001/api/accounts/1
```

**响应：**
```json
{
  "success": true,
  "message": "账号已删除"
}
```

---

### 8. 刷新 Token（通过 ID）
```http
POST /api/accounts/:id/refresh
```

**示例：**
```bash
curl -X POST http://localhost:3001/api/accounts/1/refresh
```

**响应：**
```json
{
  "success": true,
  "message": "Token 已刷新"
}
```

---

### 9. 获取 oauth_creds.json 格式凭据 ⭐ 核心功能
```http
GET /api/oauth-creds?[id=1|name=my-account]
```

#### 9.1 获取所有账号的凭据（不传参数）
```bash
curl http://localhost:3001/api/oauth-creds
```

**响应（数组格式）：**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "my-account",
      "email": "user1@gmail.com",
      "credentials": {
        "access_token": "ya29.a0...",
        "refresh_token": "1//0g...",
        "expiry_date": 1234567890000,
        "token_type": "Bearer",
        "scope": "https://www.googleapis.com/auth/cloud-platform ..."
      }
    },
    {
      "id": 2,
      "name": "work-account",
      "email": "user2@gmail.com",
      "credentials": {
        "access_token": "ya29.a0...",
        "refresh_token": "1//0g...",
        "expiry_date": 1234567890000,
        "token_type": "Bearer",
        "scope": "https://www.googleapis.com/auth/cloud-platform ..."
      }
    }
  ]
}
```

#### 9.2 根据 ID 获取单个账号凭据
```bash
curl http://localhost:3001/api/oauth-creds?id=1
```

**响应（对象格式，标准 oauth_creds.json）：**
```json
{
  "success": true,
  "data": {
    "access_token": "ya29.a0...",
    "refresh_token": "1//0g...",
    "expiry_date": 1234567890000,
    "token_type": "Bearer",
    "scope": "https://www.googleapis.com/auth/cloud-platform ..."
  }
}
```

#### 9.3 根据名称获取所有同名账号凭据
```bash
curl http://localhost:3001/api/oauth-creds?name=my-account
```

**响应（如果有多个同名账号，返回数组）：**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "my-account",
      "email": "user1@gmail.com",
      "credentials": {
        "access_token": "ya29.a0...",
        "refresh_token": "1//0g...",
        "expiry_date": 1234567890000,
        "token_type": "Bearer",
        "scope": "https://www.googleapis.com/auth/cloud-platform ..."
      }
    },
    {
      "id": 2,
      "name": "my-account",
      "email": "user2@gmail.com",
      "credentials": {
        "access_token": "ya29.b0...",
        "refresh_token": "1//0h...",
        "expiry_date": 1234567890001,
        "token_type": "Bearer",
        "scope": "https://www.googleapis.com/auth/cloud-platform ..."
      }
    }
  ]
}
```

**响应（如果只有一个同名账号，返回对象）：**
```json
{
  "success": true,
  "data": {
    "access_token": "ya29.a0...",
    "refresh_token": "1//0g...",
    "expiry_date": 1234567890000,
    "token_type": "Bearer",
    "scope": "https://www.googleapis.com/auth/cloud-platform ..."
  }
}
```

---

### 10. 获取统计信息
```http
GET /api/stats
```

**响应：**
```json
{
  "success": true,
  "data": {
    "total": 5,
    "uniqueNames": 3,
    "uniqueEmails": 4
  }
}
```

---

## 💡 使用示例

### 示例 1: 添加多个同名账号

```bash
# 1. 添加第一个 "gmail" 账号
curl -X POST http://localhost:3001/api/auth/init \
  -H "Content-Type: application/json" \
  -d '{"accountName":"gmail"}'
# 获取 sessionId 和 authUrl，完成授权

# 2. 添加第二个 "gmail" 账号（允许重复）
curl -X POST http://localhost:3001/api/auth/init \
  -H "Content-Type: application/json" \
  -d '{"accountName":"gmail"}'
# 获取新的 sessionId 和 authUrl，完成授权

# 3. 查看所有 gmail 账号
curl http://localhost:3001/api/accounts/name/gmail
```

### 示例 2: 获取特定账号的 oauth_creds.json

```bash
# 获取 ID 为 1 的账号凭据
curl http://localhost:3001/api/oauth-creds?id=1

# 保存为文件
curl http://localhost:3001/api/oauth-creds?id=1 \
  | jq '.data' > oauth_creds.json
```

### 示例 3: 在代码中使用

```javascript
// 获取所有账号凭据
const response = await fetch('http://localhost:3001/api/oauth-creds');
const { data } = await response.json();

// 遍历所有账号
data.forEach(account => {
  console.log(`ID: ${account.id}, Name: ${account.name}`);
  console.log(`Access Token: ${account.credentials.access_token}`);
});

// 获取特定 ID 的凭据
const response2 = await fetch('http://localhost:3001/api/oauth-creds?id=1');
const { data: creds } = await response2.json();

// 直接使用（标准 oauth_creds.json 格式）
const accessToken = creds.access_token;
const refreshToken = creds.refresh_token;
```

### 示例 4: 刷新 Token

```javascript
// 检查 Token 是否过期
const response = await fetch('http://localhost:3001/api/oauth-creds?id=1');
const { data: creds } = await response.json();

if (creds.expiry_date < Date.now()) {
  // Token 已过期，刷新
  await fetch('http://localhost:3001/api/accounts/1/refresh', {
    method: 'POST'
  });

  // 重新获取凭据
  const newResponse = await fetch('http://localhost:3001/api/oauth-creds?id=1');
  const { data: newCreds } = await newResponse.json();
  console.log('新 Token:', newCreds.access_token);
}
```

---

## 🗄️ 数据库结构

### accounts 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER PRIMARY KEY | 自增 ID |
| name | TEXT | 账号名称（可重复） |
| email | TEXT | Google 邮箱 |
| access_token | TEXT | 访问令牌 |
| refresh_token | TEXT | 刷新令牌 |
| expiry_date | INTEGER | 过期时间戳 |
| token_type | TEXT | 令牌类型（Bearer） |
| scope | TEXT | 授权范围 |
| user_name | TEXT | 用户名 |
| user_picture | TEXT | 头像 URL |
| created_at | INTEGER | 创建时间戳 |
| updated_at | INTEGER | 更新时间戳 |

### 索引
- `idx_name` - name 字段索引
- `idx_email` - email 字段索引

---

## 🔄 与旧版本的区别

| 特性 | 旧版本（文件） | 新版本（数据库） |
|------|--------------|----------------|
| 账号名称 | 不能重复 | ✅ 可以重复 |
| 账号标识 | 使用名称 | ✅ 使用唯一 ID |
| 存储方式 | JSON 文件 | SQLite 数据库 |
| 查询性能 | 较慢 | ✅ 更快（索引） |
| 并发安全 | 一般 | ✅ 更好 |
| oauth_creds.json | ❌ 不支持 | ✅ 完整支持 |

---

## 📝 最佳实践

### 1. 账号命名策略

推荐按用途命名，允许重复：
```
gmail       - 个人 Gmail (ID: 1)
gmail       - 工作 Gmail (ID: 2)
project-dev - 项目开发环境 (ID: 3)
project-prod - 项目生产环境 (ID: 4)
```

### 2. 使用 ID 而非名称

```javascript
// ✅ 推荐：使用 ID
const account = await fetch('http://localhost:3001/api/oauth-creds?id=1');

// ❌ 不推荐：使用名称（可能返回多个）
const accounts = await fetch('http://localhost:3001/api/oauth-creds?name=gmail');
```

### 3. Token 自动刷新

```javascript
async function getValidToken(accountId) {
  const response = await fetch(`http://localhost:3001/api/oauth-creds?id=${accountId}`);
  const { data: creds } = await response.json();

  // 提前 5 分钟刷新
  if (creds.expiry_date < Date.now() + 5 * 60 * 1000) {
    await fetch(`http://localhost:3001/api/accounts/${accountId}/refresh`, {
      method: 'POST'
    });

    const newResponse = await fetch(`http://localhost:3001/api/oauth-creds?id=${accountId}`);
    return (await newResponse.json()).data.access_token;
  }

  return creds.access_token;
}
```

### 4. 批量导出凭据

```bash
# 导出所有账号凭据到文件
curl http://localhost:3001/api/oauth-creds | jq '.data' > all_accounts.json

# 导出特定账号
curl "http://localhost:3001/api/oauth-creds?id=1" | jq '.data' > account_1.json
```

---

## 🔧 故障排查

### 问题 1: 数据库文件在哪？

**位置：** `backend/data/accounts.db`

```bash
# 查看数据库文件
ls -lh backend/data/accounts.db

# 使用 SQLite 查看内容
sqlite3 backend/data/accounts.db "SELECT id, name, email FROM accounts;"
```

### 问题 2: 如何备份数据？

```bash
# 备份数据库
cp backend/data/accounts.db backend/data/accounts.db.backup

# 或导出为 JSON
curl http://localhost:3001/api/oauth-creds > backup.json
```

### 问题 3: 如何迁移旧数据？

旧版本使用文件存储，新版本使用数据库。可以编写迁移脚本：

```javascript
// migrate.js
import { accountDB } from './backend/database.js';
import fs from 'fs/promises';
import path from 'path';

await accountDB.init();

const accountsDir = './backend/data/accounts';
const files = await fs.readdir(accountsDir);

for (const file of files) {
  if (file.endsWith('.json') && file !== 'accounts.db') {
    const data = JSON.parse(await fs.readFile(path.join(accountsDir, file), 'utf-8'));
    accountDB.addAccount({
      name: data.accountName,
      email: data.email,
      tokens: data.tokens,
      userInfo: data.userInfo
    });
    console.log(`已迁移: ${data.accountName}`);
  }
}

console.log('迁移完成！');
```

---

## 🚀 下一步

1. **前端集成** - 更新前端页面支持新的 ID 系统
2. **Token 自动刷新** - 实现后台定时刷新
3. **账号分组** - 添加分组管理功能
4. **导入导出** - 支持批量导入导出

---

**数据库版本已完成！现在你可以添加重复名称的账号，并通过 ID 或名称灵活获取 oauth_creds.json 格式的凭据。** 🎉
