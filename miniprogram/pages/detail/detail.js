// pages/detail/detail.js
const courts = require('../../utils/courts.js')
const storage = require('../../utils/storage.js')
const courtStatus = require('../../utils/courtStatus.js')

Page({
  data: {
    court: null,
    markers: [],
    courtImage: '',
    isFavorited: false,
    loadFailed: false,
    iconClass: 'other',
    iconLetter: '球',
    statusSummary: null,
    showStatusReport: false,
    statusSubmitting: false,
    selectedLiveStatus: 'open',
    selectedCrowdLevel: 'moderate',
    selectedLightsOn: 'unknown',
    liveStatusOptions: [
      { key: 'open', text: '可打' },
      { key: 'closed', text: '不可打' },
      { key: 'unknown', text: '不确定' }
    ],
    crowdLevelOptions: [
      { key: 'quiet', text: '人少' },
      { key: 'moderate', text: '适中' },
      { key: 'busy', text: '人多' },
      { key: 'unknown', text: '不确定' }
    ],
    lightOptions: [
      { key: 'on', text: '已开' },
      { key: 'off', text: '未开' },
      { key: 'unknown', text: '不确定' }
    ],
    checkinCount: 0,
    reviews: [],
    showReview: false,
    reviewRating: 0,
    reviewText: '',
    // 预计算评分星星
    starList: []
  },

  onLoad(options) {
    const id = String(options.id)
    const court = courts.getCourtById(id)

    if (court) {
      // 计算星星列表
      const rating = court.rating || 0
      const starList = []
      for (let i = 1; i <= 5; i++) {
        if (rating >= i) {
          starList.push('full')
        } else if (rating >= i - 0.5) {
          starList.push('half')
        } else {
          starList.push('empty')
        }
      }

      // 使用共享工具函数获取图标和 Marker 路径
      const iconInfo = courts.getSportIcon(court.type)
      const markerPath = courts.getMarkerPath(court.type, court.free)

      // 计算距用户距离（优先用首页已定位的坐标）
      let distanceText = '未知'
      const ul = getApp().globalData.userLocation
      if (ul && ul.lat && ul.lng) {
        const dist = courts.calcDistance(ul.lat, ul.lng, court.lat, court.lng)
        distanceText = courts.formatDistance(dist)
      }

      this.setData({
        court: Object.assign({}, court, { distanceText }),
        statusSummary: courtStatus.buildCourtStatusSummary(court),
        courtImage: courts.getCourtImage(court),
        starList: starList,
        iconClass: iconInfo.cls,
        iconLetter: iconInfo.letter,
        checkinCount: storage.getCheckinCount(id),
        markers: [{
          id: 1,
          latitude: court.lat, longitude: court.lng,
          iconPath: markerPath,
          width: 44, height: 52,
          callout: {
            content: court.name,
            display: 'ALWAYS',
            color: '#333', bgColor: '#fff',
            borderRadius: 8, padding: 8, fontSize: 14
          }
        }]
      })

      wx.setNavigationBarTitle({
        title: court.name.length > 15 ? court.name.slice(0, 15) + '...' : court.name
      })

      this.checkFavorite(id)
      this.loadReviews(id)
    } else {
      // 球场未找到，显示 404 状态
      this.setData({ loadFailed: true })
    }
  },

  // 导航
  openMapNav() {
    const c = this.data.court
    if (!c) return
    wx.openLocation({
      latitude: c.lat, longitude: c.lng,
      name: c.name,
      address: c.address || (c.city + ' ' + c.district),
      scale: 16,
      fail() {
        wx.showToast({ title: '无法打开导航', icon: 'none' })
      }
    })
  },

  // 反馈纠错
  reportError() {
    const c = this.data.court
    const items = ['位置信息错误', '收费信息变更', '球场已拆除/不存在', '开放时间有误', '其他问题']
    wx.showActionSheet({
      itemList: items,
      success: (res) => {
        const reason = items[res.tapIndex]

        // 通过 storage 模块存储
        storage.addReport({
          courtId: c.id,
          courtName: c.name,
          type: reason,
          msg: reason
        })

        wx.showModal({
          title: '感谢反馈',
          content: '我们会尽快核实并更新信息，感谢你帮助完善球场数据！',
          showCancel: false,
          confirmText: '知道了',
          confirmColor: '#07C160'
        })
      }
    })
  },

  // ===== 现场场况 =====
  showStatusReport() {
    const summary = this.data.statusSummary || {}
    this.setData({
      showStatusReport: true,
      selectedLiveStatus: summary.liveStatus || 'open',
      selectedCrowdLevel: summary.crowdLevel || 'moderate',
      selectedLightsOn: summary.lightsOn === true ? 'on' : summary.lightsOn === false ? 'off' : 'unknown'
    })
  },

  hideStatusReport() {
    if (this.data.statusSubmitting) return
    this.setData({ showStatusReport: false })
  },

  selectLiveStatus(e) {
    this.setData({ selectedLiveStatus: e.currentTarget.dataset.key })
  },

  selectCrowdLevel(e) {
    this.setData({ selectedCrowdLevel: e.currentTarget.dataset.key })
  },

  selectLightsOn(e) {
    this.setData({ selectedLightsOn: e.currentTarget.dataset.key })
  },

  parseLightsOn(key) {
    if (key === 'on') return true
    if (key === 'off') return false
    return null
  },

  getCurrentLocationSafe() {
    return new Promise((resolve) => {
      const cached = getApp().globalData.userLocation
      if (cached && Number.isFinite(Number(cached.lat)) && Number.isFinite(Number(cached.lng))) {
        resolve({ lat: Number(cached.lat), lng: Number(cached.lng) })
        return
      }
      if (typeof wx === 'undefined' || !wx.getLocation) {
        resolve(null)
        return
      }
      wx.getLocation({
        type: 'gcj02',
        success: (res) => {
          const lat = Number(res.latitude)
          const lng = Number(res.longitude)
          if (Number.isFinite(lat) && Number.isFinite(lng)) {
            getApp().globalData.userLocation = { lat, lng }
            resolve({ lat, lng })
          } else {
            resolve(null)
          }
        },
        fail: () => resolve(null)
      })
    })
  },

  async submitStatusReport() {
    if (this.data.statusSubmitting) return
    const c = this.data.court
    if (!c) return

    this.setData({ statusSubmitting: true })
    const report = {
      courtId: c.id,
      liveStatus: this.data.selectedLiveStatus,
      crowdLevel: this.data.selectedCrowdLevel,
      lightsOn: this.parseLightsOn(this.data.selectedLightsOn)
    }

    const userLocation = await this.getCurrentLocationSafe()
    if (!userLocation) {
      this.setData({ statusSubmitting: false })
      wx.showToast({ title: '需要定位后更新', icon: 'none' })
      return
    }
    report.userLocation = userLocation

    const result = await courts.syncReportCourtStatus(report)
    if (result.code === 0) {
      const latestCourt = courts.getCourtById(c.id) || Object.assign({}, c, result.status || {})
      const nextCourt = Object.assign({}, latestCourt, { distanceText: c.distanceText })
      this.setData({
        court: nextCourt,
        statusSummary: courtStatus.buildCourtStatusSummary(nextCourt),
        showStatusReport: false,
        statusSubmitting: false
      })
      getApp().globalData.homeDirty = true
      wx.showToast({ title: '场况已更新', icon: 'success' })
    } else {
      this.setData({ statusSubmitting: false })
      wx.showToast({ title: result.msg || '提交失败', icon: 'none' })
    }
  },

  // 打卡
  doCheckin() {
    const c = this.data.court
    if (!c) return
    const result = storage.checkin(c.id)
    if (result.isNew) {
      wx.showToast({ title: '打卡成功！', icon: 'success' })
      this.setData({ checkinCount: result.total })
    } else {
      wx.showToast({ title: '今日已打过卡', icon: 'none' })
    }
  },

  // 收藏
  toggleFavorite() {
    const id = this.data.court.id
    const isFav = storage.toggleFavorite(id)
    this.setData({ isFavorited: isFav })
    wx.showToast({ title: isFav ? '已收藏' : '已取消收藏', icon: 'none' })
  },

  checkFavorite(id) {
    this.setData({ isFavorited: storage.isFavorite(id) })
  },

  // ===== 评价系统 =====
  loadReviews(courtId) {
    const rawList = storage.getReviews(courtId)
    const reviews = rawList.map(r => {
      const starCount = []
      for (let i = 0; i < (r.rating || 0); i++) starCount.push(1)
      const d = new Date(r.time)
      const timeText = (d.getMonth() + 1) + '/' + d.getDate() + ' ' +
        String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
      return { ...r, starCount, timeText }
    })
    this.setData({ reviews })
  },

  showReviewForm() {
    this.setData({ showReview: true, reviewRating: 0, reviewText: '' })
  },

  hideReviewForm() {
    this.setData({ showReview: false })
  },

  setReviewRating(e) {
    this.setData({ reviewRating: e.currentTarget.dataset.val })
  },

  onReviewInput(e) {
    this.setData({ reviewText: e.detail.value })
  },

  submitReview() {
    const { reviewRating, reviewText, court } = this.data
    if (!reviewRating) {
      wx.showToast({ title: '请选择评分', icon: 'none' })
      return
    }
    storage.addReview(court.id, {
      rating: reviewRating,
      text: reviewText.trim()
    })
    this.setData({ showReview: false })
    this.loadReviews(court.id)
    wx.showToast({ title: '评价成功', icon: 'success' })
  },

  goBack() {
    wx.navigateBack()
  },

  onShareAppMessage() {
    const c = this.data.court
    if (!c) {
      return {
        title: '球场助手 - 找到离你最近的免费球场',
        path: '/pages/index/index'
      }
    }
    const names = { basketball:'篮球', football:'足球', badminton:'羽毛球', tennis:'网球' }
    return {
      title: `${names[c.type] || '球场'} ${c.name} - ${c.free ? '免费球场' : c.price}，快来看看！`,
      path: `/pages/detail/detail?id=${c.id}`,
      imageUrl: courts.getCourtImage(c)
    }
  }
})
