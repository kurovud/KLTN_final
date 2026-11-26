from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
import csv
import io
from fastapi.responses import StreamingResponse

from app.api.routes.auth import require_admin
from app.services.data_store import store

router = APIRouter()

VALID_ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"]


# ─────────────────── Schemas ───────────────────

class UpdateOrderStatusRequest(BaseModel):
    status: str


class CreateProductRequest(BaseModel):
    name: str = Field(min_length=1)
    sku: str = Field(min_length=1)
    price: float = Field(ge=0)
    category: str = Field(min_length=1)
    stock: int = Field(ge=0)
    description: str
    productType: str = "laptop"
    componentType: Optional[str] = None
    estimatedWattage: Optional[int] = 0
    imageUrl: Optional[str] = None
    imageUrls: Optional[list[str]] = None
    brand: Optional[str] = None


class UpdateProductRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1)
    price: Optional[float] = Field(default=None, ge=0)
    stock: Optional[int] = Field(default=None, ge=0)
    description: Optional[str] = None
    category: Optional[str] = None
    productType: Optional[str] = None
    componentType: Optional[str] = None
    estimatedWattage: Optional[int] = None
    imageUrl: Optional[str] = None
    imageUrls: Optional[list[str]] = None
    brand: Optional[str] = None


class UpdateUserRoleRequest(BaseModel):
    role: str


# ─────────────────── Users ───────────────────

@router.get("/users")
async def list_users(_admin=Depends(require_admin)):
    return [
        {
            "id": user.id,
            "email": user.email,
            "fullName": user.full_name,
            "role": user.role,
            "createdAt": user.created_at,
        }
        for user in store.list_users()
    ]


@router.put("/users/{user_id}/role")
async def update_user_role(user_id: int, payload: UpdateUserRoleRequest, admin=Depends(require_admin)):
    if payload.role not in ("admin", "user"):
        raise HTTPException(status_code=400, detail="Vai trò không hợp lệ. Chỉ chấp nhận 'admin' hoặc 'user'.")
    if user_id == admin.id and payload.role != "admin":
        raise HTTPException(status_code=400, detail="Không thể tự hạ quyền tài khoản admin đang đăng nhập")
    user = store.update_user(user_id, role=payload.role)
    if not user:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")
    return {"id": user.id, "email": user.email, "fullName": user.full_name, "role": user.role}


@router.delete("/users/{user_id}")
async def delete_user(user_id: int, admin=Depends(require_admin)):
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Không thể xóa tài khoản admin đang đăng nhập")
    ok = store.delete_user(user_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Không tìm thấy người dùng")
    return {"message": "Xóa người dùng thành công"}


# ─────────────────── Orders ───────────────────

@router.get('/orders/export-csv')
async def export_orders_csv(_admin=Depends(require_admin)):
    orders = store.list_orders()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(['ID', 'User ID', 'SĐT', 'Địa chỉ', 'Tổng tiền', 'PTTT', 'Trạng thái', 'Ngày tạo', 'Sản phẩm'])
    for o in orders:
        items_str = '; '.join(f"{i.product_name} x{i.qty}" for i in o.items)
        writer.writerow([o.id, o.user_id, o.phone, o.shipping_address,
                         o.total_price, getattr(o, 'payment_method', 'cod'),
                         o.status, o.created_at, items_str])
    output.seek(0)
    bom = '\ufeff'
    return StreamingResponse(
        iter([bom + output.getvalue()]),
        media_type='text/csv',
        headers={'Content-Disposition': f'attachment; filename=orders_{__import__("datetime").date.today()}.csv'}
    )


@router.get("/orders")
async def list_orders(_admin=Depends(require_admin)):
    users_map = {u.id: u for u in store.list_users()}
    return [
        {
            "id": order.id,
            "userId": order.user_id,
            "userFullName": users_map[order.user_id].full_name if order.user_id in users_map else "Khách hàng",
            "phone": order.phone,
            "shippingAddress": order.shipping_address,
            "status": order.status,
            "totalPrice": order.total_price,
            "paymentMethod": getattr(order, 'payment_method', 'cod'),
            "paymentCode": getattr(order, 'payment_code', '') or f"DH{int(order.id):06d}",
            "paymentStatus": getattr(order, 'payment_status', 'unpaid') or 'unpaid',
            "paidAmount": getattr(order, 'paid_amount', 0.0) or 0.0,
            "paidAt": getattr(order, 'paid_at', '') or '',
            "note": getattr(order, 'note', ''),
            "createdAt": order.created_at,
            "items": [
                {
                    "productId": i.product_id,
                    "qty": i.qty,
                    "productName": i.product_name,
                    "unitPrice": i.unit_price,
                    "subtotal": i.unit_price * i.qty,
                }
                for i in order.items
            ],
        }
        for order in store.list_orders()
    ]


@router.put("/orders/{order_id}/status")
async def update_order_status(order_id: int, payload: UpdateOrderStatusRequest, _admin=Depends(require_admin)):
    if payload.status not in VALID_ORDER_STATUSES:
        raise HTTPException(
            status_code=400,
            detail=f"Trạng thái không hợp lệ. Chỉ chấp nhận: {', '.join(VALID_ORDER_STATUSES)}"
        )
    existing = store.get_order(order_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")
    if existing.status == "cancelled" and payload.status != "cancelled":
        raise HTTPException(status_code=400, detail="Đơn đã hủy không thể mở lại. Vui lòng tạo đơn mới.")
    order = store.update_order_status(order_id, payload.status)
    if not order:
        raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")
    return {"id": order.id, "status": order.status}


# ─────────────────── Products (Admin) ───────────────────

@router.post("/products")
async def create_product(payload: CreateProductRequest, _admin=Depends(require_admin)):
    # Check duplicate SKU
    existing = next((p for p in store.products.values() if p.sku == payload.sku), None)
    if existing:
        raise HTTPException(status_code=400, detail=f"SKU '{payload.sku}' đã tồn tại")
    imgs = list(payload.imageUrls or [])
    if payload.imageUrl and payload.imageUrl.strip() and payload.imageUrl.strip() not in imgs:
        imgs.insert(0, payload.imageUrl.strip())
    tech_attrs = {}
    if payload.brand and payload.brand.strip():
        tech_attrs["brand"] = payload.brand.strip()

    product = store.create_product(
        name=payload.name,
        sku=payload.sku,
        price=payload.price,
        category=payload.category,
        stock=payload.stock,
        description=payload.description,
        product_type=payload.productType,
        component_type=payload.componentType,
        estimated_wattage=payload.estimatedWattage or 0,
        image_urls=imgs,
        technical_attributes=tech_attrs,
    )
    return {
        "id": product.id,
        "name": product.name,
        "sku": product.sku,
        "price": product.price,
        "category": product.category,
        "stock": product.stock,
        "description": product.description,
        "productType": product.product_type,
        "componentType": product.component_type,
        "estimatedWattage": product.estimated_wattage,
        "imageUrls": product.image_urls,
    }


@router.put("/products/{product_id}")
async def update_product(product_id: int, payload: UpdateProductRequest, _admin=Depends(require_admin)):
    imgs = None
    if payload.imageUrls is not None:
        imgs = list(payload.imageUrls)
    elif payload.imageUrl is not None:
        imgs = [payload.imageUrl.strip()] if payload.imageUrl.strip() else []
    tech_attrs = None
    if payload.brand is not None:
        tech_attrs = {"brand": payload.brand.strip()}

    product = store.update_product(
        product_id,
        name=payload.name,
        price=payload.price,
        stock=payload.stock,
        description=payload.description,
        category=payload.category,
        product_type=payload.productType,
        component_type=payload.componentType,
        estimated_wattage=payload.estimatedWattage,
        image_urls=imgs,
        technical_attributes=tech_attrs,
    )
    if not product:
        raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm")
    return {
        "id": product.id,
        "name": product.name,
        "sku": product.sku,
        "price": product.price,
        "category": product.category,
        "stock": product.stock,
        "description": product.description,
        "productType": product.product_type,
        "componentType": product.component_type,
        "estimatedWattage": product.estimated_wattage,
        "imageUrls": product.image_urls,
    }


@router.delete("/products/{product_id}")
async def delete_product(product_id: int, _admin=Depends(require_admin)):
    ok = store.delete_product(product_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm")
    return {"message": "Xóa sản phẩm thành công"}
