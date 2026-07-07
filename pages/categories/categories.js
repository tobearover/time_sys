// pages/categories/categories.js - 分类与颜色管理
const catModule = require('../../utils/categories')

Page({
  data: {
    headerOffset: 10,
    categories: [],
    colorPalette: catModule.COLOR_PALETTE,

    // 编辑弹窗
    showEditModal: false,
    editingIndex: -1,
    editingKey: '',
    editingLabel: '',
    editingColor: '',
    editingIsDefault: true,

    // 添加弹窗
    showAddModal: false,
    newLabel: '',
    newColor: '#E8E0D8'
  },

  onLoad() {
    const sysInfo = wx.getSystemInfoSync()
    this.setData({ headerOffset: 10 })
  },

  onShow() {
    this.loadCategories()
  },

  loadCategories() {
    const categories = catModule.getCategoriesWithOverrides()
    this.setData({ categories })
  },

  onBack() {
    wx.navigateBack()
  },

  // ===== 编辑弹窗 =====

  onEditCategory(e) {
    const index = e.currentTarget.dataset.index
    const cat = this.data.categories[index]
    this.setData({
      showEditModal: true,
      editingIndex: index,
      editingKey: cat.key,
      editingLabel: cat.label,
      editingColor: cat.color,
      editingIsDefault: cat.isDefault
    })
  },

  onCloseEdit() {
    this.setData({ showEditModal: false })
  },

  onSelectColor(e) {
    this.setData({ editingColor: e.currentTarget.dataset.color })
  },

  onEditLabelInput(e) {
    this.setData({ editingLabel: e.detail.value })
  },

  onSaveEdit() {
    const { editingKey, editingColor, editingLabel, editingIsDefault } = this.data

    // 更新颜色
    catModule.updateCategoryColor(editingKey, editingColor)

    // 更新名称（仅自定义分类）
    if (!editingIsDefault && editingLabel.trim()) {
      catModule.updateCustomCategoryLabel(editingKey, editingLabel.trim())
    }

    this.setData({ showEditModal: false })
    this.loadCategories()
    wx.showToast({ title: '已保存', icon: 'success' })
  },

  onDeleteCategory() {
    const { editingKey } = this.data
    wx.showModal({
      title: '删除分类',
      content: '确定要删除这个分类吗？已有任务不受影响。',
      success: (res) => {
        if (res.confirm) {
          catModule.removeCustomCategory(editingKey)
          this.setData({ showEditModal: false })
          this.loadCategories()
          wx.showToast({ title: '已删除', icon: 'success' })
        }
      }
    })
  },

  // ===== 添加弹窗 =====

  onAddCategory() {
    this.setData({
      showAddModal: true,
      newLabel: '',
      newColor: '#E8E0D8'
    })
  },

  onCloseAdd() {
    this.setData({ showAddModal: false })
  },

  onNewLabelInput(e) {
    this.setData({ newLabel: e.detail.value })
  },

  onSelectNewColor(e) {
    this.setData({ newColor: e.currentTarget.dataset.color })
  },

  onSaveAdd() {
    const { newLabel, newColor } = this.data
    if (!newLabel.trim()) {
      wx.showToast({ title: '请输入分类名称', icon: 'none' })
      return
    }

    // 检查重名
    const all = catModule.getCategoriesWithOverrides()
    if (all.find(c => c.label === newLabel.trim())) {
      wx.showToast({ title: '分类名已存在', icon: 'none' })
      return
    }

    catModule.addCustomCategory(newLabel.trim(), newColor)
    this.setData({ showAddModal: false })
    this.loadCategories()
    wx.showToast({ title: '已添加', icon: 'success' })
  }
})
