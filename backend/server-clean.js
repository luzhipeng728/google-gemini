/**
 * Google OAuth 授权服务 - 无硬编码版本
 * 用户需要提供自己的 OAuth Client 凭据
 */

import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { accountDB } from './database.js';

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// 默认配置（可被环境变量覆盖）
const DEFAULT_REDIRECT_URI = process.env.REDIRECT_URI || 'urn:ietf:wg:oauth:2.0:oob';
const DEFAULT_SCOPES = (process.env.OAUTH_SCOPES ||
  'https://www.googleapis.com/auth/cloud-platform,https://www.googleapis.com/auth/userinfo.email,https://www.googleapis.com/auth/userinfo.profile'
).split(',');

// 初始化数据库
await accountDB.init();

// 内存中存储待授权的会话
const pendingSessions = new Map();

/**
 * 生成授权会话（用户提供 OAuth Client 凭据）
 * POST /api/auth/init
 * Body: {
 *   accountName: string,
 *   clientId: string,
 *   clientSecret: string,
 *   redirectUri?: string,
 *   scopes?: string[]
 * }
 */
app.post('/api/auth/init', async (req, res) => {
  try {
    const {
      accountName,
      clientId,
      clientSecret,
      redirectUri = DEFAULT_REDIRECT_URI,
      scopes = DEFAULT_SCOPES
    } = req.body;

    if (!accountName || !clientId || !clientSecret) {
      return res.status(400).json({
        success: false,
        error: '账号名称、Client ID 和 Client Secret 不能为空'
      });
    }

    // 创建 OAuth2 客户端
    const oauth2Client = new OAuth2Client({
      clientId,
      clientSecret,
    });

    // 生成 state 和 code verifier（用于 PKCE）
    const state = crypto.randomBytes(32).toString('hex');
    const codeVerifier = await oauth2Client.generateCodeVerifierAsync();

    // 生成授权 URL
    const authUrl = oauth2Client.generateAuthUrl({
      redirect_uri: redirectUri,
      access_type: 'offline',
      scope: scopes,
      code_challenge_method: 'S256',
      code_challenge: codeVerifier.codeChallenge,
      state,
    });

    // 保存会话信息
    const sessionId = crypto.randomBytes(16).toString('hex');
    pendingSessions.set(sessionId, {
      accountName,
      clientId,
      clientSecret,
      redirectUri,
      scopes,
      state,
      codeVerifier: codeVerifier.codeVerifier,
      createdAt: Date.now(),
    });

    // 清理超过 10 分钟的过期会话
    setTimeout(() => {
      pendingSessions.delete(sessionId);
    }, 10 * 60 * 1000);

    res.json({
      success: true,
      data: {
        sessionId,
        authUrl,
        message: '请访问 authUrl 完成授权，然后将授权码提交到 /api/auth/complete'
      }
    });
  } catch (error) {
    console.error('初始化授权失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 使用授权码完成授权
 * POST /api/auth/complete
 * Body: { sessionId: string, authCode: string }
 */
app.post('/api/auth/complete', async (req, res) => {
  try {
    const { sessionId, authCode } = req.body;

    if (!sessionId || !authCode) {
      return res.status(400).json({
        success: false,
        error: '会话 ID 和授权码不能为空'
      });
    }

    // 获取会话信息
    const session = pendingSessions.get(sessionId);
    if (!session) {
      return res.status(404).json({
        success: false,
        error: '会话不存在或已过期，请重新生成授权链接'
      });
    }

    // 创建 OAuth2 客户端
    const oauth2Client = new OAuth2Client({
      clientId: session.clientId,
      clientSecret: session.clientSecret,
    });

    // 使用授权码获取 tokens
    const { tokens } = await oauth2Client.getToken({
      code: authCode.trim(),
      codeVerifier: session.codeVerifier,
      redirect_uri: session.redirectUri,
    });

    oauth2Client.setCredentials(tokens);

    // 获取用户信息
    let userInfo = { email: '', name: '', picture: '' };
    try {
      const userInfoResponse = await fetch(
        'https://www.googleapis.com/oauth2/v2/userinfo',
        {
          headers: {
            Authorization: `Bearer ${tokens.access_token}`,
          },
        }
      );

      if (userInfoResponse.ok) {
        userInfo = await userInfoResponse.json();
      }
    } catch (error) {
      console.warn('获取用户信息失败:', error.message);
    }

    // 保存到数据库
    const accountId = accountDB.addAccount({
      name: session.accountName,
      email: userInfo.email || 'unknown',
      tokens: {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expiry_date: tokens.expiry_date,
        token_type: tokens.token_type,
        scope: tokens.scope,
      },
      userInfo: {
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
      }
    });

    // 删除会话
    pendingSessions.delete(sessionId);

    res.json({
      success: true,
      data: {
        id: accountId,
        accountName: session.accountName,
        email: userInfo.email,
        name: userInfo.name,
      }
    });
  } catch (error) {
    console.error('完成授权失败:', error);
    res.status(500).json({
      success: false,
      error: error.message || '授权失败，请检查授权码是否正确'
    });
  }
});

/**
 * 获取所有账号列表
 * GET /api/accounts
 */
app.get('/api/accounts', (req, res) => {
  try {
    const accounts = accountDB.getAllAccounts();
    res.json({
      success: true,
      data: accounts,
      stats: accountDB.getStats()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 根据 ID 获取账号详情
 * GET /api/accounts/id/:id
 */
app.get('/api/accounts/id/:id', (req, res) => {
  try {
    const account = accountDB.getAccountById(parseInt(req.params.id));
    if (!account) {
      return res.status(404).json({
        success: false,
        error: '账号不存在'
      });
    }

    res.json({
      success: true,
      data: {
        id: account.id,
        name: account.name,
        email: account.email,
        user_name: account.user_name,
        user_picture: account.user_picture,
        created_at: account.created_at,
        updated_at: account.updated_at,
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 删除账号
 * DELETE /api/accounts/:id
 */
app.delete('/api/accounts/:id', (req, res) => {
  try {
    const success = accountDB.deleteAccount(parseInt(req.params.id));
    if (!success) {
      return res.status(404).json({
        success: false,
        error: '账号不存在'
      });
    }

    res.json({
      success: true,
      message: '账号已删除'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 获取 oauth_creds.json 格式的凭据
 * GET /api/oauth-creds?id=1 或 ?name=xxx
 */
app.get('/api/oauth-creds', (req, res) => {
  try {
    const { id, name } = req.query;

    const result = accountDB.getOAuthCredsJson(
      id ? parseInt(id) : null,
      name || null
    );

    if (result === null) {
      return res.status(404).json({
        success: false,
        error: '未找到匹配的账号'
      });
    }

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 健康检查
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Google OAuth Service (Clean Version) is running',
    timestamp: Date.now(),
    stats: accountDB.getStats()
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`\n🚀 Google OAuth 授权服务已启动（无硬编码版本）`);
  console.log(`📡 服务地址: http://localhost:${PORT}`);
  console.log(`💾 使用 SQLite 数据库存储`);
  console.log(`📊 当前账号统计:`, accountDB.getStats());
  console.log(`\n⚠️  注意：用户需要在请求中提供自己的 OAuth Client 凭据`);
  console.log();
});

// 优雅关闭
process.on('SIGINT', () => {
  console.log('\n正在关闭服务...');
  accountDB.close();
  process.exit(0);
});
