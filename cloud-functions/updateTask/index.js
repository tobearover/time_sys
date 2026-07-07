// 云函数：updateTask
// 功能：更新/完成任务/删除时间槽（v2.0 数据模型）
// 触发：小程序端调用

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command
const tasksCollection = db.collection('tasks')

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const { task_id, action } = event
  // action: 'edit' | 'complete' | 'delete'

  if (!task_id || !action) {
    return { code: 400, message: '缺少必要参数' }
  }

  try {
    // 1. 查出原任务
    const taskResult = await tasksCollection.doc(task_id).get()
    if (!taskResult.data) {
      return { code: 404, message: '任务不存在' }
    }
    const task = taskResult.data

    // 2. 权限校验
    const isOwner = task.user_id === openid
    const isJoint = task.is_joint === true

    if (!isOwner && !isJoint) {
      return { code: 403, message: '无权操作该任务' }
    }

    // 3. 执行操作
    if (action === 'delete') {
      await tasksCollection.doc(task_id).remove()
      return { code: 0, message: '任务已删除' }
    }

    if (action === 'complete') {
      await tasksCollection.doc(task_id).update({
        data: {
          is_done: true,
          updated_at: new Date()
        }
      })
      return { code: 0, message: '任务已完成' }
    }

    if (action === 'edit') {
      const { title, start_time, end_time, category, color, note, subtasks, is_joint, is_visible } = event
      const updateData = { updated_at: new Date() }

      if (title !== undefined) updateData.title = title.substring(0, 30)
      if (start_time !== undefined) updateData.start_time = start_time
      if (end_time !== undefined) updateData.end_time = end_time
      if (category !== undefined) updateData.category = category
      if (color !== undefined) updateData.color = color
      if (note !== undefined) updateData.note = note
      if (subtasks !== undefined) updateData.subtasks = subtasks
      if (is_joint !== undefined) updateData.is_joint = is_joint
      if (is_visible !== undefined) updateData.is_visible = is_visible

      await tasksCollection.doc(task_id).update({ data: updateData })
      return { code: 0, message: '任务已更新', data: updateData }
    }

    return { code: 400, message: 'action 必须是 edit/complete/delete 之一' }

  } catch (err) {
    return {
      code: 500,
      message: '操作失败',
      error: err.message
    }
  }
}
