// 云函数 initData —— 初始化/批量导入球场数据（仅管理员或首次部署时调用）
// 用法：在云函数目录放 seed.json（数组），调用本函数即按 _id 幂等写入云数据库
// 也可 event.courts 直接传入数组
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

let seed = []
try { seed = require('./seed.json') } catch (e) { seed = [] }

function isAdminOpenId(openid) {
  const admins = (process.env.ADMIN_OPENIDS || '')
    .split(',')
    .map(v => v.trim())
    .filter(Boolean)
  return !!openid && admins.includes(openid)
}

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  if (!isAdminOpenId(OPENID)) {
    return { code: 403, msg: '无权限导入球场数据' }
  }

  const courts = (event && event.courts) ? event.courts : seed
  if (!Array.isArray(courts) || courts.length === 0) {
    return { code: 1, msg: '无数据可导入（seed.json 为空或未传 event.courts）' }
  }

  let inserted = 0, updated = 0, skipped = 0
  for (const c of courts) {
    const doc = {
      name: c.name, type: c.type, typeName: c.typeName || c.type,
      lat: Number(c.lat), lng: Number(c.lng),
      free: !!c.free, price: c.price || (c.free ? '免费' : '收费'),
      feeDesc: c.feeDesc || (c.free ? '免费' : (c.price || '收费')),
      rating: Number(c.rating) || 0,
      address: c.address || '', city: c.city || '', district: c.district || '',
      hours: c.hours || '未知', review: c.review || '',
      tags: c.tags || [], status: c.status || 'open',
      indoor: !!c.indoor, hasLight: !!c.hasLight,
      images: c.images || [], source: c.source || 'seed',
      createTime: db.serverDate()
    }
    const _id = c._id || c.id
    const exist = _id ? await db.collection('courts').doc(_id).get().catch(() => null) : null
    if (exist) {
      await db.collection('courts').doc(_id).update({ data: doc })
      updated++
    } else {
      if (_id) doc._id = _id
      await db.collection('courts').add({ data: doc })
      inserted++
    }
  }
  return { code: 0, total: courts.length, inserted, updated, skipped }
}
