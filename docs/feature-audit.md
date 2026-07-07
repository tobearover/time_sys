# 时间同步 小程序 — 功能落实审查（真机调试前）

> 审查日期：2026-05-17 | USE_MOCK = false（云开发模式）

---

## 一、index 页（邀请着陆）

| 功能 | 状态 | 说明 |
|------|------|------|
| 无参数时跳转 timeline | ✅ | 正常 |
| 解析 groupId 参数查圈子 | ✅ | 正常 |
| 已登录+已在圈子 → 提示跳转 | ✅ | 正常 |
| 已登录+未在圈子 → 弹窗确认加入 | ✅ | 正常 |
| 未登录 → 暂存 pendingInvite → 跳转 profile | ✅ | 正常 |
| 确认加入圈子 | ✅ | 调用 joinMockGroup（云模式下走 joinGroupById） |
| 复制邀请链接可打开小程序 | 🔶 | 链接 `https://timesync.app/invite?...` 是伪造URL，复制到微信无法直接打开；只有 `onShareAppMessage` 小程序卡片能真正跳转 |
| onShareAppMessage | ❌ | index 页未定义，无法从此页直接分享 |

## 二、timeline 页（时间轴）

| 功能 | 状态 | 说明 |
|------|------|------|
| 24h 时间轴渲染 | ✅ | 正常 |
| 周视图日期选择 | ✅ | week-strip 组件 |
| 我/双方视图切换 | ✅ | viewMode 切换 |
| 任务卡片定位渲染 | ✅ | calcPosition |
| NOW 指示线 | ✅ | 30s 刷新 |
| 自动滚到首个事件 | ✅ | scrollToFirstEvent |
| FAB 添加日程 | ✅ | 正常 |
| 点击任务跳转编辑 | ✅ | 正常 |
| 时区显示 | 🔶 | 只展示文字，无实际时区转换逻辑 |
| 同频时段高亮 | ❌ | 云函数已返回 is_sync/syncHourCount，前端完全未使用 |
| 时间轴上直接勾选完成 | ❌ | 只能跳转编辑页 |

## 三、addTask 页（添加/编辑日程）

| 功能 | 状态 | 说明 |
|------|------|------|
| 新增日程 | ✅ | 完整 |
| 编辑日程 | ✅ | 完整 |
| 删除日程 | ✅ | 二次确认 |
| 分类选择 | ✅ | 横向滚动标签 |
| 子任务增删勾选 | ✅ | 最多10个 |
| 时间选择 | ✅ | picker |
| 对方可见开关 | ✅ | is_visible |
| 保存为模板 | ✅ | saveAsTemplate 开关 |
| 使用模板 | ✅ | ActionSheet 选择填充 |
| 日期选择 | 🔶 | startDate/endDate 从参数获取后固定，**无 date picker，用户无法改日期** |
| 图标选择 | 🔶 | icon 硬编码 📌，无选择器 |
| 循环/重复日程 | ❌ | 无入口 |
| 跨日日程 | ❌ | endDate 无 UI 修改入口，且 endTime ≤ startTime 校验会拦截 |

## 四、calendar 页（日历）

| 功能 | 状态 | 说明 |
|------|------|------|
| 月历渲染 | ✅ | 正常 |
| 月份切换 | ✅ | 前后翻月 |
| 任务圆点标记 | ✅ | getMonthTasks |
| 点击日期跳转时间轴 | ✅ | pendingJumpDate |
| 选中日期预览标题 | 🔶 | WXML 引用 `{{selectedDisplay}}` 但 JS 从未赋值，标题为空 |
| 回到今天 | ❌ | 无按钮 |
| 日程概览列表 | ❌ | 点击某天只跳转，日历页无预览 |

## 五、tasks 页（代办）

| 功能 | 状态 | 说明 |
|------|------|------|
| 今日任务列表 | ✅ | getDayTasks |
| 分类筛选 | ✅ | 横向滚动筛选条 |
| 任务完成切换 | ✅ | onToggleDone |
| 子任务展开/收起 | ✅ | 正常 |
| 子任务完成切换 | ✅ | 正常 |
| 点击跳转编辑 | ✅ | 正常 |
| FAB 添加 | ✅ | 正常 |
| 只显示今天 | 🔶 | 硬编码 today，无法查看其他日期 |
| 拖拽排序 | ❌ | |
| 长按删除 | ❌ | 只能编辑页删 |

## 六、profile 页（个人中心）

| 功能 | 状态 | 说明 |
|------|------|------|
| 圈子列表展示 | ✅ | 正常 |
| 分类与颜色管理入口 | ✅ | 跳转 categories 页 |
| 模板管理（查看/删除） | ✅ | ActionSheet |
| 关于弹窗 | ✅ | 纯展示 |
| 待处理邀请弹窗 | ✅ | checkPendingInvite |
| 小程序分享 | ✅ | onShareAppMessage 生成小程序卡片 |
| **登录** | 🔴 | 云模式下 `api.login()` 返回 `{success:false}`，profile 表单调的是 `mockLogin` → **云模式下登录表单完全不可用** |
| **注册** | 🔴 | 同上，`mockRegister` 在云模式下无法创建真实用户 |
| **退出登录** | 🔴 | 只清空 `app.globalData.openid`，云模式下 `cloudLogin` 下次 onShow 自动重新获取 openid → **无法退出** |
| **时区设置** | 🔶 | ActionSheet 选择后仅更新本地 data，**不调用 updateProfile 保存**，切换页面后丢失 |
| **提醒设置** | 🔶 | 仅改本地变量 remindText，**无推送逻辑** |
| 复制邀请链接 | 🔶 | 伪造 URL `https://timesync.app/invite?...`，无法从微信内打开 |
| 分享到朋友圈 | 🔶 | 只弹 Toast 提示，无实质功能 |
| 使用微信昵称 | 🔴 | `wx.getUserProfile` 基础库 2.27.1 起**已废弃**，必然失败 |
| 头像修改 | ❌ | CSS 绘制，不可替换 |
| 昵称修改 | ❌ | 已登录后无入口 |
| 通知推送 | ❌ | 纯占位 |

## 七、categories 页（分类与颜色管理）

| 功能 | 状态 | 说明 |
|------|------|------|
| 分类列表展示 | ✅ | 默认+自定义 |
| 修改默认分类颜色 | ✅ | colorOverrides 持久化 |
| 添加自定义分类 | ✅ | Storage 持久化 |
| 删除自定义分类 | ✅ | 确认弹窗 |
| 修改自定义分类名称 | ✅ | 编辑弹窗 |
| 修改默认分类名称 | ❌ | 输入框被 `wx:if="{{!editingIsDefault}}"` 隐藏 |
| 分类排序 | ❌ | |
| 分类图标选择 | ❌ | 自定义分类 icon 硬编码 📌 |

## 八、云函数（12 个）

| 云函数 | 状态 | 说明 |
|--------|------|------|
| login | ✅ | 完整：获取openid、查/建用户、自动创建圈子 |
| addTask | ✅ | 完整：参数校验、自动创建圈子、权限校验 |
| updateTask | ✅ | 完整：edit/complete/delete 三种 action |
| getTimeline | ✅ | 完整：30分钟槽位、同频标记、双方昵称 |
| getDayTasks | ✅ | 完整 |
| getMonthTasks | ✅ | 完整 |
| getTask | ✅ | 完整 |
| getMyGroups | ✅ | 完整 |
| createGroup | ✅ | 完整 |
| joinGroup | ✅ | 完整：邀请码+过期校验 |
| joinGroupById | ✅ | 完整：分享链接流程 |
| updateProfile | ✅ | 完整：昵称/时区更新 |

## 九、基础设施

| 项目 | 状态 | 说明 |
|------|------|------|
| 云开发初始化 + 自动登录 | ✅ | cloudLogin + 重试 |
| callCloud 重试机制 | ✅ | 最多2次，2s/4s递增 |
| 页面等待 loginPromise | ✅ | 4 个页面 onShow await |
| 双模式切换 | ✅ | USE_MOCK 开关 |
| 模板 Storage 管理 | ✅ | timesync_templates |

---

## 🔴 真机调试前必须修复（功能不可用）

| # | 问题 | 影响 | 修复方案 |
|---|------|------|---------|
| 1 | **云模式登录/注册表单不可用** | 用户无法通过 profile 页登录注册 | 云模式下移除账号密码表单，改为"一键登录"（自动 cloudLogin）；或保留表单但改为调 updateProfile 设置昵称 |
| 2 | **退出登录无效** | 云模式下无法退出 | 清空 openid + 清除云函数缓存，需调用 wx.clearStorageSync + 标记 useMock |
| 3 | **时区设置不持久化** | 切换页面后丢失 | 选择后调 `api.updateProfile({ timezone })` 保存到云 |
| 4 | **wx.getUserProfile 已废弃** | 注册时点"微信"必报错 | 改用 `<button open-type="chooseAvatar">` + `<input type="nickname">` |
| 5 | **邀请链接是伪造 URL** | 复制链接到微信打不开 | 改为小程序 URL Scheme 或只保留「分享小程序卡片」 |

## 🟡 建议修复（体验不完整）

| # | 问题 | 修复方案 |
|---|------|---------|
| 6 | calendar `selectedDisplay` 未赋值 | onDayTap 时赋值 selectedDisplay |
| 7 | addTask 无日期修改入口 | 加 date picker |
| 8 | 同频时段高亮未实现 | 读取 is_sync 字段，渲染高亮色块 |
| 9 | timeline 无法直接勾选完成 | 任务卡片加勾选按钮 |
| 10 | tasks 只显示今天 | 加日期切换器 |
