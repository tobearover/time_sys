# 时间同步 云开发数据库 Schema

## 集合列表

| 集合名 | 用途 | 权限 |
|--------|------|------|
| `users` | 用户信息 | 仅创建者可读写 |
| `groups` | 圈子信息 | 仅创建者可读写（通过云函数操作） |
| `tasks` | 日程任务 | 仅创建者可读写（通过云函数操作） |

---

## users 集合

```
{
  _id: String,           // = openid（微信自动生成）
  nickname: String,      // 昵称，最长20字
  avatar: String,        // 头像URL（预留）
  timezone: String,      // 时区，默认 'Asia/Shanghai'
  created_at: Date,
  updated_at: Date
}
```

**安全规则：**
```json
{
  "read": "doc._id == auth.openid",
  "write": "doc._id == auth.openid"
}
```

---

## groups 集合

```
{
  _id: String,                    // group_{timestamp}_{random6}
  name: String,                   // 圈子名称
  type: String,                   // 'life' | 'study' | 'project' | 'habit'
  members: Array<String>,         // [openid1, openid2] 最多2人
  invite_code: String,           // 6位邀请码（大写字母+数字，去掉易混淆字符）
  invite_expire_at: Date,        // 邀请码过期时间（24小时有效）
  created_at: Date,
  updated_at: Date
}
```

**安全规则：**
```json
{
  "read": "auth.openid in doc.members",
  "write": false
}
```
> 所有写操作通过云函数完成，前端不可直接写入

---

## tasks 集合

```
{
  _id: String,                    // task_{timestamp}_{random6}
  user_id: String,                // 创建者 openid
  group_id: String,               // 所属圈子 _id
  date: String,                   // 'YYYY-MM-DD'
  title: String,                  // 标题，最长30字
  icon: String,                   // emoji 图标
  category: String,               // 'work'|'study'|'life'|'sport'|'meal'|'rest'|'other'
  color: String,                  // 显示颜色 hex
  start_time: String,            // 'HH:MM'
  end_time: String,              // 'HH:MM'
  timezone: String,              // 时区
  note: String,                  // 备注
  subtasks: Array<{              // 子任务
    title: String,
    done: Boolean
  }>,
  is_done: Boolean,              // 是否完成
  is_joint: Boolean,             // 是否联合任务（双方可见可编辑）
  is_visible: Boolean,           // 是否对伙伴可见（true=双方可见，false=仅自己可见）
  source: String,                // 'manual' | 'calendar' | 'template'（预留）
  source_info: Object,            // 来源附加信息（预留）
  created_at: Date,
  updated_at: Date
}
```

**安全规则：**
```json
{
  "read": "auth.openid == doc.user_id || (auth.openid in get('groups.' + doc.group_id).members && doc.is_visible == true)",
  "write": false
}
```
> 所有写操作通过云函数完成

---

## 云函数清单

| 云函数 | 功能 | 对应页面 |
|--------|------|---------|
| `login` | 微信登录，获取/创建用户 | app.js |
| `getTimeline` | 获取某天双人时间轴 | timeline |
| `getDayTasks` | 获取某天所有任务 | tasks / timeline |
| `getMonthTasks` | 获取某月有任务的日期 | calendar |
| `getTask` | 获取单个任务详情 | addTask(编辑) |
| `addTask` | 添加任务 | addTask |
| `updateTask` | 更新/完成/删除任务 | addTask / tasks |
| `getMyGroups` | 获取用户所有圈子 | profile / index |
| `createGroup` | 创建圈子（含邀请码） | profile |
| `joinGroup` | 通过邀请码加入圈子 | profile |
| `joinGroupById` | 通过group_id加入圈子（分享链接） | index |
| `updateProfile` | 更新用户昵称/时区 | profile |

---

## 初始化步骤

1. 在微信开发者工具中打开「云开发控制台」
2. 创建3个集合：`users`、`groups`、`tasks`
3. 为每个集合设置上述安全规则
4. 部署全部云函数（右键每个云函数目录 → 上传并部署）
5. 将 `app.js` 中 `USE_MOCK` 改为 `false`
6. 将 `utils/api.js` 中 `USE_MOCK` 改为 `false`
