// pages/calendar/calendar.js - 日历页（云开发对接版）
const app = getApp()
const api = require('../../utils/api')

Page({
  data: {
    year: 2026,
    month: 4,
    monthTitle: '2026年4月',
    weekHeaders: ['一','二','三','四','五','六','日'],
    days: [],
    selectedDate: ''
  },

  onLoad() {
    const now = new Date()
    this.setData({
      year: now.getFullYear(),
      month: now.getMonth() + 1
    })
    this.buildCalendar()
  },

  onShow() {
    this.buildCalendar()
    if (!app.globalData.loginReady) {
      app.registerOnLoginReady(() => { this.buildCalendar() })
    }
  },

  async buildCalendar() {
    const { year, month } = this.data
    const todayStr = this.formatDate(new Date())
    const firstDay = new Date(year, month - 1, 1)
    const firstDayOfWeek = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1
    const daysInMonth = new Date(year, month, 0).getDate()

    const groupId = app.globalData.currentGroupId || ''
    const myOpenid = app.globalData.openid || ''

    // 使用 api.getMonthTasks 替代直接访问 mock.MOCK_TASKS
    const taskData = await api.getMonthTasks(groupId, year, month, myOpenid)

    // 检查某天是否有任务
    const getEventsForDate = (dateStr) => {
      return taskData[dateStr] || []
    }

    // 上月补齐
    const prevMonth = month === 1 ? 12 : month - 1
    const prevYear = month === 1 ? year - 1 : year
    const prevDaysCount = new Date(prevYear, prevMonth, 0).getDate()

    const days = []
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const d = prevDaysCount - i
      const ds = this.dateStr(prevYear, prevMonth, d)
      const events = getEventsForDate(ds)
      const hasEvent = events.length > 0
      const dots = hasEvent ? ['#C4956A','#A67C52'] : []
      days.push({ day: d, date: ds, isCurrentMonth: false, isToday: ds === todayStr, dots, hasEvent })
    }

    // 当月
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = this.dateStr(year, month, d)
      const events = getEventsForDate(ds)
      const hasEvent = events.length > 0
      const dots = hasEvent ? ['#C4956A','#A67C52'] : []
      days.push({ day: d, date: ds, isCurrentMonth: true, isToday: ds === todayStr, dots, hasEvent })
    }

    // 下月补齐
    const totalCells = Math.ceil(days.length / 7) * 7
    const nextMonth = month === 12 ? 1 : month + 1
    const nextYear = month === 12 ? year + 1 : year
    let nd = 1
    while (days.length < totalCells) {
      const ds = this.dateStr(nextYear, nextMonth, nd)
      days.push({ day: nd, date: ds, isCurrentMonth: false, isToday: false, dots: [], hasEvent: false })
      nd++
    }

    this.setData({
      days,
      monthTitle: `${year}年${month}月`
    })
  },

  dateStr(y, m, d) {
    return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`
  },

  formatDate(d) {
    return this.dateStr(d.getFullYear(), d.getMonth() + 1, d.getDate())
  },

  onPrevMonth() {
    let { year, month } = this.data
    if (month === 1) { month = 12; year-- }
    else { month-- }
    this.setData({ year, month })
    this.buildCalendar()
  },

  onNextMonth() {
    let { year, month } = this.data
    if (month === 12) { month = 1; year++ }
    else { month++ }
    this.setData({ year, month })
    this.buildCalendar()
  },

  onDayTap(e) {
    const date = e.currentTarget.dataset.date
    const d = new Date(date + 'T00:00:00')
    this.setData({ selectedDate: date })
    app.globalData.pendingJumpDate = date
    wx.switchTab({ url: '/pages/timeline/timeline' })
  }
})
