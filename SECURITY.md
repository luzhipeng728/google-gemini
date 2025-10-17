# 🔒 安全说明

## OAuth 凭据说明

### 默认凭据来源

本项目中的默认 OAuth Client ID 和 Secret 来自 [Google Gemini CLI](https://github.com/google-gemini/gemini-cli) 开源项目。

根据 Google 的说明，这些是**公开的桌面应用凭据**，可以安全地嵌入在源代码中：

> "The process results in a client ID and, in some cases, a client secret, which you embed in the source code of your application. **(In this context, the client secret is obviously not treated as a secret.)**"
> — [Google OAuth 2.0 文档](https://developers.google.com/identity/protocols/oauth2#installed)

### 为什么可以公开？

1. **桌面应用类型** - 这些凭据专门用于桌面/CLI 应用
2. **重定向 URI 限制** - 只允许特定的回调地址
3. **PKCE 保护** - 使用 Proof Key for Code Exchange 防止授权码拦截
4. **不能直接访问** - 没有授权码，凭据本身无法获取任何数据

### 使用自己的凭据（推荐用于生产）

如果你希望使用自己的 OAuth 凭据：

1. **创建 OAuth 2.0 客户端**
   - 访问 [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   - 创建新的 OAuth 2.0 客户端 ID
   - 应用类型选择"桌面应用"或"Web 应用"
   - 添加重定向 URI: `https://codeassist.google.com/authcode`

2. **配置环境变量**
   ```bash
   # 创建 .env 文件
   cp backend/.env.example backend/.env

   # 编辑 .env 文件
   OAUTH_CLIENT_ID=your-client-id
   OAUTH_CLIENT_SECRET=your-client-secret
   ```

3. **使用环境变量启动**
   ```bash
   cd backend
   export $(cat .env | xargs)
   node server-db.js
   ```

### 安全最佳实践

#### ✅ 推荐做法

- 使用环境变量存储自定义凭据
- 生产环境使用自己的 OAuth Client
- Token 文件权限设置为 600
- 定期刷新 Refresh Token
- 不提交 `.env` 文件到 Git

#### ❌ 不推荐做法

- 将 access_token 硬编码在代码中
- 提交包含真实 Token 的文件
- 在公共场合分享 Refresh Token
- 使用相同凭据在多个环境

### Token 安全

#### Access Token
- 有效期：1小时
- 范围：有限的 API 访问权限
- 风险：低（短期有效）

#### Refresh Token
- 有效期：长期（直到被撤销）
- 范围：可以刷新获取新的 Access Token
- 风险：中等（需妥善保管）
- **重要：** 不要提交到 Git，不要公开分享

### 数据库安全

1. **文件权限**
   ```bash
   chmod 600 backend/data/accounts.db
   chmod 700 backend/data/
   ```

2. **备份加密**
   ```bash
   # 加密备份
   gpg -c backend/data/accounts.db

   # 解密恢复
   gpg backend/data/accounts.db.gpg
   ```

3. **定期清理**
   ```bash
   # 删除过期账号
   # 删除测试账号
   ```

### 网络安全

#### 代理问题
如果使用代理，确保代理服务器可信：
```bash
# 禁用不可信代理
unset http_proxy https_proxy all_proxy
```

#### HTTPS
生产环境建议使用 HTTPS：
```bash
# 使用 nginx 反向代理
# 配置 SSL 证书
```

### 撤销访问

如果 Token 泄露，立即撤销：

1. **撤销单个应用**
   - 访问 [Google 账号安全设置](https://myaccount.google.com/permissions)
   - 找到"Gemini CLI"或你的应用名称
   - 点击"移除访问权限"

2. **撤销所有访问**
   ```bash
   # 删除本地 Token
   rm -rf backend/data/accounts.db

   # 撤销所有授权
   # 访问 Google 账号设置手动撤销
   ```

### 合规性

#### GDPR（欧盟）
- 用户有权删除其数据
- 实现账号删除功能（已提供）
- 数据最小化原则

#### 数据保留
- 仅存储必要的 Token 和用户信息
- 定期清理不使用的账号
- 不记录敏感操作日志

### 报告安全问题

如果发现安全漏洞，请：
1. **不要**公开披露
2. 发送邮件到项目维护者
3. 等待修复后再公开

---

## ⚠️ 免责声明

本项目仅供学习和开发使用。使用者需：

1. 遵守 Google 的服务条款
2. 遵守所在地区的数据保护法规
3. 自行承担使用风险
4. 不用于非法用途

---

**使用本项目即表示你已阅读并同意上述安全说明。**
