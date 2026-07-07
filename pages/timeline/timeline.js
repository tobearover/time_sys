const app = getApp()
const api = require('../../utils/api')

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const HOUR_HEIGHT = 72
const TIMELINE_TOTAL_HEIGHT = 24 * HOUR_HEIGHT

Page({
  data: {
    HOUR_HEIGHT,
    timelineTotalHeight: TIMELINE_TOTAL_HEIGHT,
    statusBarHeight: 44,
    headerOffset: 10,
    scrollTop: 0,

    year: 2026,
    month: 4,
    day: 22,
    currentDate: '',
    currentWeekday: '',
    weekDays: [],

    viewMode: 'both',

    hasPartner: false,
    meName: '我',
    partnerName: '',
    myTimezone: '',
    partnerTimezone: '',
    userInitials: { me: '我', partner: '' },

    myTasks: [],
    partnerTasks: [],
    totalEvents: 0,

    nowLineTop: -1,
    timeMarks: []
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync()
    this.setData({ statusBarHeight: sysInfo.statusBarHeight || 44 })
    this.initTimeMarks()
    this.loadCurrentDate()
    this.loadWeekDays()
    this.loadData()
    this.calcNowLine()
    this.startTimer()
  },

  onShow() {
    // 从日历页跳转时，切换到目标日期
    const jumpDate = app.globalData.pendingJumpDate
    if (jumpDate) {
      app.globalData.pendingJumpDate = null
      const d = new Date(jumpDate + 'T00:00:00')
      this.setData({
        currentDate: jumpDate,
        year: d.getFullYear(),
        month: d.getMonth() + 1,
        day: d.getDate(),
        currentWeekday: WEEKDAYS[d.getDay()]
      })
      this.loadWeekDays(jumpDate)
    }
    // 立即加载数据（loginReady 时有数据，否则空状态）
    this.loadData()
    this.calcNowLine()
    // 登录未完成时注册回调，完成后刷新
    if (!app.globalData.loginReady) {
      app.registerOnLoginReady(() => {
        this.loadData()
        this.calcNowLine()
      })
    }
  },

  initTimeMarks() {
    const marks = Array.from({ length: 25 }, (_, i) => i)
    this.setData({ timeMarks: marks })
  },

  loadCurrentDate() {
    const now = new Date()
    const dateStr = api.getTodayStr()
    const [y, m, d] = dateStr.split('-').map(Number)
    this.setData({
      year: y, month: m, day: d,
      currentDate: dateStr,
      currentWeekday: WEEKDAYS[now.getDay()]
    })
  },

  loadWeekDays(targetDateStr) {
    const target = targetDateStr
      ? new Date(targetDateStr + 'T00:00:00')
      : (this.data.currentDate
        ? new Date(this.data.currentDate + 'T00:00:00')
        : new Date())
    const weekStart = new Date(target)
    weekStart.setDate(target.getDate() - target.getDay())
    const weekDays = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart)
      d.setDate(weekStart.getDate() + i)
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      weekDays.push({
        date: dateStr,
        day: d.getDate(),
        weekLabel: ['日', '一', '二', '三', '四', '五', '六'][i],
        hasEvent: false
      })
    }
    this.setData({ weekDays })
  },

  async loadData(dateOverride) {
    const date = dateOverride || this.data.currentDate
    const groupId = app.globalData.currentGroupId || ''
    const myOpenid = app.globalData.openid || ''

    // 无圈子时直接显示空状态，不调用云函数
    if (!groupId) {
      this.setData({
        myTasks: [], partnerTasks: [], totalEvents: 0,
        hasPartner: false, meName: '我', partnerName: ''
      })
      return
    }

    const result = await api.getMockTimeline(groupId, date, myOpenid)

    const calcPosition = (task) => {
      const [sh, sm] = (task.start_time || '00:00').split(':').map(Number)
      const [eh, em] = (task.end_time || '00:00').split(':').map(Number)
      const startMin = sh * 60 + sm
      let endMin = eh * 60 + em
      if (endMin <= startMin) endMin += 24 * 60
      const top = (startMin / 60) * HOUR_HEIGHT
      const height = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 56)
      return { ...task, top, height }
    }

    const myTasks = (result.myTasks || []).map(calcPosition)
    const partnerTasks = (result.partnerTasks || []).map(calcPosition)

    // 获取用户昵称（当云函数未返回时，从 globalData 读取）
    const meName = result.myName || (app.globalData.userInfo && app.globalData.userInfo.nickname) || '我'
    const partnerName = result.partnerName || ''

    this.setData({
      myTasks,
      partnerTasks,
      totalEvents: myTasks.length + partnerTasks.length,
      hasPartner: result.hasPartner,
      meName,
      partnerName,
      partnerTimezone: result.partnerTimezone || '',
      myTimezone: result.myTimezone || '',
      userInitials: {
        me: meName[0],
        partner: partnerName ? partnerName[0] : ''
      }
    })

    this.scrollToFirstEvent(myTasks, partnerTasks)
  },

  scrollToFirstEvent(myTasks, partnerTasks) {
    let firstTop = 0
    if (myTasks.length > 0) firstTop = myTasks[0].top
    if (partnerTasks.length > 0 && (firstTop === 0 || partnerTasks[0].top < firstTop)) {
      firstTop = partnerTasks[0].top
    }
    this.setData({ scrollTop: Math.max(0, firstTop - 40) })
  },

  calcNowLine() {
    if (api.getTodayStr() === this.data.currentDate) {
      const h = new Date().getHours()
      const m = new Date().getMinutes()
      const topH = h + m / 60
      if (topH >= 0 && topH <= 24) {
        this.setData({ nowLineTop: topH * HOUR_HEIGHT })
        return
      }
    }
    this.setData({ nowLineTop: -1 })
  },

  startTimer() {
    this._timer = setInterval(() => this.calcNowLine(), 30000)
  },

  onUnload() {
    if (this._timer) clearInterval(this._timer)
  },

  switchView(e) {
    this.setData({ viewMode: e.currentTarget.dataset.mode })
  },

  onWeekSelect(e) {
    const date = e.detail.date
    const d = new Date(date)
    this.setData({
      currentDate: date,
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
      currentWeekday: WEEKDAYS[d.getDay()],
      scrollTop: 0
    })
    this.loadData(date)
    this.calcNowLine()
  },

  onAddTask() {
    wx.navigateTo({
      url: `/pages/addTask/addTask?groupId=${app.globalData.currentGroupId || ''}&date=${this.data.currentDate}`
    })
  },

  onEditTask(e) {
    const taskId = e.detail.taskId
    wx.navigateTo({
      url: `/pages/addTask/addTask?groupId=${app.globalData.currentGroupId || ''}&taskId=${taskId}&date=${this.data.currentDate}`
    })
  }
})
