// 云函数：joinGroupById
// 功能：通过 group_id 直接加入圈子（用于分享链接流程）
// 触发：小程序端调用

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command
const groupsCollection = db.collection('groups')

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const { group_id } = event

  if (!group_id) {
    return { code: 400, message: '缺少必要参数 group_id' }
  }

  try {
    // 查找圈子
    const groupResult = await groupsCollection.doc(group_id).get()

    if (!groupResult.data) {
      return { code: 404, message: '圈子不存在或已解散' }
    }

    const group = groupResult.data

    // 检查是否已在圈子中
    if (group.members.includes(openid)) {
      return { code: 409, message: '你已在该圈子中' }
    }

    // 检查圈子是否已满（最多2人）
    if (group.members.length >= 2) {
      return { code: 409, message: '该圈子已满（最多2人）' }
    }

    // 加入圈子
    await groupsCollection.doc(group_id).update({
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
        name: group.name || '',
        type: group.type || ''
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
