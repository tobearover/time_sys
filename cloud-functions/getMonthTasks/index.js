// 云函数：getMonthTasks
// 功能：获取某月所有有任务的日期（供 calendar 圆点标记使用）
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

  const { group_id, year, month } = event
  // month: 1-12

  if (!group_id || !year || !month) {
    return { code: 400, message: '缺少必要参数 group_id / year / month' }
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

    // 计算月份日期范围
    const startDate = `${year}-${String(month).padStart(2,'0')}-01`
    const nextMonth = month === 12 ? 1 : month + 1
    const nextYear = month === 12 ? year + 1 : year
    const endDate = `${nextYear}-${String(nextMonth).padStart(2,'0')}-01`

    // 查询该月所有任务
    const tasksResult = await tasksCollection.where({
      group_id: group_id,
      date: _.gte(startDate).and(_.lt(endDate))
    }).get()

    // 按日期去重，返回有任务的日期列表
    const dateSet = new Set()
    ;(tasksResult.data || []).forEach(t => {
      dateSet.add(t.date)
    })

    const dates = Array.from(dateSet).sort()

    // 同时返回任务列表（含 user_id，用于判断圆点颜色）
    const tasks = (tasksResult.data || []).map(t => ({
      _id: t._id,
      date: t.date,
      user_id: t.user_id,
      title: t.title
    }))

    return {
      code: 0,
      message: '获取成功',
      data: tasks,
      dates: dates
    }

  } catch (err) {
    return {
      code: 500,
      message: '获取月任务失败',
      error: err.message
    }
  }
}
