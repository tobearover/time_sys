// 云函数：getTimeline
// 功能：获取某天双人时间轴合并数据（v2.0 数据模型）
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
    // 1. 校验用户是否在圈子中
    const groupResult = await groupsCollection.doc(group_id).get()
    if (!groupResult.data) {
      return { code: 404, message: '圈子不存在' }
    }
    const group = groupResult.data
    if (!group.members.includes(openid)) {
      return { code: 403, message: '你不在该圈子中' }
    }

    // 2. 找出对方 openid（单人圈子时为 undefined）
    const partnerId = group.members.find(id => id !== openid) || null

    // 3. 查询该圈子该日的所有任务
    const allTasksResult = await tasksCollection.where({
      group_id: group_id,
      date: date
    }).get()

    const tasks = allTasksResult.data || []

    // 4. 构建时间轴（按分钟精度，每30分钟一个槽位）
    // 使用 Map：key = 分钟数（0~1440），value = { me, partner }
    const timelineMap = {}

    // 初始化全天槽位（按30分钟间隔）
    for (let m = 0; m < 1440; m += 30) {
      const hour = Math.floor(m / 60)
      const min = m % 60
      const timeLabel = `${String(hour).padStart(2,'0')}:${String(min).padStart(2,'0')}`
      timelineMap[m] = {
        start_minute: m,
        time_label: timeLabel,
        me: null,
        partner: null
      }
    }

    // 5. 展开任务到槽位
    tasks.forEach(task => {
      const isMine = task.user_id === openid
      const isPartner = partnerId && task.user_id === partnerId

      // 私密任务：仅创建者可见
      if (task.is_visible === false && !isMine) {
        return
      }

      // 解析 start_time / end_time
      const [sh, sm] = task.start_time.split(':').map(Number)
      const [eh, em] = task.end_time.split(':').map(Number)
      const startMin = sh * 60 + sm
      const endMin = eh * 60 + em

      for (let m = startMin; m < endMin; m += 30) {
        if (m < 0 || m >= 1440) continue
        if (!timelineMap[m]) continue
        const slot = timelineMap[m]
        const taskData = {
          task_id: task._id,
          title: task.title,
          icon: task.icon,
          category: task.category,
          color: task.color,
          is_joint: task.is_joint || false,
          is_done: task.is_done || false,
          note: task.note || '',
          source: task.source || 'manual'
        }
        if (isMine) slot.me = taskData
        if (isPartner) slot.partner = taskData
      }
    })

    // 6. 标记同频时段
    let syncMinuteCount = 0
    const timeline = Object.values(timelineMap)

    timeline.forEach(slot => {
      if (slot.me && slot.partner) {
        slot.is_sync = true
        syncMinuteCount += 30
      } else {
        slot.is_sync = false
      }
    })

    const syncHourCount = syncMinuteCount / 60

    // 7. 获取对方昵称（单人圈子时跳过）
    let partnerName = 'TA'
    if (partnerId) {
      try {
        const partnerResult = await db.collection('users').doc(partnerId).get()
        if (partnerResult.data) {
          partnerName = partnerResult.data.nickname || 'TA'
        }
      } catch (e) { /* 忽略 */ }
    }

    // 8. 构建原始任务列表（供前端直接使用，含 start_time/end_time）
    const myTasks = []
    const partnerTasks = []
    const seenIds = new Set()
    tasks.forEach(task => {
      if (seenIds.has(task._id)) return
      seenIds.add(task._id)
      const isMine = task.user_id === openid
      if (task.is_visible === false && !isMine) return
      const taskObj = {
        _id: task._id,
        title: task.title,
        icon: task.icon || '',
        category: task.category || 'other',
        color: task.color || '',
        start_time: task.start_time,
        end_time: task.end_time,
        note: task.note || '',
        is_done: task.is_done || false,
        is_joint: task.is_joint || false,
        is_visible: task.is_visible !== false
      }
      if (isMine) myTasks.push(taskObj)
      else partnerTasks.push(taskObj)
    })

    // 获取我的昵称
    let myName = '我'
    try {
      const myResult = await db.collection('users').doc(openid).get()
      if (myResult.data) myName = myResult.data.nickname || '我'
    } catch (e) { /* 忽略 */ }

    // 9. 组装返回数据
    return {
      code: 0,
      message: '获取成功',
      data: {
        date: date,
        group_id: group_id,
        group_type: group.type || '',
        group_name: group.name || '',
        partner_id: partnerId || null,
        partner_name: partnerName,
        my_name: myName,
        sync_hour_count: syncHourCount,
        timeline: timeline,
        // ★ 新增：原始任务列表（前端可直接使用，无需从 timeline slots 反推）
        myTasks: myTasks,
        partnerTasks: partnerTasks
      }
    }

  } catch (err) {
    return {
      code: 500,
      message: '获取时间轴失败',
      error: err.message
    }
  }
}
