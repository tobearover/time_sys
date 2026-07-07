/**
 * Mock 数据模块 - 模拟云函数返回
 */

const MOCK_GROUPS = [
  {
    _id: 'mock_group_001',
    members: ['mock_user_A', 'mock_user_B'],
    created_at: '2026-05-01',
    partner_name: '小鹿',
    partner_timezone: 'CST'
  }
]

const MOCK_USERS = {
  'mock_user_A': { nickname: '韬韬', timezone: 'EDT' },
  'mock_user_B': { nickname: '小鹿', timezone: 'CST' }
}

// 按日期组织的任务数据
const MOCK_TASKS = {
  'mock_group_001': {
    '2026-04-22': [
      // 我的任务
      { _id: 't01', user_id: 'mock_user_A', title: '晨跑', icon: '🏃', category: '运动', color: '#E8B4A0', is_done: false, start_time: '07:30', end_time: '08:30', note: '' },
      { _id: 't02', user_id: 'mock_user_A', title: '早餐+咖啡', icon: '☕', category: '日常', color: '#F5DEB3', is_done: false, start_time: '08:30', end_time: '09:30', note: '' },
      { _id: 't03', user_id: 'mock_user_A', title: '去学校', icon: '🎒', category: '出行', color: '#C5D5E4', is_done: false, start_time: '09:30', end_time: '10:00', note: '' },
      { _id: 't04', user_id: 'mock_user_A', title: '做ML作业', icon: '💻', category: '学习', color: '#D4C5E8', is_done: false, start_time: '10:00', end_time: '12:30', note: '深度学习项目', subtasks: [{ title: '阅读论文', done: true }, { title: '写代码', done: false }, { title: '跑实验', done: false }] },
      { _id: 't05', user_id: 'mock_user_A', title: '和朋友吃午饭', icon: '🍜', category: '饮食', color: '#F5DEB3', is_done: false, start_time: '12:30', end_time: '13:30', note: '' },
      { _id: 't06', user_id: 'mock_user_A', title: '上课', icon: '📚', category: '学习', color: '#D4C5E8', is_done: false, start_time: '13:30', end_time: '16:00', note: '' },
      // TA的任务
      { _id: 't07', user_id: 'mock_user_B', title: '瑜伽课', icon: '🧘', category: '运动', color: '#E8B4A0', is_done: false, start_time: '18:00', end_time: '19:00', note: '' },
      { _id: 't08', user_id: 'mock_user_B', title: '晚饭', icon: '🍽️', category: '饮食', color: '#F5DEB3', is_done: false, start_time: '19:30', end_time: '20:30', note: '' },
      { _id: 't09', user_id: 'mock_user_B', title: '学英语', icon: '🔤', category: '学习', color: '#D4C5E8', is_done: false, start_time: '20:30', end_time: '21:30', note: '' },
      { _id: 't10', user_id: 'mock_user_B', title: '护肤+洗澡', icon: '🛁', category: '日常', color: '#E8C5D4', is_done: false, start_time: '21:30', end_time: '22:30', note: '' },
      { _id: 't11', user_id: 'mock_user_B', title: '睡觉', icon: '💤', category: '休息', color: '#C5D5E4', is_done: false, start_time: '22:30', end_time: '00:00', note: '' }
    ],
    '2026-05-11': [
      // 我的任务
      { _id: 't101', user_id: 'mock_user_A', title: '晨跑', icon: '🏃', category: '运动', color: '#E8B4A0', is_done: false, start_time: '07:00', end_time: '08:00', note: '' },
      { _id: 't102', user_id: 'mock_user_A', title: '写代码', icon: '💻', category: '工作', color: '#C5D5E4', is_done: false, start_time: '09:00', end_time: '12:00', note: '时间同步项目', subtasks: [{ title: '子任务编辑功能', done: true }, { title: 'UI美化', done: false }] },
      { _id: 't103', user_id: 'mock_user_A', title: '午饭', icon: '🍜', category: '饮食', color: '#F5DEB3', is_done: false, start_time: '12:00', end_time: '13:00', note: '' },
      { _id: 't104', user_id: 'mock_user_A', title: '上线测试', icon: '🧪', category: '工作', color: '#C5D5E4', is_done: false, start_time: '14:00', end_time: '17:00', note: '部署云函数' },
      // TA的任务
      { _id: 't105', user_id: 'mock_user_B', title: '瑜伽', icon: '🧘', category: '运动', color: '#E8B4A0', is_done: false, start_time: '08:00', end_time: '09:00', note: '' },
      { _id: 't106', user_id: 'mock_user_B', title: '逛超市', icon: '🛒', category: '日常', color: '#E8C5D4', is_done: false, start_time: '10:00', end_time: '11:30', note: '' },
      { _id: 't107', user_id: 'mock_user_B', title: '午饭', icon: '🍽️', category: '饮食', color: '#F5DEB3', is_done: false, start_time: '12:00', end_time: '13:00', note: '' },
      { _id: 't108', user_id: 'mock_user_B', title: '追剧', icon: '📺', category: '休闲', color: '#D4C5E8', is_done: false, start_time: '14:00', end_time: '16:00', note: '' },
      { _id: 't109', user_id: 'mock_user_B', title: '做晚饭', icon: '🍳', category: '日常', color: '#E8C5D4', is_done: false, start_time: '18:00', end_time: '19:30', note: '' }
    ]
  }
}

/**
 * 获取 Mock 时间轴数据
 * 返回按时间轴垂直排列的任务（左侧小时刻度，任务按实际高度）
 */
function getMockTimeline(groupId, date, myOpenid) {
  const group = MOCK_GROUPS.find(g => g._id === groupId)
  if (!group) return { timeline: [], myTasks: [], partnerTasks: [], syncHourCount: 0, hasPartner: false, partnerName: '', partnerTimezone: '' }

  const partnerId = group.members.find(id => id !== myOpenid)
  const tasks = (MOCK_TASKS[groupId] && MOCK_TASKS[groupId][date]) || []

  // 按用户分组
  const myTasks = tasks.filter(t => t.user_id === myOpenid && t.is_visible !== false)
  const partnerTasks = tasks.filter(t => t.user_id === partnerId)

  // 计算同频时长（简化版）
  const syncHourCount = 0

  const myUser = MOCK_USERS[myOpenid] || {}
  const partnerUser = MOCK_USERS[partnerId] || {}
  const hasPartner = !!(partnerId && partnerUser.nickname)

  return {
    myTasks,
    partnerTasks,
    syncHourCount,
    partnerId,
    hasPartner,
    myName: myUser.nickname || '我',
    myTimezone: myUser.timezone || 'EDT',
    partnerName: hasPartner ? (partnerUser.nickname || 'TA') : '',
    partnerTimezone: hasPartner ? (partnerUser.timezone || 'CST') : ''
  }
}

/**
 * 添加任务
 */
function addMockTask(groupId, date, taskData, myOpenid) {
  if (!MOCK_TASKS[groupId]) MOCK_TASKS[groupId] = {}
  if (!MOCK_TASKS[groupId][date]) MOCK_TASKS[groupId][date] = []
  
  const newTask = {
    _id: 'task_' + Date.now(),
    user_id: myOpenid,
    ...taskData,
    created_at: new Date().toISOString()
  }
  
  MOCK_TASKS[groupId][date].push(newTask)
  return { success: true, taskId: newTask._id }
}

/**
 * 更新任务
 */
function updateMockTask(groupId, date, taskId, updates) {
  const tasks = (MOCK_TASKS[groupId] && MOCK_TASKS[groupId][date]) || []
  const task = tasks.find(t => t._id === taskId)
  if (task) {
    Object.assign(task, updates, { updated_at: new Date().toISOString() })
    return { success: true }
  }
  return { success: false, error: '任务不存在' }
}

/**
 * 删除任务
 */
function deleteMockTask(groupId, date, taskId) {
  const tasks = (MOCK_TASKS[groupId] && MOCK_TASKS[groupId][date]) || []
  const idx = tasks.findIndex(t => t._id === taskId)
  if (idx > -1) {
    tasks.splice(idx, 1)
    return { success: true }
  }
  return { success: false, error: '任务不存在' }
}

/**
 * 账号密码存储（Mock 内存）
 */
let MOCK_ACCOUNTS = {
  'taotao': { password: '123456', nickname: '韬韬', timezone: 'EDT' },
  'xiaolu': { password: '123456', nickname: '小鹿', timezone: 'CST' }
}

/**
 * Mock 用户登录（支持账号密码）
 */
function mockLogin(username, password) {
  const account = MOCK_ACCOUNTS[username]
  if (!account) {
    return { success: false, error: '账号不存在' }
  }
  if (account.password !== password) {
    return { success: false, error: '密码错误' }
  }

  const keys = Object.keys(MOCK_ACCOUNTS)
  const idx = keys.indexOf(username)
  const openid = 'mock_user_' + String.fromCharCode(65 + idx)
  if (!MOCK_USERS[openid]) {
    MOCK_USERS[openid] = { nickname: account.nickname, timezone: account.timezone || 'Asia/Shanghai' }
  }

  return {
    success: true,
    openid,
    userInfo: MOCK_USERS[openid],
    groupId: 'mock_group_001',
    partnerName: '小鹿'
  }
}

/**
 * Mock 用户注册
 */
function mockRegister(username, password, nickname) {
  if (MOCK_ACCOUNTS[username]) {
    return { success: false, error: '账号已存在' }
  }

  MOCK_ACCOUNTS[username] = { password, nickname, timezone: 'Asia/Shanghai' }

  const keys = Object.keys(MOCK_ACCOUNTS)
  const openid = 'mock_user_' + String.fromCharCode(64 + keys.length)
  MOCK_USERS[openid] = { nickname, timezone: 'Asia/Shanghai' }

  return {
    success: true,
    openid,
    userInfo: MOCK_USERS[openid],
    groupId: 'mock_group_001',
    partnerName: '小鹿'
  }
}

/**
 * 获取圈子信息
 */
function getGroupInfo(groupId) {
  const group = MOCK_GROUPS.find(g => g._id === groupId)
  if (!group) return null

  // 获取邀请者信息
  const inviterId = group.members[0]  // 第一个成员视为创建者/邀请者
  const inviter = MOCK_USERS[inviterId] || {}

  return {
    _id: group._id,
    members: group.members,
    memberCount: group.members.length,
    inviterName: inviter.nickname || '某人',
    inviterTimezone: inviter.timezone || ''
  }
}

/**
 * 加入圈子（Mock）
 */
function joinMockGroup(groupId, openid) {
  const group = MOCK_GROUPS.find(g => g._id === groupId)
  if (!group) return { success: false, error: '圈子不存在' }

  // 检查是否已在圈子中
  if (group.members.indexOf(openid) !== -1) {
    return { success: false, error: '你已在该圈子中' }
  }

  // 最多2人圈子
  if (group.members.length >= 2) {
    return { success: false, error: '该圈子已满员' }
  }

  // 加入圈子
  group.members.push(openid)

  // 获取邀请者昵称
  const inviterId = group.members[0]
  const inviter = MOCK_USERS[inviterId] || {}

  return {
    success: true,
    groupId: group._id,
    inviterName: inviter.nickname || '某人',
    partnerName: inviter.nickname || 'TA',
    partnerTimezone: inviter.timezone || 'CST'
  }
}

/**
 * 获取今日日期字符串
 */
function getTodayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

module.exports = {
  MOCK_GROUPS,
  MOCK_USERS,
  MOCK_TASKS,
  getMockTimeline,
  addMockTask,
  updateMockTask,
  deleteMockTask,
  getTodayStr,
  mockLogin,
  mockRegister,
  getGroupInfo,
  joinMockGroup
}