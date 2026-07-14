// pages/list/list.js
const courts = require('../../utils/courts.js')

Page({
  data: {
    keyword: '',
    filterFree: null,   // null=全部, true=免费, false=收费
    filterSport: '',
    sortMode: 'distance',
    sportsList: [],
    sports: courts.getSportTypes(),
    latitude: 0,
    longitude: 0,
    isRefreshing: false,
    loading: true
  },

  _searchTimer: null,

  onLoad() {
    // 先取位置，再加载
    const that = this
    wx.getLocation({
      type: 'gcj02',
      success(res) {
        that.setData({ latitude: res.latitude, longitude: res.longitude })
        that.loadData()
      },
      fail(err) {
        that.loadData()
        if (err.errMsg && err.errMsg.indexOf('auth deny') !== -1) {
          wx.showModal({
            title: '位置权限未开启',
            content: '开启位置权限可为您展示附近球场，请到设置中开启',
            confirmText: '去设置',
            success(res) { if (res.confirm) wx.openSetting() }
          })
        }
      }
    })
  },

  onShow() {
    // 云开发模式：拉取最新云端数据
    if (courts.getCloudEnabled()) {
      courts.refreshFromCloud().then(ok => { if (ok) this.loadData() })
    }
  },

  loadData() {
    const { filterFree, filterSport, keyword, sortMode, latitude, longitude } = this.data

    const list = courts.queryCourts({
      lat: latitude || undefined,
      lng: longitude || undefined,
      freeOnly: filterFree === true ? true : (filterFree === false ? false : undefined),
      sport: filterSport || undefined,
      keyword: keyword || undefined,
      sortMode: sortMode,
      radius: 9999
    })

    // 如果选了"只看收费"，二次过滤
    let result = list
    if (filterFree === false) {
      result = list.filter(c => !c.free)
    }

    this.setData({ sportsList: result, isRefreshing: false, loading: false })
  },

  // ===== 搜索（防抖 300ms） =====
  onSearch(e) {
    const val = e.detail.value
    if (this._searchTimer) clearTimeout(this._searchTimer)
    this.setData({ keyword: val })
    this._searchTimer = setTimeout(() => {
      this.loadData()
    }, 300)
  },

  onClear() {
    if (this._searchTimer) clearTimeout(this._searchTimer)
    this.setData({ keyword: '' })
    this.loadData()
  },

  // ===== 筛选 =====
  onFilterFree(e) {
    const val = e.currentTarget.dataset.free
    this.setData({ filterFree: val === 'all' ? null : val })
    this.loadData()
  },
  onFilterSport(e) {
    const s = e.currentTarget.dataset.sport
    this.setData({ filterSport: this.data.filterSport === s ? '' : s })
    this.loadData()
  },
  onSort(e) {
    this.setData({ sortMode: e.currentTarget.dataset.mode })
    this.loadData()
  },

  // ===== 下拉刷新 =====
  onPullDownRefresh() {
    this.setData({ isRefreshing: true })
    this.loadData()
    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 600)
  },

  // ===== 组件事件 =====
  onCardDetail(e) {
    wx.navigateTo({ url: `/pages/detail/detail?id=${e.detail.id}` })
  },

  onCardNavigate(e) {
    const c = e.detail.court
    wx.openLocation({
      latitude: c.lat, longitude: c.lng,
      name: c.name, address: c.address,
      scale: 16,
      fail() {
        wx.showToast({ title: '无法打开导航', icon: 'none' })
      }
    })
  }
})
