# TimeSync 项目长期记忆

## 项目概况
- 微信小程序「时间同步」，双人时间轴同步工具，源于 12 小时时差异地关系经历
- 奶油风 UI：背景 #FAF6F0，主色 #C4956A/#7A5E3E，选中深棕 #4A3020
- 6 个页面：index(邀请着陆)、timeline(今天)、addTask(添加日程)、calendar(日历)、tasks(代办)、profile(我们)
- 3 个组件：safe-area / task-card / week-strip
- 云开发环境：cloud1-d5gl1akit203e0eac

## 架构决策
- **双模式运行**：`USE_MOCK = true` 走 mock 数据（纯前端），`false` 走云开发
- **统一 API 层**：`utils/api.js` 封装所有数据操作，页面不直接调用 mock 或云函数
- **所有 api 函数返回 Promise**：页面使用 `async/await` 调用
- **数据库集合**：users / groups / tasks，写操作全部通过云函数
- **圈子模型**：最多 2 人，通过分享链接（group_id）或邀请码加入

## 云函数清单
login / getTimeline / getDayTasks / getMonthTasks / getTask / addTask / updateTask / getMyGroups / createGroup / joinGroup / joinGroupById / updateProfile（共 12 个）

## 近期改动（2026-05-17）
- 日历页点击日期 → 跳转时间轴显示对应日期（`pendingJumpDate` 机制），`loadWeekDays` 改为基于 `currentDate` 而非固定今天
- 代码质量扫描修复：删除 generated-icons（819KB 超限图片）；`lazyCodeLoading: requiredComponents` 与 Babel 不兼容已移除，该扫描项为建议不影响审核

## 已实现功能
- **分类与颜色管理**：`utils/categories.js` 统一数据源（7 默认 + 自定义 + 颜色覆盖），`pages/categories/` 管理页面，自定义分类/颜色覆盖存 Storage
- **子任务编辑**：addTask 页面支持添加/勾选/删除子任务（最多 10 个），tasks 页面可展开子任务列表并直接切换完成状态，api.js 已传递 subtasks 到云函数
- **保存为模板**：addTask 开关开启后保存任务同时存模板（Storage `timesync_templates`），新增时可从模板快速填充，profile 页可管理/删除模板
- **云函数 12 个全部完整**：login/addTask/updateTask/getTimeline/getDayTasks/getMonthTasks/getTask/getMyGroups/createGroup/joinGroup/joinGroupById/updateProfile
- **callCloud 重试机制**：最多 2 次重试，2s/4s 递增，等待云初始化完成
- **页面等待 loginPromise**：timeline/calendar/tasks/profile onShow 中 await

## 真机调试前待修复（🔴 必须修）
1. ~~**云模式登录/注册表单不可用**~~ → ✅ 已修复：去掉账号密码表单，云开发自动登录 + 昵称设置引导
2. ~~**退出登录无效**~~ → ✅ 已修复：退出时清空 openid/userInfo/currentGroupId，下次自动重登
3. ~~**时区设置不持久化**~~ → ✅ 已修复：调用 `api.updateProfile({ timezone })`
4. ~~**wx.getUserProfile 已废弃**~~ → ✅ 已修复：改用 `open-type="chooseAvatar"` + `type="nickname"`
5. ~~**邀请链接是伪造 URL**~~ → ✅ 已修复：邀请按钮改为 `open-type="share"` 微信分享卡片

## 真机调试前待修复（🟡 建议修）
6. calendar selectedDisplay 未赋值（预览标题为空）
7. addTask 无日期修改入口（无 date picker）
8. 同频时段高亮未实现（云函数已返回 is_sync，前端未用）
9. timeline 无法直接勾选完成
10. tasks 只显示今天，无法查看其他日期

## 用户偏好
- 沟通中文，偏好表格化对比改动前后
- 每次 1-2 个具体修改点，渐次迭代
- 遇到问题直接粘贴控制台报错
