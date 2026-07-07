// 云函数：login
// 功能：微信登录，获取 openid，创建或更新用户信息
// 触发：小程序端调用 wx.cloud.callFunction({ name: 'login' })

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()
const _ = db.command
const usersCollection = db.collection('users')
const groupsCollection = db.collection('groups')

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  console.log('[login] openid:', openid)

  if (!openid) {
    return { code: 401, message: '获取用户信息失败' }
  }

  // 查找用户所在圈子（登录和注册都需要）
  let myGroup = null
  try {
    const groupsResult = await groupsCollection.where({
      members: openid
    }).limit(1).get()

    if (groupsResult.data && groupsResult.data.length > 0) {
      myGroup = groupsResult.data[0]
    }
  } catch (e) {
    console.log('[login] 查询圈子失败:', e.message)
  }

  try {
    // 查询用户是否已存在
    const userResult = await usersCollection.doc(openid).get()

    if (userResult.data) {
      // 已存在：更新最后登录时间
      await usersCollection.doc(openid).update({
        data: {
          updated_at: db.serverDate()
        }
      })
      console.log('[login] 老用户登录成功')
      return {
        code: 0,
        message: '登录成功（已有用户）',
        data: {
          ...userResult.data,
          group_id: myGroup ? myGroup._id : null
        }
      }
    }
  } catch (e) {
    // 用户不存在，走下方注册逻辑
    console.log('[login] 用户不存在，创建新用户, error:', e.message)
  }

  // 新用户：创建记录
  const newUser = {
    _id: openid,
    nickname: event.nickname || '新用户',
    avatar: event.avatar || '',
    timezone: event.timezone || 'Asia/Shanghai',
    created_at: db.serverDate(),
    updated_at: db.serverDate()
  }

  try {
    await usersCollection.add({ data: newUser })
    console.log('[login] 新用户创建成功')
  } catch (err) {
    console.error('[login] 创建用户失败:', err.message, err)
    return {
      code: 500,
      message: '注册失败: ' + err.message,
      error: err.message
    }
  }

  // 为新用户自动创建个人圈子
  let newGroupId = null
  try {
    const groupResult = await groupsCollection.add({
      data: {
        name: '我的圈子',
        type: 'life',
        members: [openid],
        invite_code: Math.random().toString(36).substr(2, 6).toUpperCase(),
        invite_expire_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
        created_at: db.serverDate(),
        updated_at: db.serverDate()
      }
    })
    newGroupId = groupResult._id
    console.log('[login] 自动创建个人圈子:', newGroupId)
  } catch (err) {
    console.error('[login] 创建圈子失败（非致命）:', err.message)
  }

  return {
    code: 0,
    message: '注册成功',
    data: {
      ...newUser,
      group_id: newGroupId
    }
  }
}
