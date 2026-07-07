// pages/index/index.js - 邀请着陆页（云开发对接版）
const app = getApp()
const api = require('../../utils/api')

Page({
  data: {
    showJoinModal: false,
    inviterName: '',
    groupId: ''
  },

  onLoad(options) {
    const { groupId, inviter } = options

    if (groupId) {
      this.handleInvite(groupId, inviter)
    } else {
      wx.switchTab({ url: '/pages/timeline/timeline' })
    }
  },

  async handleInvite(groupId, inviter) {
    const groupInfo = await api.getGroupInfo(groupId)
    if (!groupInfo) {
      wx.showToast({ title: '圈子不存在或已失效', icon: 'none' })
      setTimeout(() => wx.switchTab({ url: '/pages/timeline/timeline' }), 1500)
      return
    }

    let inviterName = groupInfo.inviterName
    // 如果有 inviter openid，尝试获取其昵称（mock 模式下直接查 MOCK_USERS）
    if (inviter && api.MOCK_USERS && api.MOCK_USERS[inviter]) {
      inviterName = api.MOCK_USERS[inviter].nickname || inviterName
    }

    const openid = app.globalData.openid

    if (openid) {
      // 已登录 → 检查是否已在圈子中
      if (groupInfo.members && groupInfo.members.indexOf(openid) !== -1) {
        app.globalData.currentGroupId = groupId
        wx.showToast({ title: '你已在该圈子中', icon: 'none' })
        setTimeout(() => wx.switchTab({ url: '/pages/timeline/timeline' }), 1000)
        return
      }

      // 未在圈子 → 弹确认弹窗
      this.setData({
        showJoinModal: true,
        inviterName,
        groupId
      })
    } else {
      // 未登录 → 存 pendingInvite，跳转我们页登录/注册
      app.globalData.pendingInvite = { groupId, inviterName }
      wx.showToast({ title: '请先登录或注册', icon: 'none', duration: 1500 })
      setTimeout(() => {
        wx.switchTab({ url: '/pages/profile/profile' })
      }, 1500)
    }
  },

  async onConfirmJoin() {
    const { groupId } = this.data
    const openid = app.globalData.openid
    if (!openid) {
      app.globalData.pendingInvite = { groupId, inviterName: this.data.inviterName }
      this.setData({ showJoinModal: false })
      wx.switchTab({ url: '/pages/profile/profile' })
      return
    }

    const result = await api.joinMockGroup(groupId, openid)
    if (result.success) {
      app.globalData.currentGroupId = groupId
      app.globalData.pendingInvite = null
      this.setData({ showJoinModal: false })
      wx.showToast({ title: '加入成功！', icon: 'success' })
      setTimeout(() => wx.switchTab({ url: '/pages/timeline/timeline' }), 1000)
    } else {
      wx.showToast({ title: result.error || '加入失败', icon: 'none' })
    }
  },

  onSkipJoin() {
    this.setData({ showJoinModal: false })
    app.globalData.pendingInvite = null
    wx.switchTab({ url: '/pages/timeline/timeline' })
  }
})
