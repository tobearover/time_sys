// TaskCard 日程卡片组件
Component({
  properties: {
    title: { type: String, value: '' },
    icon: { type: String, value: '📌' },
    startTime: { type: String, value: '00:00' },
    endTime: { type: String, value: '01:00' },
    note: { type: String, value: '' },
    bgColor: { type: String, value: '#F5F0EA' },
    top: { type: Number, value: 0 },
    height: { type: Number, value: 72 },
    taskId: { type: String, value: '' }
  },

  methods: {
    onTap() {
      this.triggerEvent('tap', { taskId: this.properties.taskId })
    }
  }
})
