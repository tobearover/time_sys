// 云函数：getMyGroups
// 功能：获取当前用户所在的所有圈子
// 触发：小程序端调用

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command
const groupsCollection = db.collection('groups')

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  if (!openid) {
    return { code: 401, message: '获取用户信息失败' }
  }

  try {
    // 查询 members 数组中包含 openid 的所有圈子
    const result = await groupsCollection.where({
      members: _.all([openid])
    }).get()

    const groups = (result.data || []).map(g => ({
      _id: g._id,
      name: g.name || '',
      type: g.type || '',
      members: g.members || [],
      invite_code: g.invite_code || '',
      created_at: g.created_at
    }))

    return {
      code: 0,
      message: '获取成功',
      data: groups
    }
  } catch (err) {
    return {
      code: 500,
      message: '获取圈子失败',
      error: err.message
    }
  }
}
