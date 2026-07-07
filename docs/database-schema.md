# 时间同步 数据库 Schema 设计

> 数据库类型：微信云开发 · 云数据库（MongoDB 协议）
> 建表方式：微信开发者工具 → 云开发控制台 → 数据库 → 创建集合
> 索引：集合管理页 → 索引管理 → 新建索引

---

## 集合一：users（用户信息）

### 字段定义

| 字段名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `_id` | String | 是 | 自动 | 用户唯一ID，值为微信 openid |
| `nickname` | String | 是 | — | 用户昵称，1~20字符 |
| `avatar` | String | 否 | — | 头像URL |
| `timezone` | String | 是 | `Asia/Shanghai` | 时区，IANA格式 |
| `created_at` | Date | 是 | `Date.now` | 注册时间 |
| `updated_at` | Date | 是 | `Date.now` | 最后更新时间 |

### 索引

| 索引字段 | 排序 | 唯一 | 说明 |
|----------|------|------|------|
| `_id` | — | 是 | 主键，自动存在 |

### 示例数据

```json
{
  "_id": "oU5Fg8zAxxxxxxxxx",
  "nickname": "小明",
  "avatar": "https://thirdwx.qlogo.cn/mmopen/xxx",
  "timezone": "Asia/Shanghai",
  "created_at": "2026-05-08T12:00:00.000Z",
  "updated_at": "2026-05-08T12:00:00.000Z"
}
```

---

## 集合二：groups（圈子）

### 字段定义

| 字段名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `_id` | String | 是 | 自动 | 圈子ID，格式 `group_xxx` |
| `name` | String | 是 | — | 圈子名称 |
| `type` | String | 是 | — | 类型枚举，见下表 |
| `members` | Array&lt;String&gt; | 是 | — | 成员openid数组，固定2个 |
| `invite_code` | String | 是 | — | 6位邀请码（字母数字） |
| `invite_expire_at` | Date | 是 | — | 邀请码过期时间 |
| `created_at` | Date | 是 | `Date.now` | 创建时间 |
| `updated_at` | Date | 是 | `Date.now` | 最后更新时间 |

### `type` 枚举

| 值 | 图标 | 说明 |
|-----|------|------|
| `life` | 💑 | 生活伴侣（情侣/家人） |
| `study` | 📚 | 学习搭档 |
| `project` | 🎯 | 项目协作 |
| `habit` | 🏃 | 习惯打卡 |

### 索引

| 索引字段 | 排序 | 唯一 | 说明 |
|----------|------|------|------|
| `members` | 普通 | 否 | 查询用户所在圈子 |
| `invite_code` | 普通 | 是 | 通过邀请码查找圈子 |
| `type` | 普通 | 否 | 按类型筛选（可选） |

### 示例数据

```json
{
  "_id": "group_001",
  "name": "我和小红",
  "type": "life",
  "members": ["oU5Fg8zAxxx", "oU5Fg8zBxxx"],
  "invite_code": "ABC123",
  "invite_expire_at": "2026-05-09T12:00:00.000Z",
  "created_at": "2026-05-08T12:00:00.000Z",
  "updated_at": "2026-05-08T12:00:00.000Z"
}
```

---

## 集合三：tasks（任务）

### 字段定义

| 字段名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `_id` | String | 是 | 自动 | 任务ID，格式 `task_xxx` |
| `owner_id` | String | 是 | — | 任务创建者openid |
| `group_id` | String | 是 | — | 所属圈子ID |
| `title` | String | 是 | — | 任务标题，1~30字符 |
| `date` | String | 是 | — | 任务日期，格式 `YYYY-MM-DD` |
| `start_hour` | Number | 是 | — | 开始小时，0~23整数 |
| `end_hour` | Number | 是 | — | 结束小时，1~24整数 |
| `task_type` | String | 是 | — | 任务类型，见枚举 |
| `visibility` | String | 是 | `private` | 可见性，见枚举 |
| `status` | String | 是 | `todo` | 状态，`todo`/`done` |
| `color` | String | 否 | — | 显示颜色，十六进制 |
| `icon` | String | 否 | — | 图标emoji |
| `created_at` | Date | 是 | `Date.now` | 创建时间 |
| `updated_at` | Date | 是 | `Date.now` | 最后更新时间 |

### `task_type` 枚举

| 值 | 图标 | 默认颜色 | 说明 |
|-----|------|----------|------|
| `work` | 💼 | `#4A90E2` | 工作 |
| `study` | 📚 | `#7B68EE` | 学习 |
| `life` | 🏠 | `#FF6B6B` | 生活 |
| `sport` | 🏃 | `#51CF66` | 运动 |
| `rest` | 😴 | `#FFD43B` | 休息 |
| `other` | 📌 | `#868E96` | 其他 |

### `visibility` 枚举

| 值 | 图标 | 说明 |
|-----|------|------|
| `private` | 🔒 | 仅自己可见，不进对方时间轴 |
| `shared` | 👁️ | 对方时间轴可见（只读） |
| `joint` | 🤝 | 双方时间轴合并显示，双方可编辑 |

### 索引

| 索引字段 | 排序 | 唯一 | 说明 |
|----------|------|------|------|
| `group_id` + `date` | 普通 | 否 | 按圈子+日期查询时间轴 |
| `owner_id` | 普通 | 否 | 查询某用户所有任务 |
| `group_id` + `date` + `visibility` | 普通 | 否 | 查询圈子某日非私密任务 |

### 示例数据

```json
{
  "_id": "task_001",
  "owner_id": "oU5Fg8zAxxx",
  "group_id": "group_001",
  "title": "复习数学",
  "date": "2026-05-09",
  "start_hour": 9,
  "end_hour": 12,
  "task_type": "study",
  "visibility": "shared",
  "status": "todo",
  "color": "#7B68EE",
  "icon": "📚",
  "created_at": "2026-05-08T12:00:00.000Z",
  "updated_at": "2026-05-08T12:00:00.000Z"
}
```

```json
{
  "_id": "task_002",
  "owner_id": "oU5Fg8zAxxx",
  "group_id": "group_001",
  "title": "一起吃饭",
  "date": "2026-05-09",
  "start_hour": 18,
  "end_hour": 20,
  "task_type": "life",
  "visibility": "joint",
  "status": "todo",
  "color": "#FF6B6B",
  "icon": "🍜",
  "created_at": "2026-05-08T12:00:00.000Z",
  "updated_at": "2026-05-08T12:00:00.000Z"
}
```

---

## 集合四：notifications（通知记录，v1.1）

### 字段定义

| 字段名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| `_id` | String | 是 | 自动 | 通知ID |
| `user_id` | String | 是 | — | 接收通知的用户openid |
| `type` | String | 是 | — | 通知类型，见枚举 |
| `from_user_id` | String | 是 | — | 触发通知的用户openid |
| `group_id` | String | 是 | — | 所属圈子ID |
| `task_id` | String | 否 | — | 关联任务ID |
| `is_read` | Boolean | 是 | `false` | 是否已读 |
| `created_at` | Date | 是 | `Date.now` | 创建时间 |

### `type` 枚举

| 值 | 说明 |
|-----|------|
| `task_added` | 对方添加了分享/共同任务 |
| `task_updated` | 对方修改了共同任务 |
| `task_deleted` | 对方删除了共同任务 |
| `task_completed` | 对方标记共同任务完成 |

### 索引

| 索引字段 | 排序 | 唯一 | 说明 |
|----------|------|------|------|
| `user_id` + `is_read` | 普通 | 否 | 查询用户未读通知 |
| `user_id` + `created_at` | 普通 | 否 | 按时间查询通知列表 |

---

## 建表操作步骤

### Step 1：创建集合

1. 打开「微信开发者工具」
2. 点击左侧「云开发」图标 ☁️
3. 进入「数据库」标签
4. 点击「+ 创建集合」
5. 依次创建4个集合：`users`、`groups`、`tasks`、`notifications`

### Step 2：创建索引

以 `tasks` 集合为例：
1. 点击 `tasks` 集合名
2. 切换到「索引管理」标签
3. 点击「新建索引」
4. 按上方索引表格依次添加（字段名用逗号分隔，如 `group_id,date`）

### Step 3：权限设置（重要）

在云开发控制台 → 每个集合 → 「权限设置」：

| 集合 | 推荐权限 |
|------|----------|
| `users` | 仅创建者可读写 |
| `groups` | 所有用户可读，仅创建者可写 |
| `tasks` | **自定义权限（见下方）** |
| `notifications` | 仅创建者可读写 |

**tasks 集合自定义权限（推荐）**：
```json
{
  "read": "doc._openid == auth.openid || doc.visibility != 'private'",
  "write": "doc._openid == auth.openid"
}
```
> 生产环境建议：所有集合设为「仅管理端可读写」，由云函数统一处理权限校验。

---

## tasks 集合权限配置（详细）

在云开发控制台 → 数据库 → tasks → 权限设置 → 选择「自定义权限」，粘贴：

```json
{
  "read": true,
  "write": "doc.owner_id == auth.openid || doc.visibility == 'joint'"
}
```

说明：
- `read: true`：云函数可以读取所有记录（由云函数做权限过滤）
- `write` 限制：只有创建者或共同任务可以写入
