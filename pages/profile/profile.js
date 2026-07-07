// pages/profile/profile.js - 我们（个人中心 + 昵称设置 + 圈子加入流程）
const app = getApp()
const api = require('../../utils/api')

const TIMEZONE_LABELS = {
  'Asia/Shanghai': '中国 (CST +8)',
  'America/New_York': '美国东部 (EDT -4)',
  'America/Los_Angeles': '美国西部 (PDT -7)',
  'Europe/London': '英国 (BST +1)',
  'Asia/Tokyo': '日本 (JST +9)',
}

Page({
  data: {
    // 登录状态
    isLoggedIn: false,
    isSettingNickname: false,  // 是否正在设置昵称
    nicknameInput: '',

    // 用户信息
    meName: '我',
    meNameInitial: '我',
    meAvatarUrl: '',
    meTimezone: 'Asia/Shanghai',
    meTimezoneLabel: '中国 (CST +8)',
    groups: [],
    remindText: '开',

    // 加入圈子确认弹窗
    showJoinModal: false,
    pendingInviterName: '',

    // 模板计数
    templateCount: 0
  },

  onShow() {
    this.checkLoginStatus()
    if (!app.globalData.loginReady) {
      app.registerOnLoginReady(() => { this.checkLoginStatus() })
    }
  },

  checkLoginStatus() {
    const openid = app.globalData.openid
    if (openid) {
      this.setData({ isLoggedIn: true })
      this.loadProfile()
      this.checkPendingInvite()
    } else {
      this.setData({ isLoggedIn: false })
    }
  },

  async checkPendingInvite() {
    const invite = app.globalData.pendingInvite
    if (!invite || !invite.groupId) return

    const openid = app.globalData.openid
    if (!openid) return

    const groupInfo = await api.getGroupInfo(invite.groupId)
    if (!groupInfo) {
      app.globalData.pendingInvite = null
      wx.showToast({ title: '邀请已失效', icon: 'none' })
      return
    }

    if (groupInfo.members && groupInfo.members.indexOf(openid) !== -1) {
      app.globalData.pendingInvite = null
      app.globalData.currentGroupId = invite.groupId
      wx.showToast({ title: '你已在该圈子中', icon: 'none' })
      this.loadProfile()
      return
    }

    this.setData({
      showJoinModal: true,
      pendingInviterName: invite.inviterName || '某人'
    })
  },

  async onConfirmJoin() {
    const invite = app.globalData.pendingInvite
    if (!invite || !invite.groupId) {
      this.setData({ showJoinModal: false })
      return
    }

    const openid = app.globalData.openid
    const result = await api.joinMockGroup(invite.groupId, openid)
    if (result.success) {
      app.globalData.currentGroupId = invite.groupId
      app.globalData.pendingInvite = null
      this.setData({ showJoinModal: false })
      wx.showToast({ title: '加入成功！', icon: 'success' })
      this.loadProfile()
    } else {
      wx.showToast({ title: result.error || '加入失败', icon: 'none' })
      this.setData({ showJoinModal: false })
      app.globalData.pendingInvite = null
    }
  },

  onSkipJoin() {
    this.setData({ showJoinModal: false })
    app.globalData.pendingInvite = null
  },

  async loadProfile() {
    const openid = app.globalData.openid

    // 获取用户信息
    let me = app.globalData.userInfo || {}

    // 获取圈子列表
    const groups = await api.getMyGroups(openid)

    // 如果有圈子但 currentGroupId 未设置，取第一个
    if (groups.length > 0 && !app.globalData.currentGroupId) {
      app.globalData.currentGroupId = groups[0]._id
    }

    const nickname = me.nickname || ''
    this.setData({
      meName: nickname || '我',
      meNameInitial: (nickname || '我')[0],
      meAvatarUrl: me.avatar_url || '',
      meTimezone: me.timezone || 'Asia/Shanghai',
      meTimezoneLabel: TIMEZONE_LABELS[me.timezone] || me.timezone || '中国 (CST +8)',
      groups,
      // 昵称为空时提示设置
      isSettingNickname: !nickname
    })

    // 加载模板计数
    const templates = await api.getTemplates()
    this.setData({ templateCount: templates.length })
  },

  // ===== 昵称设置 =====

  onNicknameInput(e) {
    this.setData({ nicknameInput: e.detail.value })
  },

  /**
   * type="nickname" 输入框获取微信昵称回调
   */
  onNicknameChoose(e) {
    const nickname = e.detail.value
    if (nickname) {
      this.setData({ nicknameInput: nickname })
    }
  },

  async onNicknameConfirm() {
    const nickname = this.data.nicknameInput.trim()
    if (!nickname) {
      wx.showToast({ title: '请输入昵称', icon: 'none' })
      return
    }

    const result = await api.updateProfile({ nickname })
    if (result.success) {
      if (app.globalData.userInfo) {
        app.globalData.userInfo.nickname = nickname
      }
      this.setData({
        meName: nickname,
        meNameInitial: nickname[0],
        isSettingNickname: false,
        nicknameInput: ''
      })
      wx.showToast({ title: '昵称设置成功', icon: 'success' })
    } else {
      wx.showToast({ title: result.error || '设置失败', icon: 'none' })
    }
  },

  /**
   * 修改昵称（已设置过的情况下）
   */
  onChangeNickname() {
    this.setData({
      isSettingNickname: true,
      nicknameInput: this.data.meName === '我' ? '' : this.data.meName
    })
  },

  /**
   * 选择头像回调（open-type="chooseAvatar"）
   */
  async onChooseAvatar(e) {
    const avatarUrl = e.detail.avatarUrl
    if (!avatarUrl) return
    // 临时路径，上传到云存储后持久化
    this.setData({ meAvatarUrl: avatarUrl })
    // 上传到云存储
    try {
      const ext = avatarUrl.split('.').pop() || 'png'
      const cloudPath = `avatars/${app.globalData.openid}_${Date.now()}.${ext}`
      const uploadRes = await wx.cloud.uploadFile({
        cloudPath,
        filePath: avatarUrl
      })
      if (uploadRes.fileID) {
        await api.updateProfile({ avatar_url: uploadRes.fileID })
        if (app.globalData.userInfo) {
          app.globalData.userInfo.avatar_url = uploadRes.fileID
        }
      }
    } catch (err) {
      console.warn('[avatar upload]', err.message)
      // 上传失败不影响本地显示
    }
  },

  // ===== 退出登录 =====

  onLogout() {
    wx.showModal({
      title: '退出登录',
      content: '退出后下次打开会自动重新登录，确定退出吗？',
      success: (res) => {
        if (res.confirm) {
          app.globalData.openid = ''
          app.globalData.userInfo = null
          app.globalData.currentGroupId = null
          app.globalData.currentGroup = null
          app.globalData.pendingInvite = null
          this.setData({
            isLoggedIn: false,
            isSettingNickname: false,
            showJoinModal: false
          })
          wx.showToast({ title: '已退出', icon: 'success' })
        }
      }
    })
  },

  // ===== 邀请同伴（微信分享卡片） =====

  onInvitePartner() {
    // 触发微信分享，不再使用伪造 URL
    // onShareAppMessage 已配置，button open-type="share" 会自动调用
  },

  // 页面分享配置
  onShareAppMessage() {
    const groupId = app.globalData.currentGroupId || ''
    const meName = this.data.meName || '我'
    return {
      title: `${meName} 邀请你加入 时间同步 圈子`,
      path: `/pages/index/index?groupId=${groupId}&inviter=${app.globalData.openid}`,
      desc: '一起同步彼此的时间安排'
    }
  },

  // ===== 原有功能 =====

  onTimezoneSetting() {
    const keys = Object.keys(TIMEZONE_LABELS)
    wx.showActionSheet({
      itemList: Object.values(TIMEZONE_LABELS),
      success: async (res) => {
        const tz = keys[res.tapIndex]
        this.setData({ meTimezone: tz, meTimezoneLabel: TIMEZONE_LABELS[tz] })
        // 持久化时区设置
        await api.updateProfile({ timezone: tz })
        if (app.globalData.userInfo) {
          app.globalData.userInfo.timezone = tz
        }
        wx.showToast({ title: '时区已更新', icon: 'success' })
      }
    })
  },

  onCategoryManage() {
    wx.navigateTo({ url: '/pages/categories/categories' })
  },

  async onTemplateManage() {
    const templates = await api.getTemplates()
    if (templates.length === 0) {
      wx.showToast({ title: '暂无模板，添加日程时可保存', icon: 'none' })
      return
    }
    const itemList = templates.map(t => t.title + '（' + t.start_time + '-' + t.end_time + '）')
    itemList.push('取消')
    wx.showActionSheet({
      itemList,
      success: async (res) => {
        if (res.tapIndex < templates.length) {
          const tpl = templates[res.tapIndex]
          wx.showModal({
            title: '删除模板',
            content: `确定删除模板「${tpl.title}」吗？`,
            success: async (modalRes) => {
              if (modalRes.confirm) {
                await api.deleteTemplate(tpl._id)
                const newList = await api.getTemplates()
                this.setData({ templateCount: newList.length })
                wx.showToast({ title: '已删除', icon: 'success' })
              }
            }
          })
        }
      }
    })
  },

  onNotificationSetting() {
    wx.showActionSheet({
      itemList: ['开', '仅提醒同频时段', '关'],
      success: (res) => {
        const texts = ['开', '仅提醒同频时段', '关']
        this.setData({ remindText: texts[res.tapIndex] })
      }
    })
  },

  onAbout() {
    wx.showModal({
      title: '时间同步',
      content: '版本 1.0.0\n双人时间轴同步工具\n\n让彼此的时间温柔相遇 💕',
      showCancel: false
    })
  }
})
