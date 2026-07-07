// 云函数：updateProfile
// 功能：更新用户昵称、时区
// 触发：小程序端调用

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const usersCollection = db.collection('users')

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  if (!openid) {
    return { code: 401, message: '获取用户信息失败' }
  }

  const { nickname, timezone } = event

  const updateData = { updated_at: new Date() }
  if (nickname !== undefined) updateData.nickname = nickname.substring(0, 20)
  if (timezone !== undefined) updateData.timezone = timezone

  if (Object.keys(updateData).length <= 1) {
    return { code: 400, message: '没有需要更新的字段' }
  }

  try {
    await usersCollection.doc(openid).update({
      data: updateData
    })
    return {
      code: 0,
      message: '更新成功',
      data: updateData
    }
  } catch (err) {
    return {
      code: 500,
      message: '更新失败',
      error: err.message
    }
  }
}
