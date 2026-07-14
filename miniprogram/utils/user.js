// utils/user.js - 用户登录与 openid 持久化
// 云开发模式：wx.login → 云函数换取 openid（需在云函数中用 cloud.getWXContext 获取）
// 本地模式：生成匿名本地 ID，保证收藏/打卡/贡献可跨会话保留
const STORAGE_KEY = 'openid'

function getLocalId() {
  let id = wx.getStorageSync(STORAGE_KEY)
  if (!id) {
    id = 'local_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
    wx.setStorageSync(STORAGE_KEY, id)
  }
  return id
}

/**
 * 获取用户 openid（异步）。
 * 云环境就绪时优先用云函数换取真实 openid；否则返回本地匿名 ID。
 */
function login() {
  return new Promise((resolve) => {
    const cached = wx.getStorageSync(STORAGE_KEY)
    if (cached && cached.indexOf('local_') !== 0) {
      return resolve(cached) // 已有真实 openid
    }
    if (typeof wx !== 'undefined' && wx.cloud) {
      wx.cloud.callFunction({
        name: 'getOpenId',
        success: (res) => {
          const oid = res.result && res.result.openid
          if (oid) {
            wx.setStorageSync(STORAGE_KEY, oid)
            return resolve(oid)
          }
          resolve(getLocalId())
        },
        fail: () => resolve(getLocalId())
      })
    } else {
      resolve(getLocalId())
    }
  })
}

function getOpenId() {
  return wx.getStorageSync(STORAGE_KEY) || getLocalId()
}

module.exports = { login, getOpenId }
