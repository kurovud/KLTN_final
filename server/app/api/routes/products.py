from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.services.hardware import build_compatibility_report, list_categories, list_technical_attributes, serialize_product
from app.services.data_store import store

router = APIRouter()


class CompatibilityRequest(BaseModel):
    selected_product_ids: list[int] = Field(alias="selectedProductIds")


@router.get("/categories")
async def get_categories():
    return list_categories()


@router.get("/technical-attributes")
async def get_technical_attributes():
    return list_technical_attributes()


@router.get("")
async def list_products(
    q: str | None = None,
    type: str | None = None,
    category: str | None = None,
    component_type: str | None = None,
    product_type: str | None = None,
):
    items = store.list_products(
        query=q,
        category=category or type,
        component_type=component_type,
        product_type=product_type,
    )
    return [serialize_product(item) for item in items]


@router.post("/check-compatibility")
async def check_compatibility(payload: CompatibilityRequest):
    return build_compatibility_report(payload.selected_product_ids)


@router.get("/{product_id}")
async def get_product(product_id: int):
    item = store.get_product(product_id)
    if not item:
        raise HTTPException(status_code=404, detail="Product not found")
    return serialize_product(item)
