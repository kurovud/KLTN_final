from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import auth, orders, products, chatbot, admin, reviews, coupons, support, analytics, extra_features, builder_specs
from app.core.config import settings
from app.services.chatbot import chat_engine
from pydantic import BaseModel, Field
from app.services.data_store import store

app = FastAPI(title="TechShop API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for prefix in ("/api", "/api/v1"):
    app.include_router(auth.router, prefix=f"{prefix}/auth", tags=["auth"])
    app.include_router(products.router, prefix=f"{prefix}/products", tags=["products"])
    app.include_router(orders.router, prefix=f"{prefix}/orders", tags=["orders"])
    app.include_router(chatbot.router, prefix=f"{prefix}/chatbot", tags=["chatbot"])
    app.include_router(admin.router, prefix=f"{prefix}/admin", tags=["admin"])
    app.include_router(reviews.router, prefix=prefix, tags=['reviews'])
    app.include_router(coupons.router, prefix=f"{prefix}/coupons", tags=['coupons'])
    app.include_router(support.router, prefix=f"{prefix}/support", tags=['support'])
    app.include_router(analytics.router, prefix=f"{prefix}/admin/analytics", tags=['analytics'])
    app.include_router(extra_features.router, prefix=f"{prefix}/extra", tags=['extra'])
    app.include_router(builder_specs.router, prefix=f"{prefix}/builder", tags=['builder'])


@app.get("/api/health")
async def health():
    return {"status": "ok"}


class SubscribeRequest(BaseModel):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=254)

@app.post("/api/subscribe")
async def subscribe(payload: SubscribeRequest):
    store.add_subscriber(payload.email)
    return {"message": "Subscribed successfully"}

@app.get("/api/notifications")
async def get_notifications():
    return store.notifications


@app.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            payload = await websocket.receive_text()
            response = await chat_engine.ask(payload)
            await websocket.send_json(response)
    except WebSocketDisconnect:
        pass
    except Exception as e:
        print(f"WebSocket connection closed or error: {e}")


# Mount Data/images as a static files directory at /images
from app.core.paths import get_repo_root
repo_root = get_repo_root()
images_dir = repo_root / "Data" / "images"
if images_dir.exists():
    app.mount("/images", StaticFiles(directory=str(images_dir)), name="images")
