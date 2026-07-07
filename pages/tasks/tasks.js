// pages/tasks/tasks.js - 代办页面逻辑（云开发对接版）
const app = getApp()
const api = require('../../utils/api')
const catModule = require('../../utils/categories')

Page({
  data: {
    allTasks: [],
    filteredTasks: [],
    currentFilter: 'all',
    undoneCount: 0,
    loading: false,
    categoryList: [] // 从统一配置读取
  },

  onShow() {
    // 刷新分类列表
    this.setData({ categoryList: catModule.getCategoriesWithOverrides() })
    this.loadTasks()
    if (!app.globalData.loginReady) {
      app.registerOnLoginReady(() => { this.loadTasks() })
    }
  },

  async loadTasks() {
    this.setData({ loading: true })
    const groupId = app.globalData.currentGroupId || ''
    const today = this.formatDate(new Date())
    const myOpenid = app.globalData.openid || ''

    // 无圈子时显示空列表
    if (!groupId) {
      this.setData({ allTasks: [], filteredTasks: [], undoneCount: 0, loading: false })
      return
    }

    // 使用 api.getDayTasks 替代直接访问 mock.MOCK_TASKS
    const rawTasks = await api.getDayTasks(groupId, today, myOpenid)
    // 个人圈子内所有任务都是自己的；双人圈子内显示自己的+对方可见的
    const allTasks = rawTasks
      .filter(t => {
        // 自己的任务始终显示
        if (t.user_id === myOpenid) return true
        // 对方的任务仅显示 is_visible 的
        return t.is_visible !== false
      })
      .map(t => {
        const catInfo = catModule.getCategoryByKey(t.category)
        return {
          _id: t._id,
          title: t.title,
          icon: t.icon,
          category: t.category,
          categoryLabel: catInfo.label,
          color: t.color,
          is_done: t.is_done,
          is_joint: t.is_joint,
          note: t.note,
          start_time: t.start_time,
          end_time: t.end_time,
          subtasks: t.subtasks || [],
          doneSubCount: (t.subtasks || []).filter(st => st.done).length,
          subProgress: t.subtasks && t.subtasks.length > 0
            ? Math.round((t.subtasks.filter(st => st.done).length / t.subtasks.length) * 100)
            : 0,
          showSubtasks: false
        }
      })

    const undoneCount = allTasks.filter(t => !t.is_done).length

    this.setData({
      allTasks,
      undoneCount,
      loading: false
    })
    this.applyFilter()
  },

  formatDate(d) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  },

  onFilter(e) {
    this.setData({ currentFilter: e.currentTarget.dataset.type })
    this.applyFilter()
  },

  applyFilter() {
    const { allTasks, currentFilter } = this.data
    const filtered = currentFilter === 'all'
      ? allTasks
      : allTasks.filter(t => t.category === currentFilter)
    this.setData({ filteredTasks: filtered })
  },

  async onToggleDone(e) {
    const id = e.currentTarget.dataset.id
    const tasks = this.data.allTasks.map(t => {
      if (t._id === id) return { ...t, is_done: !t.is_done }
      return t
    })
    const undoneCount = tasks.filter(t => !t.is_done).length
    this.setData({ allTasks: tasks, undoneCount })
    this.applyFilter()

    // 同步到云端/mock
    const updatedTask = tasks.find(t => t._id === id)
    if (updatedTask) {
      const groupId = app.globalData.currentGroupId || ''
      const today = this.formatDate(new Date())
      await api.updateMockTask(groupId, today, id, { is_done: updatedTask.is_done })
    }
  },

  onTaskTap(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/addTask/addTask?groupId=${app.globalData.currentGroupId || ''}&taskId=${id}`
    })
  },

  // 展开/收起子任务列表
  onToggleSubtaskList(e) {
    const id = e.currentTarget.dataset.id
    const allTasks = this.data.allTasks.map(t => {
      if (t._id === id) return { ...t, showSubtasks: !t.showSubtasks }
      return t
    })
    this.setData({ allTasks })
    this.applyFilter()
  },

  // 切换子任务完成状态
  async onToggleSubtaskDone(e) {
    const { id, sidx } = e.currentTarget.dataset
    const allTasks = this.data.allTasks.map(t => {
      if (t._id === id) {
        const subtasks = [...t.subtasks]
        subtasks[sidx] = { ...subtasks[sidx], done: !subtasks[sidx].done }
        const doneSubCount = subtasks.filter(st => st.done).length
        const subProgress = subtasks.length > 0 ? Math.round((doneSubCount / subtasks.length) * 100) : 0
        return { ...t, subtasks, doneSubCount, subProgress }
      }
      return t
    })
    const undoneCount = allTasks.filter(t => !t.is_done).length
    this.setData({ allTasks, undoneCount })
    this.applyFilter()

    // 同步到云端/mock
    const updatedTask = allTasks.find(t => t._id === id)
    if (updatedTask) {
      const groupId = app.globalData.currentGroupId || ''
      const today = this.formatDate(new Date())
      await api.updateMockTask(groupId, today, id, { subtasks: updatedTask.subtasks })
    }
  },

  onAddTask() {
    const today = this.formatDate(new Date())
    wx.navigateTo({
      url: `/pages/addTask/addTask?groupId=${app.globalData.currentGroupId || ''}&date=${today}`
    })
  }
})
