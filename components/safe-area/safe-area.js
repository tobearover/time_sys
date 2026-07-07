// SafeArea 组件：统一管理状态栏/底部安全区
// 顶部使用 statusBarHeight 作为安全距离，简洁统一
Component({
  properties: {
    top: { type: Boolean, value: true },
    bottom: { type: Boolean, value: false },
    statusBarHeight: { type: Number, value: 44 }
  },
  data: {
    safeTop: 0
  },
  lifetimes: {
    attached() {
      this.calcSafeArea()
    }
  },
  methods: {
    calcSafeArea() {
      try {
        const sys = wx.getSystemInfoSync()
        const safeTop = sys.statusBarHeight || 44
        this.setData({
          safeTop: safeTop,
          statusBarHeight: sys.statusBarHeight || 44
        })
        this.triggerEvent('safeareaready', {
          safeTop,
          statusBarHeight: sys.statusBarHeight || 44
        })
      } catch (e) {
        this.setData({ safeTop: 44 })
      }
    }
  }
})
