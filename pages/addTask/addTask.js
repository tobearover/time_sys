// pages/addTask/addTask.js - 添加/编辑日程（云开发对接版）
const app = getApp()
const api = require('../../utils/api')
const catModule = require('../../utils/categories')

Page({
  data: {
    groupId: '',
    taskId: '',
    isEdit: false,
    statusBarHeight: 44,
    headerOffset: 0,
    title: '',
    icon: '📌',
    startDate: '',
    startTime: '08:00',
    endDate: '',
    endTime: '09:00',
    selectedCategory: 'other',
    categoryList: [],
    note: '',
    isVisible: true,
    saveAsTemplate: false,
    loading: false,
    subtasks: [],
    newSubtask: '',
    subtasksDone: 0,
    templates: []
  },

  onLoad(options) {
    const { groupId, taskId, date } = options
    const today = api.getTodayStr()
    const sysInfo = wx.getSystemInfoSync()

    this.setData({
      statusBarHeight: sysInfo.statusBarHeight || 44,
      groupId: groupId || '',
      taskId: taskId || '',
      isEdit: !!taskId,
      startDate: date || today,
      endDate: date || today
    })

    this.setData({ headerOffset: 10 })

    // 加载分类列表
    this.setData({ categoryList: catModule.getCategoriesWithOverrides() })

    if (taskId) {
      this.loadTask(taskId)
    }

    wx.setNavigationBarTitle({
      title: taskId ? '编辑日程' : '添加日程'
    })

    // 加载模板列表（新增模式）
    if (!taskId) {
      this.loadTemplates()
    }
  },

  // 加载已有任务（编辑模式）
  async loadTask(taskId) {
    const task = await api.getTask(taskId)
    if (!task) return

    this.setData({
      title: task.title || '',
      icon: task.icon || '📌',
      startTime: task.start_time || '08:00',
      endTime: task.end_time || '09:00',
      selectedCategory: task.category || 'other',
      note: task.note || '',
      isVisible: task.is_visible !== false,
      subtasks: task.subtasks || [],
      subtasksDone: (task.subtasks || []).filter(st => st.done).length
    })
  },

  // 加载模板列表
  async loadTemplates() {
    const list = await api.getTemplates()
    this.setData({ templates: list })
  },

  // 使用模板
  onUseTemplate() {
    const { templates } = this.data
    if (!templates || templates.length === 0) {
      wx.showToast({ title: '暂无模板', icon: 'none' })
      return
    }
    const itemList = templates.map(t => t.title + '（' + t.start_time + '-' + t.end_time + '）')
    itemList.push('取消')
    wx.showActionSheet({
      itemList,
      success: (res) => {
        if (res.tapIndex < templates.length) {
          const tpl = templates[res.tapIndex]
          this.setData({
            title: tpl.title || '',
            startTime: tpl.start_time || '08:00',
            endTime: tpl.end_time || '09:00',
            selectedCategory: tpl.category || 'other',
            note: tpl.note || '',
            isVisible: tpl.is_visible !== false,
            subtasks: (tpl.subtasks || []).map(s => ({ title: s.title, done: false })),
            subtasksDone: 0
          })
          // 刷新分类列表（高亮可能变了）
          this.setData({ categoryList: catModule.getCategoriesWithOverrides() })
          wx.showToast({ title: '已应用模板', icon: 'success' })
        }
      }
    })
  },

  // 分类选择
  onSelectCategory(e) {
    this.setData({ selectedCategory: e.currentTarget.dataset.key })
  },

  // 输入
  onTitleInput(e) { this.setData({ title: e.detail.value }) },
  onNoteInput(e) { this.setData({ note: e.detail.value }) },

  // 时间
  onStartTimeChange(e) { this.setData({ startTime: e.detail.value }) },
  onEndTimeChange(e) { this.setData({ endTime: e.detail.value }) },

  // 开关
  onVisibilityChange(e) { this.setData({ isVisible: e.detail.value }) },
  onSaveTemplateChange(e) { this.setData({ saveAsTemplate: e.detail.value }) },

  // 子任务输入
  onSubtaskInput(e) { this.setData({ newSubtask: e.detail.value }) },

  // 添加子任务
  onAddSubtask() {
    const { newSubtask, subtasks } = this.data
    const title = newSubtask.trim()
    if (!title) return
    if (subtasks.length >= 10) {
      wx.showToast({ title: '最多10个子任务', icon: 'none' })
      return
    }
    const updated = [...subtasks, { title, done: false }]
    this.setData({
      subtasks: updated,
      newSubtask: '',
      subtasksDone: updated.filter(st => st.done).length
    })
  },

  // 切换子任务完成状态
  onToggleSubtask(e) {
    const idx = e.currentTarget.dataset.idx
    const subtasks = [...this.data.subtasks]
    subtasks[idx] = { ...subtasks[idx], done: !subtasks[idx].done }
    this.setData({
      subtasks,
      subtasksDone: subtasks.filter(st => st.done).length
    })
  },

  // 删除子任务
  onDeleteSubtask(e) {
    const idx = e.currentTarget.dataset.idx
    const subtasks = [...this.data.subtasks]
    subtasks.splice(idx, 1)
    this.setData({
      subtasks,
      subtasksDone: subtasks.filter(st => st.done).length
    })
  },

  // 保存
  async onSave() {
    const { groupId, title, startTime, endTime, startDate, note, isVisible, isEdit, taskId, selectedCategory, subtasks, saveAsTemplate } = this.data

    if (!title.trim()) {
      wx.showToast({ title: '请输入活动名称', icon: 'none' })
      return
    }

    const startMin = parseInt(startTime.split(':')[0]) * 60 + parseInt(startTime.split(':')[1])
    const endMin = parseInt(endTime.split(':')[0]) * 60 + parseInt(endTime.split(':')[1])
    if (endMin <= startMin) {
      wx.showToast({ title: '结束时间必须晚于开始时间', icon: 'none' })
      return
    }

    this.setData({ loading: true })

    const myOpenid = app.globalData.openid || ''

    // 从统一配置获取分类信息
    const catInfo = catModule.getCategoryByKey(selectedCategory)
    const category = catInfo.key
    const color = catInfo.color

    try {
      if (isEdit) {
        await api.updateMockTask(groupId, startDate, taskId, {
          title,
          start_time: startTime,
          end_time: endTime,
          note,
          is_visible: isVisible,
          category,
          color,
          subtasks
        })
      } else {
        const result = await api.addMockTask(groupId, startDate, {
          title,
          icon: '📌',
          category,
          color,
          is_done: false,
          start_time: startTime,
          end_time: endTime,
          note,
          is_visible: isVisible,
          subtasks
        }, myOpenid)

        // 如果云函数返回了新的 groupId（首次添加任务自动创建圈子），更新 globalData
        if (result && result.groupId && !app.globalData.currentGroupId) {
          app.globalData.currentGroupId = result.groupId
          console.log('[addTask] 更新 currentGroupId:', result.groupId)
        }
      }

      // 保存为模板
      if (saveAsTemplate) {
        await api.saveTemplate({
          title,
          category,
          color,
          start_time: startTime,
          end_time: endTime,
          note,
          subtasks,
          is_visible: isVisible
        })
      }

      this.setData({ loading: false })
      wx.showToast({ title: isEdit ? '已更新' : '已添加', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 800)
    } catch (err) {
      this.setData({ loading: false })
      wx.showToast({ title: '保存失败', icon: 'none' })
      console.error('[addTask] 保存失败:', err)
    }
  },

  onCancel() {
    wx.navigateBack()
  },

  onDelete() {
    const { groupId, startDate, taskId } = this.data
    wx.showModal({
      title: '删除日程',
      content: '确定要删除这个日程吗？',
      success: async (res) => {
        if (res.confirm) {
          await api.deleteMockTask(groupId, startDate, taskId)
          wx.showToast({ title: '已删除', icon: 'success' })
          setTimeout(() => wx.navigateBack(), 800)
        }
      }
    })
  }
})
