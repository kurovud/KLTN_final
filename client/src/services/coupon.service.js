import api from './api.js'

export async function validateCoupon(code, orderTotal) {
  const { data } = await api.post('/coupons/validate', { code, orderTotal })
  return data
}

export async function getActiveCoupons() {
  const { data } = await api.get('/coupons')
  return data
}

export async function createCoupon({ code, discountPercent, minOrder, description }) {
  const { data } = await api.post('/coupons', {
    code: code.toUpperCase(),
    discountPercent: Number(discountPercent),
    minOrder: Number(minOrder),
    description
  })
  return data
}

export async function deleteCoupon(code) {
  const { data } = await api.delete(`/coupons/${code}`)
  return data
}
