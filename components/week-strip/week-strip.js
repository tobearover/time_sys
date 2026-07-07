// WeekStrip 周视图组件
Component({
  properties: {
    days: {
      type: Array,
      value: []
    },
    currentDate: {
      type: String,
      value: ''
    }
  },

  methods: {
    onSelect(e) {
      const date = e.currentTarget.dataset.date
      this.triggerEvent('select', { date })
    }
  }
})
