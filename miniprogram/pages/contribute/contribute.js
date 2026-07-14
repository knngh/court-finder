// pages/contribute/contribute.js
const courts = require('../../utils/courts.js')
const storage = require('../../utils/storage.js')

Page({
  data: {
    sportTypes: courts.getSportTypes(),
    cities: courts.getCities(),
    form: {
      name: '', type: '', free: true, price: '', hours: '',
      city: '', address: '', lat: null, lng: null,
      indoor: false, hasLight: false, review: ''
    },
    mapMarker: [],
    submitting: false,
    showSuccess: false,
    canSubmit: false
  },

  checkCanSubmit() {
    const f = this.data.form
    const ok = f.name.trim() && f.type && f.city && f.lat && f.lng
    this.setData({ canSubmit: ok })
  },

  onFieldChange(e) {
    const { field, value } = e.currentTarget.dataset
    const val = value !== undefined ? value : e.detail.value
    this.setData({ [`form.${field}`]: val })
    this.checkCanSubmit()
  },

  onSelectType(e) {
    const type = e.currentTarget.dataset.type
    this.setData({ 'form.type': this.data.form.type === type ? '' : type })
    this.checkCanSubmit()
  },

  onToggleFree(e) {
    this.setData({ 'form.free': e.currentTarget.dataset.free })
  },

  onToggleOption(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`form.${field}`]: !this.data.form[field] })
  },

  onChooseLocation() {
    const that = this
    wx.chooseLocation({
      success(res) {
        that.setData({
          'form.lat': res.latitude,
          'form.lng': res.longitude,
          'form.address': res.address || res.name || '',
          mapMarker: [{
            id: 1, latitude: res.latitude, longitude: res.longitude,
            iconPath: '/images/marker-free.png', width: 40, height: 48,
            callout: { content: res.name || '球场位置', display: 'ALWAYS',
              color: '#333', bgColor: '#fff', borderRadius: 8, padding: 8, fontSize: 14 }
          }]
        })
        that.checkCanSubmit()
      },
      fail(err) {
        if (err.errMsg.indexOf('cancel') === -1) {
          wx.showToast({ title: '选点失败，请重试', icon: 'none' })
        }
      }
    })
  },

  onSubmit() {
    const f = this.data.form
    if (!f.name.trim()) { wx.showToast({ title: '请输入球场名称', icon: 'none' }); return }
    if (!f.type) { wx.showToast({ title: '请选择运动类型', icon: 'none' }); return }
    if (!f.city) { wx.showToast({ title: '请选择所在城市', icon: 'none' }); return }
    if (!f.lat || !f.lng) { wx.showToast({ title: '请在地图上标注位置', icon: 'none' }); return }

    this.setData({ submitting: true })

    const names = { basketball: '篮球', football: '足球', badminton: '羽毛球', tennis: '网球' }

    courts.syncAddCourt({
      name: f.name.trim(), type: f.type,
      typeName: names[f.type] || '其他',
      free: f.free, price: f.free ? '免费' : (f.price || '收费'),
      feeDesc: f.free ? '免费' : (f.price || '收费'),
      hours: f.hours || '未知', city: f.city, district: '',
      address: f.address || '', lat: f.lat, lng: f.lng,
      indoor: f.indoor, hasLight: f.hasLight, review: f.review || '',
      rating: 5.0, status: 'pending',
      tags: [f.indoor ? '室内' : '室外', f.hasLight ? '灯光' : '', 'UGC贡献'].filter(Boolean)
    })

    // 记录贡献到 storage
    storage.incrStat('contributions')

    setTimeout(() => {
      this.setData({ submitting: false, showSuccess: true })
    }, 800)
  },

  resetForm() {
    this.setData({
      showSuccess: false,
      form: { name: '', type: '', free: true, price: '', hours: '',
        city: '', address: '', lat: null, lng: null, indoor: false, hasLight: false, review: '' },
      mapMarker: [], canSubmit: false
    })
  },

  goBack() {
    // 置脏首页，使其回到前台时重新加载（含新提交的 UGC 球场）
    getApp().globalData.homeDirty = true
    wx.switchTab({ url: '/pages/index/index' })
  }
})
