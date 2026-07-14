// 云函数 getOpenId —— 返回调用者 openid（用于 UGC 归属与跨设备持久化）
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async () => {
  const { OPENID } = cloud.getWXContext()
  return { code: 0, openid: OPENID }
}
