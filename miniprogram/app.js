// app.js
// 安全说明：腾讯地图 Key 通过 getMapKey 云函数下发（环境变量 MAP_KEY），
// 不在客户端硬编码，避免密钥泄露。<map> 组件默认使用小程序 AppID 关联的地图服务。
const MAP_KEY = '' // 占位符：真实 Key 仅存于云函数 getMapKey 的环境变量，不入库
const courts = require('./utils/courts.js')

App({
  onLaunch() {
    // 初始化微信云开发（未配置环境 ID 时自动降级为本地数据）
    // 在微信开发者工具「云开发」中创建环境后，把下面 env 改成你的环境 ID
    if (typeof wx !== 'undefined' && wx.cloud) {
      try {
        wx.cloud.init({
          env: 'YOUR_CLOUD_ENV_ID', // TODO: 替换为你的云开发环境 ID
          traceUser: true
        })
        courts.setCloudEnabled(true)
      } catch (e) {
        courts.setCloudEnabled(false)
      }
    }
  },

  globalData: {
    userinfo: null,
    // 上次成功定位的用户坐标（其他页面复用，避免重复授权）
    userLocation: null,
    // 首页是否需要重新加载数据（UGC 贡献/详情操作后回填）
    homeDirty: false,
    // 腾讯地图 KEY —— TODO: 迁移至后端接口代理
    mapKey: MAP_KEY
  }
})
