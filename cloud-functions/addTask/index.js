// 云函数：addTask
// 功能：添加任务
// 触发：小程序端调用

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command
const tasksCollection = db.collection('tasks')
const groupsCollection = db.collection('groups')

// 分类与默认配置
const CATEGORY_CONFIG = {
  work:   { color: '#E8F4FD', icon: '💼' },
  study:  { color: '#E8EAF6', icon: '📚' },
  life:   { color: '#F3E5F5', icon: '🏠' },
  sport:  { color: '#E8F5E9', icon: '🏃' },
  meal:   { color: '#FFF3E0', icon: '🍽️' },
  rest:   { color: '#ECEFF1', icon: '😴' },
  other:  { color: '#FFF9C4', icon: '📌' }
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const {
    group_id,
    title,
    date,
    start_time,
    end_time,
    category = 'other',
    timezone = 'Asia/Shanghai',
    color,
    icon,
    note = '',
    subtasks = [],
    is_joint = false,
    is_visible = true,
    source = 'manual'
  } = event

  // ---------- 参数校验 ----------
  if (!title || !date || !start_time || !end_time) {
    return { code: 400, message: '缺少必要参数：title/date/start_time/end_time' }
  }

  if (!CATEGORY_CONFIG[category]) {
    return { code: 400, message: 'category 必须是 work/study/life/sport/meal/rest/other 之一' }
  }

  // 校验时间格式 HH:MM
  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/
  if (!timeRegex.test(start_time) || !timeRegex.test(end_time)) {
    return { code: 400, message: '时间格式错误，应为 HH:MM' }
  }

  const startMinutes = parseInt(start_time.split(':')[0]) * 60 + parseInt(start_time.split(':')[1])
  const endMinutes = parseInt(end_time.split(':')[0]) * 60 + parseInt(end_time.split(':')[1])
  if (endMinutes <= startMinutes) {
    return { code: 400, message: 'end_time 必须大于 start_time' }
  }

  // ---------- 如果没有 group_id，自动为用户创建个人圈子 ----------
  let finalGroupId = group_id
  if (!finalGroupId) {
    console.log('[addTask] 无 group_id，为用户创建个人圈子')
    try {
      // 检查用户是否已有圈子
      const existingGroups = await groupsCollection.where({
        members: openid
      }).limit(1).get()

      if (existingGroups.data && existingGroups.data.length > 0) {
        finalGroupId = existingGroups.data[0]._id
        console.log('[addTask] 找到已有圈子:', finalGroupId)
      } else {
        // 创建个人圈子
        const groupResult = await groupsCollection.add({
          data: {
            name: '我的圈子',
            type: 'life',
            members: [openid],
            invite_code: Math.random().toString(36).substr(2, 6).toUpperCase(),
            invite_expire_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
            created_at: db.serverDate(),
            updated_at: db.serverDate()
          }
        })
        finalGroupId = groupResult._id
        console.log('[addTask] 创建个人圈子:', finalGroupId)
      }
    } catch (err) {
      console.error('[addTask] 创建圈子失败:', err)
      return { code: 500, message: '创建圈子失败: ' + err.message }
    }
  } else {
    // 校验用户是否在指定圈子中
    try {
      const groupResult = await groupsCollection.doc(group_id).get()
      if (!groupResult.data) {
        return { code: 404, message: '圈子不存在' }
      }
      if (!groupResult.data.members.includes(openid)) {
        return { code: 403, message: '你不在该圈子中' }
      }
    } catch (err) {
      return { code: 500, message: '校验圈子权限失败', error: err.message }
    }
  }

  // ---------- 构建任务对象 ----------
  const catConfig = CATEGORY_CONFIG[category]
  const newTask = {
    user_id: openid,
    group_id: finalGroupId,
    date: date,
    title: title.substring(0, 30),
    icon: icon || catConfig.icon,
    start_time: start_time,
    end_time: end_time,
    timezone: timezone,
    color: color || catConfig.color,
    category: category,
    note: note,
    subtasks: subtasks,
    is_done: false,
    is_joint: is_joint,
    is_visible: is_visible,
    source: source,
    source_info: event.source_info || null,
    created_at: db.serverDate(),
    updated_at: db.serverDate()
  }

  // ---------- 写入数据库 ----------
  try {
    const result = await tasksCollection.add({ data: newTask })
    return {
      code: 0,
      message: '任务添加成功',
      data: {
        task_id: result._id,
        group_id: finalGroupId,
        ...newTask
      }
    }
  } catch (err) {
    console.error('[addTask] 写入失败:', err)
    return {
      code: 500,
      message: '添加任务失败: ' + err.message,
      error: err.message
    }
  }
}
