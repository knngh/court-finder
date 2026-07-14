// 云函数 getMapKey —— 安全下发地图 Key
// 作用：地图 Key 不写死在小程序前端，由服务端下发，避免泄露与配额盗用
// 配置：在云函数环境变量中设置 MAP_KEY（微信控制台 → 云函数 → 配置 → 环境变量）
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async () => {
  const key = process.env.MAP_KEY || ''
  if (!key) {
    return { code: 1, msg: '未配置 MAP_KEY 环境变量' }
  }
  return { code: 0, key }
}
