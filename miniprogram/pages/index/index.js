// pages/index/index.js - 首页逻辑
const courts = require('../../utils/courts.js')

const DRAWER_PEEK = 'peek'
const DRAWER_HALF = 'half'
const DRAWER_FULL = 'full'

Page({
  data: {
    // 地图
    latitude: 22.5431,
    longitude: 114.0579,
    scale: 13,
    markers: [],

    // 筛选
    filterFree: true,
    filterSport: '',
    filterCity: '全部',
    searchKeyword: '',
    searchFocused: false,

    // 数据
    courtList: [],
    loading: true,

    // 抽屉
    drawerState: DRAWER_PEEK,
    drawerStyle: '', // 跟手拖动用

    // UI
    cityFilterExpanded: false,
    sortMode: 'distance',
    sortLabel: '距离最近',
    isRefreshing: false,

    // 常量
    sportTypes: courts.getSportTypes(),
    cities: courts.getCities(),
    stats: courts.getStats(),

    // 隐私协议
    showPrivacy: false
  },

  // ===== 生命周期 =====
  onLoad() {
    this.checkPrivacy()
    this.getUserLocation()
  },

  onReady() {
    this.mapCtx = wx.createMapContext('courtMap')
  },

  onShow() {
    const app = getApp()
    if (this._needRefresh || app.globalData.homeDirty) {
      this.loadData()
      this._needRefresh = false
      app.globalData.homeDirty = false
    }
    // 云开发模式：拉取最新云端数据（本地数据作为兜底）
    if (courts.getCloudEnabled()) {
      courts.refreshFromCloud().then(ok => { if (ok) this.loadData() })
    }
  },

  // ===== 下拉刷新 =====
  onPullDownRefresh() {
    this.setData({ isRefreshing: true })
    this.loadData()
    setTimeout(() => {
      this.setData({ isRefreshing: false })
      wx.stopPullDownRefresh()
    }, 600)
  },

  // ===== 隐私协议 =====
  checkPrivacy() {
    const agreed = wx.getStorageSync('privacy_agreed')
    if (!agreed) {
      this.setData({ showPrivacy: true })
    }
  },
  agreePrivacy() {
    wx.setStorageSync('privacy_agreed', true)
    this.setData({ showPrivacy: false })
  },
  disagreePrivacy() {
    // 未同意则退出小程序（位置为必要能力）
    wx.showModal({
      title: '需要位置权限',
      content: '本小程序需使用位置信息以提供球场查询服务，是否同意？',
      confirmText: '同意',
      cancelText: '退出',
      success: (res) => {
        if (res.confirm) {
          this.agreePrivacy()
        } else {
          wx.exitMiniProgram && wx.exitMiniProgram()
        }
      }
    })
  },
  openPrivacy() {
    wx.navigateTo({ url: '/pages/privacy/privacy' })
  },

  // ===== 定位 + 数据 =====
  getUserLocation() {
    const that = this
    this.setData({ loading: true })
    wx.getLocation({
      type: 'gcj02',
      success(res) {
        that.setData({
          latitude: res.latitude,
          longitude: res.longitude
        })
        getApp().globalData.userLocation = { lat: res.latitude, lng: res.longitude }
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

  loadData() {
    const { latitude, longitude, filterFree, filterSport, filterCity, searchKeyword, sortMode } = this.data
    const list = courts.queryCourts({
      lat: latitude, lng: longitude,
      radius: 50,
      sortMode: sortMode,
      freeOnly: filterFree || undefined,
      sport: filterSport || undefined,
      city: filterCity !== '全部' ? filterCity : undefined,
      keyword: searchKeyword || undefined
    })

    this.setData({
      courtList: list,
      loading: false,
      isRefreshing: false
    })
    this.updateMarkersWithCurrentScale()
  },

  // ===== 筛选操作 =====
  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value })
    if (this._searchTimer) clearTimeout(this._searchTimer)
    this._searchTimer = setTimeout(() => { this.loadData() }, 300)
  },
  onSearchFocus() {
    this.setData({ searchFocused: true, drawerState: DRAWER_HALF })
  },
  onSearchBlur() {
    setTimeout(() => { this.setData({ searchFocused: false }) }, 200)
  },
  onClearSearch() {
    this.setData({ searchKeyword: '' })
    this.loadData()
  },
  toggleFreeFilter() {
    this.setData({ filterFree: !this.data.filterFree })
    this.loadData()
  },
  onFilterFree() {
    this.setData({ filterFree: true })
    this.loadData()
  },
  onFilterAll() {
    this.setData({ filterFree: false, searchKeyword: '', filterSport: '', filterCity: '全部' })
    this.loadData()
  },
  onFilterSport(e) {
    const sport = e.currentTarget.dataset.sport
    this.setData({ filterSport: this.data.filterSport === sport ? '' : sport })
    this.loadData()
  },
  toggleCityFilter() {
    this.setData({ cityFilterExpanded: !this.data.cityFilterExpanded })
  },
  onFilterCity(e) {
    const city = e.currentTarget.dataset.city
    this.setData({ filterCity: city, cityFilterExpanded: false })
    this.loadData()
  },

  // ===== 排序 =====
  cycleSortMode() {
    const modes = ['distance', 'rating', 'free_first']
    const labels = ['距离最近', '评分最高', '免费优先']
    const idx = modes.indexOf(this.data.sortMode)
    const next = (idx + 1) % modes.length
    this.setData({ sortMode: modes[next], sortLabel: labels[next] })
    this.loadData()
  },

  // ===== 地图标记（含聚合） =====
  updateMarkers() {
    const all = this.data.courtList
    const { scale } = this.data

    // 缩放级别低时做空间聚合
    let courtsToShow = all
    if (scale <= 10 && all.length > 6) {
      courtsToShow = this.clusterCourts(all, scale)
    }

    const markers = courtsToShow.slice(0, 50).map(c => {
      const isCluster = !!c._clusterCount
      if (isCluster) {
        return {
          id: c.id,
          latitude: c.lat, longitude: c.lng,
          iconPath: '/images/marker-cluster.png',
          width: 44, height: 52,
          callout: {
            content: c._clusterCount + ' 个球场',
            display: 'BYCLICK',
            color: '#3478F6',
            bgColor: '#ffffff',
            borderRadius: 8,
            padding: 6,
            fontSize: 13
          },
          label: {
            content: String(c._clusterCount),
            color: '#fff',
            fontSize: 14,
            anchorX: 0,
            anchorY: -30,
            borderWidth: 0
          }
        }
      }
      const icon = courts.getMarkerPath(c.type, c.free)
      return {
        id: String(c.id),
        latitude: c.lat, longitude: c.lng,
        iconPath: icon,
        width: 36, height: 48,
        callout: {
          content: c.name,
          display: 'BYCLICK',
          color: c.free ? '#07C160' : '#FA6400',
          bgColor: '#ffffff',
          borderRadius: 8,
          padding: 6,
          fontSize: 12
        }
      }
    })
    this.setData({ markers })
  },

  /** 简易空间聚合 */
  clusterCourts(list, scale) {
    const threshold = scale <= 8 ? 0.2 : scale <= 10 ? 0.1 : 0.05
    const clusters = []
    const used = new Set()

    list.forEach((c, i) => {
      if (used.has(i)) return
      const group = [c]
      used.add(i)
      for (let j = i + 1; j < list.length; j++) {
        if (used.has(j)) continue
        const d = courts.calcDistance(c.lat, c.lng, list[j].lat, list[j].lng)
        if (d < threshold) {
          group.push(list[j])
          used.add(j)
        }
      }
      if (group.length > 1) {
        const avgLat = group.reduce((s, x) => s + x.lat, 0) / group.length
        const avgLng = group.reduce((s, x) => s + x.lng, 0) / group.length
        clusters.push({
          id: 'cluster_' + i, lat: avgLat, lng: avgLng,
          _clusterCount: group.length,
          free: group.some(x => x.free),
          price: '聚合'
        })
      } else {
        clusters.push(c)
      }
    })
    return clusters
  },

  // ===== 抽屉手势（跟手拖动） =====
  onDrawerTouchStart(e) {
    this._touchStartY = e.touches[0].clientY
    this._touchStartState = this.data.drawerState
    this._drawerDragging = true
  },

  onDrawerTouchMove(e) {
    if (!this._drawerDragging) return
    const dy = this._touchStartY - e.touches[0].clientY
    // 向上拖动为正（扩大抽屉），向下为负（缩小抽屉）
    if (Math.abs(dy) < 10) return

    const winHeight = wx.getWindowInfo().windowHeight
    // 根据当前状态 + 位移量映射到目标状态
    if (dy > 40 && this.data.drawerState === DRAWER_PEEK) {
      this.setData({ drawerState: DRAWER_HALF })
    } else if (dy > 40 && this.data.drawerState === DRAWER_HALF) {
      this.setData({ drawerState: DRAWER_FULL })
    } else if (dy < -20 && this.data.drawerState === DRAWER_FULL) {
      this.setData({ drawerState: DRAWER_HALF })
    } else if (dy < -20 && this.data.drawerState === DRAWER_HALF) {
      this.setData({ drawerState: DRAWER_PEEK })
    }
  },

  onDrawerTouchEnd() {
    this._drawerDragging = false
  },

  expandDrawer() {
    const transitions = {
      [DRAWER_PEEK]: DRAWER_HALF,
      [DRAWER_HALF]: DRAWER_FULL,
      [DRAWER_FULL]: DRAWER_PEEK
    }
    this.setData({ drawerState: transitions[this.data.drawerState] })
  },

  // ===== 组件事件 =====
  onCardDetail(e) {
    const id = e.detail.id
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` })
    this._needRefresh = true
  },

  onCardNavigate(e) {
    const court = e.detail.court
    wx.openLocation({
      latitude: court.lat, longitude: court.lng,
      name: court.name,
      address: court.address || (court.city + ' ' + court.district),
      scale: 16,
      fail() {
        wx.showToast({ title: '无法打开导航', icon: 'none' })
      }
    })
  },

  // ===== 地图事件 =====
  onMarkerTap(e) {
    const id = String(e.detail ? e.detail.markerId : e.markerId)
    // 聚类标记不跳转，放大地图后重新渲染标记
    if (id.startsWith('cluster_')) {
      this.setData({ scale: this.data.scale + 2 }, () => {
        this.updateMarkers()
      })
      return
    }
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` })
  },

  onRegionChange(e) {
    if (e.type === 'end') {
      if (e.causedBy === 'drag' || e.causedBy === 'scale') {
        const loc = e.detail.centerLocation
        if (loc) {
          this.setData({ latitude: loc.latitude, longitude: loc.longitude })
        }
        if (e.causedBy === 'drag') {
          // 地图平移后，以新中心重新加载列表（保持地图与列表同步）
          this.loadData()
        } else {
          // 仅缩放：刷新标记聚合，列表不变
          this.updateMarkersWithCurrentScale()
        }
      }
    }
  },

  /** 获取地图当前缩放级别后再更新标记（解决 scale 不同步问题） */
  updateMarkersWithCurrentScale() {
    if (!this.mapCtx) {
      this.updateMarkers()
      return
    }
    const that = this
    this.mapCtx.getScale({
      success(res) {
        that.setData({ scale: res.scale })
        that.updateMarkers()
      },
      fail() {
        that.updateMarkers()
      }
    })
  },

  // ===== 定位 =====
  moveToMyLocation() {
    const that = this
    wx.getLocation({
      type: 'gcj02',
      success(res) {
        that.setData({ latitude: res.latitude, longitude: res.longitude })
        getApp().globalData.userLocation = { lat: res.latitude, lng: res.longitude }
        that.loadData()
      },
      fail(err) {
        if (err.errMsg && err.errMsg.indexOf('auth deny') !== -1) {
          wx.showModal({
            title: '需要位置权限',
            content: '请在设置中开启位置权限以使用定位功能',
            confirmText: '去设置',
            success(res) {
              if (res.confirm) wx.openSetting()
            }
          })
        } else {
          wx.showToast({ title: '定位失败，请重试', icon: 'none' })
        }
      }
    })
  },

  // ===== 分享 =====
  onShareAppMessage() {
    return {
      title: '球场助手 - 找到离你最近的免费球场',
      path: '/pages/index/index',
      imageUrl: ''
    }
  }
})
