/**
 * utils/categories.js — 分类与颜色统一配置
 * ★ 单一数据源：所有页面从此处读取分类定义
 * 
 * 用法：
 *   const CATEGORIES = require('./categories').CATEGORIES
 *   const getCategoryByKey = require('./categories').getCategoryByKey
 */

// 默认分类（不可删除，可改颜色）
const DEFAULT_CATEGORIES = [
  { key: 'work',  label: '工作', color: '#C5D5E4', icon: '💼' },
  { key: 'study', label: '学习', color: '#D4C5E8', icon: '📚' },
  { key: 'life',  label: '生活', color: '#E8C5D4', icon: '🏠' },
  { key: 'sport', label: '运动', color: '#E8B4A0', icon: '🏃' },
  { key: 'meal',  label: '用餐', color: '#F5DEB3', icon: '🍽' },
  { key: 'rest',  label: '休息', color: '#B8D4E8', icon: '💤' },
  { key: 'other', label: '其他', color: '#E8E0D8', icon: '📌' },
]

// 预设调色板（供用户选择颜色）
const COLOR_PALETTE = [
  '#E8B4A0', '#F5DEB3', '#D4C5E8', '#C5D5E4',
  '#E8C5D4', '#B8D4E8', '#E8E0D8', '#D5E8D4',
  '#FCE8E3', '#FDF2D8', '#E8E2F8', '#D6E8F7',
  '#FDE8F0', '#DFE5F5', '#F0EDE8', '#D8F0E8',
]

// 存储 key
const STORAGE_KEY = 'timesync_custom_categories'

/**
 * 获取完整分类列表（默认 + 用户自定义）
 * @returns {Array} [{ key, label, color, icon, isDefault }]
 */
function getCategories() {
  const custom = wx.getStorageSync(STORAGE_KEY) || []
  return [
    ...DEFAULT_CATEGORIES.map(c => ({ ...c, isDefault: true })),
    ...custom.map(c => ({ ...c, isDefault: false }))
  ]
}

/**
 * 保存自定义分类列表（不含默认分类）
 */
function saveCustomCategories(customList) {
  wx.setStorageSync(STORAGE_KEY, customList)
}

/**
 * 保存用户修改的默认分类颜色覆盖
 */
const COLOR_OVERRIDE_KEY = 'timesync_color_overrides'

function getColorOverrides() {
  return wx.getStorageSync(COLOR_OVERRIDE_KEY) || {}
}

function saveColorOverrides(overrides) {
  wx.setStorageSync(COLOR_OVERRIDE_KEY, overrides)
}

/**
 * 获取带颜色覆盖的完整分类列表
 */
function getCategoriesWithOverrides() {
  const overrides = getColorOverrides()
  const custom = wx.getStorageSync(STORAGE_KEY) || []
  return [
    ...DEFAULT_CATEGORIES.map(c => ({
      ...c,
      isDefault: true,
      color: overrides[c.key] || c.color
    })),
    ...custom.map(c => ({ ...c, isDefault: false }))
  ]
}

/**
 * 通过 key 获取分类信息
 */
function getCategoryByKey(key) {
  const all = getCategoriesWithOverrides()
  return all.find(c => c.key === key) || { key: 'other', label: '其他', color: '#E8E0D8', icon: '📌' }
}

/**
 * 通过中文 label 获取 key
 */
function getKeyByLabel(label) {
  const all = getCategoriesWithOverrides()
  const found = all.find(c => c.label === label)
  return found ? found.key : 'other'
}

/**
 * 添加自定义分类
 */
function addCustomCategory(label, color) {
  const custom = wx.getStorageSync(STORAGE_KEY) || []
  // 生成 key：使用 label 的拼音首字母或直接用 label
  const key = 'custom_' + Date.now()
  custom.push({ key, label, color, icon: '📌' })
  wx.setStorageSync(STORAGE_KEY, custom)
  return key
}

/**
 * 删除自定义分类
 */
function removeCustomCategory(key) {
  let custom = wx.getStorageSync(STORAGE_KEY) || []
  custom = custom.filter(c => c.key !== key)
  wx.setStorageSync(STORAGE_KEY, custom)
}

/**
 * 更新分类颜色（默认分类用 override，自定义分类直接改）
 */
function updateCategoryColor(key, color) {
  const defaultKeys = DEFAULT_CATEGORIES.map(c => c.key)
  if (defaultKeys.includes(key)) {
    const overrides = getColorOverrides()
    overrides[key] = color
    saveColorOverrides(overrides)
  } else {
    const custom = wx.getStorageSync(STORAGE_KEY) || []
    const item = custom.find(c => c.key === key)
    if (item) {
      item.color = color
      wx.setStorageSync(STORAGE_KEY, custom)
    }
  }
}

/**
 * 更新自定义分类名称
 */
function updateCustomCategoryLabel(key, label) {
  const custom = wx.getStorageSync(STORAGE_KEY) || []
  const item = custom.find(c => c.key === key)
  if (item) {
    item.label = label
    wx.setStorageSync(STORAGE_KEY, custom)
  }
}

/**
 * 获取分类 label 映射（英文 key → 中文），供 tasks 页等使用
 */
function getLabelMap() {
  const all = getCategoriesWithOverrides()
  const map = {}
  all.forEach(c => { map[c.key] = c.label })
  return map
}

module.exports = {
  DEFAULT_CATEGORIES,
  COLOR_PALETTE,
  getCategories,
  getCategoriesWithOverrides,
  getCategoryByKey,
  getKeyByLabel,
  addCustomCategory,
  removeCustomCategory,
  updateCategoryColor,
  updateCustomCategoryLabel,
  getLabelMap,
  saveCustomCategories
}
