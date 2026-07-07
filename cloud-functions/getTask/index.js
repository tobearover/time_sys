// 云函数：getTask
// 功能：根据 task_id 获取单个任务详情
// 触发：小程序端调用

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const tasksCollection = db.collection('tasks')

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const { task_id } = event

  if (!task_id) {
    return { code: 400, message: '缺少必要参数 task_id' }
  }

  try {
    const result = await tasksCollection.doc(task_id).get()
    if (!result.data) {
      return { code: 404, message: '任务不存在' }
    }

    const t = result.data
    // 权限校验：只能查看自己或 joint 任务
    if (t.user_id !== openid && !t.is_joint) {
      return { code: 403, message: '无权查看该任务' }
    }

    return {
      code: 0,
      message: '获取成功',
      data: {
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
      }
    }
  } catch (err) {
    return {
      code: 500,
      message: '获取任务失败',
      error: err.message
    }
  }
}
