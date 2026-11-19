from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from app.services.data_store import store
from app.api.routes.auth import require_admin

router = APIRouter()

class ValidateCouponRequest(BaseModel):
    code: str
    orderTotal: float = Field(ge=0)

@router.post('/validate')
async def validate_coupon(payload: ValidateCouponRequest):
    coupon = store.get_coupon(payload.code)
    if not coupon:
        raise HTTPException(status_code=404, detail='Mã giảm giá không tồn tại')
    if not coupon.is_active:
        raise HTTPException(status_code=400, detail='Mã giảm giá đã hết hạn')
    if payload.orderTotal < coupon.min_order:
        raise HTTPException(
            status_code=400,
            detail=f'Đơn hàng tối thiểu {int(coupon.min_order):,}đ để dùng mã này'
        )
    discount_amount = payload.orderTotal * coupon.discount_percent / 100
    return {
        'code': coupon.code,
        'discountPercent': coupon.discount_percent,
        'discountAmount': round(discount_amount),
        'description': coupon.description,
        'finalTotal': round(payload.orderTotal - discount_amount),
    }

@router.get('')
async def list_active_coupons():
    return [
        {'code': c.code, 'discountPercent': c.discount_percent,
         'minOrder': c.min_order, 'description': c.description}
        for c in store.list_coupons() if c.is_active
    ]

class CreateCouponRequest(BaseModel):
    code: str = Field(min_length=2, max_length=30, pattern=r"^[A-Za-z0-9_-]+$")
    discountPercent: int = Field(ge=1, le=100)
    minOrder: float = Field(ge=0)
    description: str = ''

@router.post('')
async def create_coupon(payload: CreateCouponRequest, _=Depends(require_admin)):
    if store.get_coupon(payload.code):
        raise HTTPException(status_code=400, detail='Mã giảm giá đã tồn tại')
    return store.create_coupon(payload.code, payload.discountPercent, payload.minOrder, payload.description)

@router.delete('/{code}')
async def delete_coupon(code: str, _=Depends(require_admin)):
    if store.delete_coupon(code):
        return {"message": "Đã xóa mã giảm giá"}
    raise HTTPException(status_code=404, detail="Không tìm thấy mã giảm giá")
