// pages/profile/profile.js
const courts = require('../../utils/courts.js')
const storage = require('../../utils/storage.js')
const user = require('../../utils/user.js')

Page({
  data: {
    stats: courts.getStats(),
    userAvatar: '',
    userName: '球场探索者',
    openId: '',
    unlockedCount: 0,
    achievements: [],
    statList: [
      { key: 'contribute', value: '0', label: '我的贡献' },
      { key: 'favorite', value: '0', label: '收藏' },
      { key: 'checkin', value: '0', label: '打卡' },
      { key: 'points', value: '0', label: '积分' }
    ]
  },

  onShow() {
    // 登录并持久化 openid（云模式换真实 openid，本地模式生成匿名 ID）
    user.login().then(oid => {
      if (oid) this.setData({ openId: oid })
    })

    // 刷新平台数据
    this.setData({ stats: courts.getStats() })

    // 读取用户信息
    const userInfo = storage.getUserInfo()
    if (userInfo.nickName) this.setData({ userName: userInfo.nickName })
    if (userInfo.avatarUrl) this.setData({ userAvatar: userInfo.avatarUrl })

    // 从 storage 读取用户数据
    const userStats = storage.getUserStats()
    const favorites = storage.getFavorites()
    const checkins = storage.getCheckins()
    const favCount = Object.keys(favorites).length
    const checkinCourts = Object.keys(checkins).length
    const checkinCities = new Set(
      Object.keys(checkins).map(id => {
        const c = courts.getCourtById(id)
        return c ? c.city : ''
      }).filter(Boolean)
    ).size
    const points = userStats.contributions * 5 + userStats.reports * 2 + userStats.checkins * 1

    this.setData({
      'statList[0].value': String(userStats.contributions || 0),
      'statList[1].value': String(favCount),
      'statList[2].value': String(userStats.checkins || 0),
      'statList[3].value': String(points)
    })

    // 动态计算成就
    const contributions = userStats.contributions || 0
    const achievements = [
      { key: 'first', letter: '首', name: '首秀登场', desc: '添加第一个球场', unlocked: contributions >= 1 },
      { key: 'explore', letter: '探', name: '探索达人', desc: '访问5个不同球场', unlocked: checkinCourts >= 5 },
      { key: 'hunter', letter: '猎', name: '球场猎人', desc: '贡献10个球场信息', unlocked: contributions >= 10 },
      { key: 'hot', letter: '热', name: '热门推荐', desc: '贡献的球场被100人查看', unlocked: false }, // 需后端数据
      { key: 'cross', letter: '跨', name: '跨城球手', desc: '在3个不同城市打卡', unlocked: checkinCities >= 3 },
      { key: 'king', letter: '王', name: '球场之王', desc: '贡献50个球场信息', unlocked: contributions >= 50 },
    ]
    const unlockedCount = achievements.filter(a => a.unlocked).length
    this.setData({ achievements, unlockedCount })
  },

  goPage(e) {
    const page = e.currentTarget.dataset.page
    if (page === 'contribute') {
      wx.switchTab({ url: '/pages/contribute/contribute' })
    } else if (page === 'list') {
      wx.switchTab({ url: '/pages/list/list' })
    }
  },

  onAbout() {
    wx.showModal({
      title: '关于球场助手',
      content: '球场助手 v1.1\n\n帮助你找到身边的免费球场。\n\n数据来源：\n· 全民健身服务平台 cnsdc.org.cn\n· 各地政府开放数据\n· 用户UGC贡献\n\n让每一次运动都更简单！',
      showCancel: false,
      confirmText: '知道了',
      confirmColor: '#07C160'
    })
  },

  onShareAppMessage() {
    return {
      title: '球场助手 - 找到离你最近的免费球场',
      path: '/pages/index/index',
      imageUrl: ''
    }
  }
})
