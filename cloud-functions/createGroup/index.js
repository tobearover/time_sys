// 云函数：createGroup
// 功能：创建圈子，生成邀请码
// 触发：小程序端调用

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command
const groupsCollection = db.collection('groups')

// 生成6位邀请码
function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // 去掉易混淆字符
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const { name, type } = event

  // 参数校验
  if (!name || !type) {
    return { code: 400, message: '缺少必要参数：name 和 type' }
  }

  const validTypes = ['life', 'study', 'project', 'habit']
  if (!validTypes.includes(type)) {
    return { code: 400, message: 'type 必须是 life/study/project/habit 之一' }
  }

  // 生成唯一邀请码（重试最多5次）
  let inviteCode = generateInviteCode()
  let retry = 0
  while (retry < 5) {
    try {
      const exist = await groupsCollection.where({ invite_code: inviteCode }).get()
      if (exist.data.length === 0) break
    } catch (e) {
      // 不存在则继续
      break
    }
    inviteCode = generateInviteCode()
    retry++
  }

  // 邀请码24小时有效
  const expireAt = new Date()
  expireAt.setHours(expireAt.getHours() + 24)

  const newGroup = {
    _id: `group_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    name: name,
    type: type,
    members: [openid],
    invite_code: inviteCode,
    invite_expire_at: expireAt,
    created_at: new Date(),
    updated_at: new Date()
  }

  try {
    const result = await groupsCollection.add(newGroup)
    return {
      code: 0,
      message: '圈子创建成功',
      data: {
        group_id: result._id,
        invite_code: inviteCode,
        expire_at: expireAt
      }
    }
  } catch (err) {
    return {
      code: 500,
      message: '创建圈子失败',
      error: err.message
    }
  }
}
