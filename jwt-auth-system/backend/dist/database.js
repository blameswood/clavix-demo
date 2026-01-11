// 内存存储
const store = {
    users: new Map(),
    refresh_tokens: new Map(),
    token_blacklist: new Map(),
    password_reset_tokens: new Map(),
};
// 简化的数据库接口
export const db = {
    prepare(sql) {
        return {
            run(...params) {
                // 解析 SQL 语句并执行相应操作
                if (sql.includes('INSERT INTO users')) {
                    const [id, email, password_hash] = params;
                    const now = new Date().toISOString();
                    store.users.set(id, {
                        id,
                        email,
                        password_hash,
                        created_at: now,
                        updated_at: now,
                    });
                }
                else if (sql.includes('INSERT INTO refresh_tokens')) {
                    const [id, user_id, token, expires_at, device_info] = params;
                    store.refresh_tokens.set(id, {
                        id,
                        user_id,
                        token,
                        expires_at,
                        device_info,
                        created_at: new Date().toISOString(),
                    });
                }
                else if (sql.includes('INSERT INTO token_blacklist')) {
                    const [id, token, user_id, expires_at] = params;
                    store.token_blacklist.set(id, {
                        id,
                        token,
                        user_id,
                        expires_at,
                        revoked_at: new Date().toISOString(),
                    });
                }
                else if (sql.includes('INSERT INTO password_reset_tokens')) {
                    const [id, user_id, token, expires_at] = params;
                    store.password_reset_tokens.set(id, {
                        id,
                        user_id,
                        token,
                        expires_at,
                        used: 0,
                        created_at: new Date().toISOString(),
                    });
                }
                else if (sql.includes('DELETE FROM refresh_tokens')) {
                    const [user_id] = params;
                    for (const [key, value] of store.refresh_tokens.entries()) {
                        if (value.user_id === user_id) {
                            store.refresh_tokens.delete(key);
                        }
                    }
                }
                else if (sql.includes('UPDATE password_reset_tokens')) {
                    const [token] = params;
                    for (const [key, value] of store.password_reset_tokens.entries()) {
                        if (value.token === token) {
                            value.used = 1;
                        }
                    }
                }
                return { changes: 1 };
            },
            get(...params) {
                if (sql.includes('FROM users WHERE email')) {
                    const [email] = params;
                    for (const user of store.users.values()) {
                        if (user.email === email)
                            return user;
                    }
                }
                else if (sql.includes('FROM users WHERE id')) {
                    const [id] = params;
                    return store.users.get(id);
                }
                else if (sql.includes('FROM refresh_tokens WHERE token')) {
                    const [token] = params;
                    for (const rt of store.refresh_tokens.values()) {
                        if (rt.token === token)
                            return rt;
                    }
                }
                else if (sql.includes('FROM token_blacklist WHERE token')) {
                    const [token] = params;
                    for (const tb of store.token_blacklist.values()) {
                        if (tb.token === token)
                            return tb;
                    }
                }
                else if (sql.includes('FROM password_reset_tokens WHERE token')) {
                    const [token] = params;
                    for (const prt of store.password_reset_tokens.values()) {
                        if (prt.token === token)
                            return prt;
                    }
                }
                return undefined;
            },
            all(...params) {
                if (sql.includes('FROM refresh_tokens WHERE user_id')) {
                    const [user_id] = params;
                    return Array.from(store.refresh_tokens.values()).filter(rt => rt.user_id === user_id);
                }
                return [];
            },
        };
    },
    exec() {
        // Mock exec for schema creation
    },
};
export function initializeDatabase() {
    console.log('内存数据库初始化成功');
}
//# sourceMappingURL=database.js.map