// 云函数：getDayTasks
// 功能：获取某天的所有任务（供 timeline / tasks 页面使用）
// 触发：小程序端调用

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command
const tasksCollection = db.collection('tasks')
const groupsCollection = db.collection('groups')

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const { group_id, date } = event

  if (!group_id || !date) {
    return { code: 400, message: '缺少必要参数 group_id 或 date' }
  }

  try {
    // 校验用户是否在圈子中
    const groupResult = await groupsCollection.doc(group_id).get()
    if (!groupResult.data) {
      return { code: 404, message: '圈子不存在' }
    }
    if (!groupResult.data.members.includes(openid)) {
      return { code: 403, message: '你不在该圈子中' }
    }

    // 查询该圈子该日的所有任务
    const tasksResult = await tasksCollection.where({
      group_id: group_id,
      date: date
    }).orderBy('start_time', 'asc').get()

    const tasks = (tasksResult.data || []).map(t => ({
      _id: t._id,
      user_id: t.user_id,
      group_id: t.group_id,
      date: t.date,
      title: t.title,
      icon: t.icon || '',
      category: t.category || 'other',
      color: t.color || '',
      start_time: t.start_time,
      end_time: t.end_time,
      note: t.note || '',
      subtasks: t.subtasks || [],
      is_done: t.is_done || false,
      is_joint: t.is_joint || false,
      is_visible: t.is_visible !== false
    }))

    return {
      code: 0,
      message: '获取成功',
      data: tasks
    }

  } catch (err) {
    return {
      code: 500,
      message: '获取任务失败',
      error: err.message
    }
  }
}
