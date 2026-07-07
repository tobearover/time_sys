// 云函数：joinGroup
// 功能：通过邀请码加入圈子
// 触发：小程序端调用

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command
const groupsCollection = db.collection('groups')

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const { invite_code } = event

  if (!invite_code) {
    return { code: 400, message: '请输入邀请码' }
  }

  try {
    // 查找邀请码对应的圈子
    const groupResult = await groupsCollection.where({
      invite_code: invite_code.toUpperCase()
    }).get()

    if (!groupResult.data || groupResult.data.length === 0) {
      return { code: 404, message: '邀请码不存在或已过期' }
    }

    const group = groupResult.data[0]

    // 检查邀请码是否过期
    if (new Date(group.invite_expire_at) < new Date()) {
      return { code: 410, message: '邀请码已过期，请让对方重新生成' }
    }

    // 检查是否已在圈子中
    if (group.members.includes(openid)) {
      return { code: 409, message: '你已在该圈子中' }
    }

    // 检查圈子是否已满（MVP限制2人）
    if (group.members.length >= 2) {
      return { code: 409, message: '该圈子已满（最多2人）' }
    }

    // 加入圈子
    await groupsCollection.doc(group._id).update({
      data: {
        members: _.push([openid]),
        updated_at: new Date()
      }
    })

    return {
      code: 0,
      message: '成功加入圈子',
      data: {
        group_id: group._id,
        name: group.name,
        type: group.type
      }
    }
  } catch (err) {
    return {
      code: 500,
      message: '加入圈子失败',
      error: err.message
    }
  }
}
