/**
 * 数据库管理模块
 * 使用 SQLite 存储账号信息，支持重复名称的账号
 */

import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, 'data', 'accounts.db');

class AccountDatabase {
  constructor() {
    this.db = null;
  }

  /**
   * 初始化数据库
   */
  async init() {
    // 确保数据目录存在
    const dataDir = path.dirname(DB_PATH);
    await fs.mkdir(dataDir, { recursive: true });

    // 创建数据库连接
    this.db = new Database(DB_PATH);

    // 创建表
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        access_token TEXT NOT NULL,
        refresh_token TEXT,
        expiry_date INTEGER,
        token_type TEXT,
        scope TEXT,
        user_name TEXT,
        user_picture TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_name ON accounts(name);
      CREATE INDEX IF NOT EXISTS idx_email ON accounts(email);
    `);

    console.log('✅ 数据库初始化完成');
  }

  /**
   * 添加账号
   */
  addAccount(accountData) {
    const stmt = this.db.prepare(`
      INSERT INTO accounts (
        name, email, access_token, refresh_token, expiry_date,
        token_type, scope, user_name, user_picture, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const now = Date.now();
    const result = stmt.run(
      accountData.name,
      accountData.email,
      accountData.tokens.access_token,
      accountData.tokens.refresh_token || null,
      accountData.tokens.expiry_date || null,
      accountData.tokens.token_type || 'Bearer',
      accountData.tokens.scope || null,
      accountData.userInfo?.name || null,
      accountData.userInfo?.picture || null,
      now,
      now
    );

    return result.lastInsertRowid;
  }

  /**
   * 获取所有账号
   */
  getAllAccounts() {
    const stmt = this.db.prepare(`
      SELECT id, name, email, user_name, user_picture, created_at, updated_at
      FROM accounts
      ORDER BY created_at DESC
    `);

    return stmt.all();
  }

  /**
   * 根据 ID 获取账号
   */
  getAccountById(id) {
    const stmt = this.db.prepare(`
      SELECT * FROM accounts WHERE id = ?
    `);

    return stmt.get(id);
  }

  /**
   * 根据名称获取账号列表（支持重复名称）
   */
  getAccountsByName(name) {
    const stmt = this.db.prepare(`
      SELECT * FROM accounts WHERE name = ? ORDER BY created_at DESC
    `);

    return stmt.all(name);
  }

  /**
   * 根据 Email 获取账号列表
   */
  getAccountsByEmail(email) {
    const stmt = this.db.prepare(`
      SELECT * FROM accounts WHERE email = ? ORDER BY created_at DESC
    `);

    return stmt.all(email);
  }

  /**
   * 更新账号 Token
   */
  updateAccountTokens(id, tokens) {
    const stmt = this.db.prepare(`
      UPDATE accounts
      SET access_token = ?, refresh_token = ?, expiry_date = ?,
          token_type = ?, scope = ?, updated_at = ?
      WHERE id = ?
    `);

    const result = stmt.run(
      tokens.access_token,
      tokens.refresh_token || null,
      tokens.expiry_date || null,
      tokens.token_type || 'Bearer',
      tokens.scope || null,
      Date.now(),
      id
    );

    return result.changes > 0;
  }

  /**
   * 删除账号
   */
  deleteAccount(id) {
    const stmt = this.db.prepare('DELETE FROM accounts WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  /**
   * 生成 oauth_creds.json 格式的数据
   */
  getOAuthCredsJson(id = null, name = null) {
    let accounts;

    if (id) {
      // 根据 ID 获取单个账号
      const account = this.getAccountById(id);
      accounts = account ? [account] : [];
    } else if (name) {
      // 根据名称获取账号列表
      accounts = this.getAccountsByName(name);
    } else {
      // 获取所有账号
      const stmt = this.db.prepare('SELECT * FROM accounts ORDER BY created_at DESC');
      accounts = stmt.all();
    }

    if (accounts.length === 0) {
      return null;
    }

    // 如果只有一个账号，返回单个对象
    if (accounts.length === 1 && (id || (name && accounts.length === 1))) {
      const account = accounts[0];
      return {
        access_token: account.access_token,
        refresh_token: account.refresh_token,
        expiry_date: account.expiry_date,
        token_type: account.token_type || 'Bearer',
        scope: account.scope
      };
    }

    // 多个账号，返回数组
    return accounts.map(account => ({
      id: account.id,
      name: account.name,
      email: account.email,
      credentials: {
        access_token: account.access_token,
        refresh_token: account.refresh_token,
        expiry_date: account.expiry_date,
        token_type: account.token_type || 'Bearer',
        scope: account.scope
      }
    }));
  }

  /**
   * 获取账号统计信息
   */
  getStats() {
    const totalStmt = this.db.prepare('SELECT COUNT(*) as total FROM accounts');
    const uniqueNamesStmt = this.db.prepare('SELECT COUNT(DISTINCT name) as count FROM accounts');
    const uniqueEmailsStmt = this.db.prepare('SELECT COUNT(DISTINCT email) as count FROM accounts');

    return {
      total: totalStmt.get().total,
      uniqueNames: uniqueNamesStmt.get().count,
      uniqueEmails: uniqueEmailsStmt.get().count
    };
  }

  /**
   * 关闭数据库
   */
  close() {
    if (this.db) {
      this.db.close();
    }
  }
}

// 导出单例
export const accountDB = new AccountDatabase();
