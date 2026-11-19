from __future__ import annotations

import hashlib
import json
import itertools
import os
import re
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any, Dict, List, Optional
from app.core.paths import get_repo_root


def hash_password(password: str) -> str:
    """Hash password using SHA-256 with a fixed salt prefix."""
    salted = f"laptopai_salt_{password}_2026"
    return hashlib.sha256(salted.encode()).hexdigest()


def verify_password(password: str, hashed: str) -> bool:
    return hash_password(password) == hashed


@dataclass
class User:
    id: int
    email: str
    password: str  # hashed
    full_name: str
    role: str
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())
    points: int = 0
    addresses: List[str] = field(default_factory=list)


@dataclass
class Product:
    id: int
    name: str
    sku: str
    price: float
    category: str
    stock: int
    description: str
    product_type: str = "component"
    component_type: str | None = None
    technical_attributes: Dict[str, Any] = field(default_factory=dict)
    estimated_wattage: int = 0
    image_urls: List[str] = field(default_factory=list)
    source_url: str | None = None
    source: str | None = None


@dataclass
class OrderItem:
    product_id: int
    qty: int
    product_name: str = ""
    unit_price: float = 0.0


@dataclass
class Order:
    id: int
    user_id: int
    phone: str
    shipping_address: str
    items: List[OrderItem] = field(default_factory=list)
    status: str = "pending"
    total_price: float = 0.0
    payment_method: str = 'cod'
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())
    note: str = ''
    coupon_code: str = ''
    discount_amount: float = 0.0
    points_used: int = 0
    points_earned: int = 0


@dataclass
class Review:
    id: int
    product_id: int
    user_id: int
    user_name: str
    rating: int  # 1-5
    comment: str
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())


@dataclass
class Coupon:
    code: str
    discount_percent: int  # e.g. 10 = 10%
    min_order: float = 0.0
    is_active: bool = True
    description: str = ''


@dataclass
class SupportTicket:
    id: int
    user_id: int
    user_name: str
    order_id: int
    subject: str
    message: str
    status: str = 'pending' # pending, resolved
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())


@dataclass
class PreOrder:
    id: int
    user_id: int
    product_id: int
    phone: str
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())


@dataclass
class StoreAppointment:
    id: int
    user_name: str
    phone: str
    store_location: str
    date: str
    time: str
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())


class InMemoryStore:
    def __init__(self) -> None:
        self._user_id = itertools.count(1)
        self._order_id = itertools.count(1)
        self._product_id_counter = 0
        self._review_id = itertools.count(1)
        self._ticket_id = itertools.count(1)
        self._preorder_id = itertools.count(1)
        self._appointment_id = itertools.count(1)
        self.users: Dict[int, User] = {}
        self.products: Dict[int, Product] = {}
        self.orders: Dict[int, Order] = {}
        self.reviews: Dict[int, Review] = {}
        self.coupons: Dict[str, Coupon] = {}
        self.support_tickets: Dict[int, SupportTicket] = {}
        self.preorders: Dict[int, PreOrder] = {}
        self.appointments: Dict[int, StoreAppointment] = {}
        self.subscribers: List[str] = []
        self.notifications: List[Dict[str, Any]] = []
        if not self._load_from_disk():
            self._seed()
            self.persist()

    @property
    def _storage_file(self) -> Path:
        override = os.environ.get("LAPTOPAI_STORE_FILE")
        if override:
            return Path(override)
        repo_root = get_repo_root()
        db_dir = repo_root / "database"
        db_dir.mkdir(parents=True, exist_ok=True)
        return db_dir / "runtime_store.json"

    def persist(self) -> None:
        try:
            data = {
                "users": [u.__dict__ for u in self.users.values()],
                "products": [p.__dict__ for p in self.products.values()],
                "orders": [
                    {
                        **o.__dict__,
                        "items": [it.__dict__ for it in o.items]
                    }
                    for o in self.orders.values()
                ],
                "reviews": [r.__dict__ for r in self.reviews.values()],
                "coupons": [c.__dict__ for c in self.coupons.values()],
                "support_tickets": [t.__dict__ for t in self.support_tickets.values()],
                "preorders": [po.__dict__ for po in self.preorders.values()],
                "appointments": [apt.__dict__ for apt in self.appointments.values()],
                "subscribers": self.subscribers,
                "notifications": self.notifications,
            }
            with open(self._storage_file, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
        except Exception:
            pass

    def _load_from_disk(self) -> bool:
        path = self._storage_file
        if not path.exists():
            return False
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)

            if not data or not data.get("users"):
                return False

            self.users = {u["id"]: User(**u) for u in data.get("users", [])}
            self.products = {p["id"]: Product(**p) for p in data.get("products", [])}
            self.orders = {}
            for o in data.get("orders", []):
                items = [OrderItem(**it) for it in o.pop("items", [])]
                self.orders[o["id"]] = Order(**o, items=items)

            self.reviews = {r["id"]: Review(**r) for r in data.get("reviews", [])}
            self.coupons = {c["code"]: Coupon(**c) for c in data.get("coupons", [])}
            self.support_tickets = {t["id"]: SupportTicket(**t) for t in data.get("support_tickets", [])}
            self.preorders = {po["id"]: PreOrder(**po) for po in data.get("preorders", [])}
            self.appointments = {apt["id"]: StoreAppointment(**apt) for apt in data.get("appointments", [])}
            self.subscribers = data.get("subscribers", [])
            self.notifications = data.get("notifications", [])

            max_user = max([u.id for u in self.users.values()] or [0])
            self._user_id = itertools.count(max_user + 1)

            max_order = max([o.id for o in self.orders.values()] or [0])
            self._order_id = itertools.count(max_order + 1)

            max_prod = max([p.id for p in self.products.values()] or [0])
            self._product_id_counter = max_prod

            max_rev = max([r.id for r in self.reviews.values()] or [0])
            self._review_id = itertools.count(max_rev + 1)

            max_t = max([t.id for t in self.support_tickets.values()] or [0])
            self._ticket_id = itertools.count(max_t + 1)

            max_po = max([po.id for po in self.preorders.values()] or [0])
            self._preorder_id = itertools.count(max_po + 1)

            max_apt = max([apt.id for apt in self.appointments.values()] or [0])
            self._appointment_id = itertools.count(max_apt + 1)

            return True
        except Exception:
            return False

    def _add_product(
        self,
        name: str,
        sku: str,
        price: float,
        category: str,
        stock: int,
        description: str,
        product_type: str = "component",
        component_type: str | None = None,
        technical_attributes: Dict[str, Any] | None = None,
        estimated_wattage: int = 0,
        image_urls: List[str] | None = None,
        source_url: str | None = None,
        source: str | None = None,
    ) -> Product:
        self._product_id_counter += 1
        product_id = self._product_id_counter
        p = Product(
            id=product_id,
            name=name,
            sku=sku,
            price=price,
            category=category,
            stock=stock,
            description=description,
            product_type=product_type,
            component_type=component_type,
            technical_attributes=technical_attributes or {},
            estimated_wattage=estimated_wattage,
            image_urls=image_urls or [],
            source_url=source_url,
            source=source,
        )
        self.products[product_id] = p
        return p

    def _extract_price(self, raw_price: str | float | int | None) -> float:
        if raw_price is None:
            return 0.0
        if isinstance(raw_price, (int, float)):
            return float(raw_price)
        matches = re.findall(r"\d[\d,.]*", raw_price)
        for match in matches:
            normalized = match.replace(".", "").replace(",", "")
            if normalized.isdigit():
                value = float(normalized)
                if value >= 10000:
                    return value
        return 0.0

    def _infer_product_meta(self, name: str, description: str) -> tuple[str, str | None, dict[str, Any], int]:
        text = f"{name} {description}".lower()

        if "dịch vụ" in text:
            return "service", None, {}, 0

        if "laptop" in text:
            specs = {}
            spec_match = re.search(r"\(([^)]{6,180})\)", name)
            if spec_match:
                specs["summary"] = spec_match.group(1)
            return "laptop", None, specs, 90

        if "pc" in text:
            specs = {}
            cpu_match = re.search(r"(ryzen\s*[\w\s\d]+|core\s*i[3579][^\-\(\)]*|i[3579]-?\d{3,5}[a-z]?)", text, re.IGNORECASE)
            gpu_match = re.search(r"(rtx\s*\d{3,4}|rx\s*\d{3,4}|gtx\s*\d{3,4})", text, re.IGNORECASE)
            if cpu_match:
                specs["cpu_hint"] = cpu_match.group(1).strip()
            if gpu_match:
                specs["gpu_hint"] = gpu_match.group(1).strip().upper()
            return "pc", None, specs, 320

        component_type = None
        if any(keyword in text for keyword in ["mainboard", "motherboard", "bo mạch chủ", "bo mach chu"]):
            component_type = "motherboard"
        elif any(keyword in text for keyword in ["cpu", "ryzen", "core i", "intel core", "amd ryzen"]):
            component_type = "cpu"
        elif any(keyword in text for keyword in ["vga", "rtx", "rx ", "graphics card", "card đồ hoạ", "card do hoa"]):
            component_type = "gpu"
        elif any(keyword in text for keyword in ["ram", "ddr4", "ddr5", "vengeance", "trident"]):
            component_type = "ram"
        elif any(keyword in text for keyword in ["ssd", "nvme", "hdd", "storage", "ổ cứng", "o cung"]):
            component_type = "storage"
        elif any(keyword in text for keyword in ["psu", "nguồn", "power supply", "thor"]):
            component_type = "psu"
        elif any(keyword in text for keyword in ["case", "vỏ case", "vo case"]):
            component_type = "case"
        elif any(keyword in text for keyword in ["chuột", "mouse", "bàn phím", "keyboard", "lót chuột", "pad", "loa", "headset"]):
            component_type = "accessory"

        return "component", component_type, {}, 10 if component_type else 0

    def _ingest_crawled_products(self) -> None:
        root_dir = get_repo_root()
        data_file = root_dir / "Data" / "crawled_data" / "xgear" / "xgear_products.json"
        if not data_file.exists():
            return

        try:
            raw_items = json.loads(data_file.read_text(encoding="utf-8"))
        except Exception:
            return

        for item in raw_items:
            name = str(item.get("name") or "").strip()
            description = str(item.get("description") or "").strip()
            if not name or "dịch vụ" in name.lower():
                continue

            price = self._extract_price(item.get("price"))
            if price <= 0:
                continue

            product_type, component_type, technical_attributes, estimated_wattage = self._infer_product_meta(name, description)
            if product_type == "service":
                continue

            sku = str(item.get("id") or item.get("url") or name).split("/")[-1].upper()[:50]
            category = "laptop" if product_type == "laptop" else ("pc" if product_type == "pc" else "linhkien")
            existing_name = next((product for product in self.products.values() if product.name == name), None)
            if existing_name:
                continue

            # map remote images first
            image_urls = list(item.get("images") or [])[:8]

            # map local images (Data/images) to served static paths '/images/...'
            local_images = list(item.get("local_images") or [])
            for local in local_images:
                try:
                    rel = str(local).replace("\\", "/").lstrip("/")
                    parts = rel.split("/", 1)
                    if len(parts) == 2 and parts[0].lower() == "images":
                        rest = parts[1]
                        repo_root = get_repo_root()
                        candidate = repo_root / "Data" / "images" / rest
                        if candidate.exists():
                            image_urls.append(f"/images/{rest}")
                except Exception:
                    continue

            self._add_product(
                name=name,
                sku=sku,
                price=price,
                category=category,
                stock=12 if product_type == "laptop" else 8,
                description=description[:500] if description else name,
                product_type=product_type,
                component_type=component_type,
                technical_attributes={
                    **technical_attributes,
                    "sourcePrice": item.get("price"),
                },
                estimated_wattage=estimated_wattage,
                image_urls=image_urls,
                source_url="",
                source="LaptopAI",
            )

    def _seed(self) -> None:
        self.create_user(
            email="admin@techshop.vn",
            password="Admin@123",
            full_name="Quản trị viên",
            role="admin",
        )
        sample_user = self.create_user(
            email="user@techshop.vn",
            password="User@1234",
            full_name="Khách hàng mẫu",
            role="user",
        )
        sample_user.points = 100
        
        self.notifications = [
            {"id": 1, "message": "Chào mừng bạn đến với hệ thống LaptopAI!", "user_id": None, "created_at": datetime.now().isoformat()},
            {"id": 2, "message": "Khuyến mãi tưng bừng mùa hè giảm đến 20%", "user_id": None, "created_at": datetime.now().isoformat()},
            {"id": 3, "message": "Chương trình tích điểm đổi quà đã bắt đầu", "user_id": None, "created_at": datetime.now().isoformat()},
        ]

        self._add_product(
            "Laptop Gaming Titan",
            "LP-GAM-001",
            21990000,
            "laptop",
            10,
            "Laptop gaming hiệu năng cao, phù hợp chiến game và làm việc đa nhiệm.",
            product_type="laptop",
            technical_attributes={"cpu": "Intel Core i7", "gpu": "RTX 4060", "ram": "16GB", "storage": "1TB SSD"},
        )
        self._add_product(
            "Laptop Office Air",
            "LP-OFF-002",
            15990000,
            "laptop",
            14,
            "Laptop mỏng nhẹ cho văn phòng, học tập và di chuyển hằng ngày.",
            product_type="laptop",
            technical_attributes={"cpu": "Intel Core i5", "ram": "8GB", "storage": "512GB SSD"},
        )
        self._add_product(
            "PC Creator Pro",
            "PC-CR-010",
            33900000,
            "pc",
            5,
            "PC dựng sẵn tối ưu cho thiết kế đồ họa và dựng video.",
            product_type="pc",
            technical_attributes={"cpu": "AMD Ryzen 7", "gpu": "RTX 4070", "ram": "32GB", "storage": "1TB NVMe"},
        )

        self._add_product(
            "CPU AMD Ryzen 5 5600",
            "CPU-AMD-5600",
            2890000,
            "linhkien",
            30,
            "CPU 6 nhân 12 luồng, hiệu năng ổn định cho gaming và làm việc.",
            component_type="cpu",
            technical_attributes={"socket": "AM4", "cores": 6, "threads": 12},
            estimated_wattage=65,
        )
        self._add_product(
            "CPU Intel Core i5-13400F",
            "CPU-INTEL-13400F",
            4390000,
            "linhkien",
            26,
            "CPU Intel hiệu năng tốt cho gaming và đa nhiệm.",
            component_type="cpu",
            technical_attributes={"socket": "LGA1700", "cores": 10, "threads": 16},
            estimated_wattage=148,
        )
        self._add_product(
            "CPU AMD Ryzen 5 7600",
            "CPU-AMD-7600",
            5690000,
            "linhkien",
            16,
            "CPU AM5 thế hệ mới, phù hợp build gaming và content.",
            component_type="cpu",
            technical_attributes={"socket": "AM5", "cores": 6, "threads": 12},
            estimated_wattage=65,
        )
        self._add_product(
            "Mainboard B550M Pro",
            "MB-B550M-01",
            2490000,
            "linhkien",
            18,
            "Mainboard Micro-ATX socket AM4, phù hợp build tầm trung.",
            component_type="motherboard",
            technical_attributes={"socket": "AM4", "form_factor": "Micro-ATX", "memory_types": ["DDR4"]},
            estimated_wattage=40,
        )
        self._add_product(
            "Mainboard B760M DDR4",
            "MB-B760M-01",
            3290000,
            "linhkien",
            14,
            "Mainboard LGA1700 hỗ trợ RAM DDR4, form factor Micro-ATX.",
            component_type="motherboard",
            technical_attributes={"socket": "LGA1700", "form_factor": "Micro-ATX", "memory_types": ["DDR4"]},
            estimated_wattage=40,
        )
        self._add_product(
            "Mainboard B650M WiFi",
            "MB-B650M-01",
            4590000,
            "linhkien",
            12,
            "Mainboard AM5 hỗ trợ DDR5 và Wi-Fi tích hợp.",
            component_type="motherboard",
            technical_attributes={"socket": "AM5", "form_factor": "Micro-ATX", "memory_types": ["DDR5"]},
            estimated_wattage=40,
        )
        self._add_product(
            "RAM DDR4 16GB 3200",
            "RAM-DDR4-16",
            1190000,
            "linhkien",
            42,
            "RAM DDR4 16GB bus 3200 cho build tiết kiệm và ổn định.",
            component_type="ram",
            technical_attributes={"memory_type": "DDR4", "capacity_gb": 16},
            estimated_wattage=8,
        )
        self._add_product(
            "RAM DDR4 32GB 3600",
            "RAM-DDR4-32",
            2290000,
            "linhkien",
            18,
            "RAM 32GB cho người dùng làm việc nặng và đa nhiệm.",
            component_type="ram",
            technical_attributes={"memory_type": "DDR4", "capacity_gb": 32},
            estimated_wattage=10,
        )
        self._add_product(
            "RAM DDR5 16GB 5600",
            "RAM-DDR5-16",
            1590000,
            "linhkien",
            20,
            "RAM DDR5 tối ưu cho nền tảng AM5 và gaming thế hệ mới.",
            component_type="ram",
            technical_attributes={"memory_type": "DDR5", "capacity_gb": 16},
            estimated_wattage=8,
        )
        self._add_product(
            "VGA RTX 4060 8GB",
            "VGA-RTX4060",
            8990000,
            "linhkien",
            10,
            "Card đồ hoạ cho gaming và đồ hoạ.",
            component_type="gpu",
            technical_attributes={"vram": "8GB"},
            estimated_wattage=220,
        )
        self._add_product(
            "VGA RX 7600 8GB",
            "VGA-RX7600",
            7990000,
            "linhkien",
            8,
            "Card đồ hoạ Radeon cho gaming 1080p.",
            component_type="gpu",
            technical_attributes={"vram": "8GB"},
            estimated_wattage=165,
        )
        self._add_product(
            "SSD NVMe 1TB",
            "SSD-1TB-900",
            1690000,
            "linhkien",
            30,
            "SSD tốc độ cao, rút ngắn thời gian khởi động và tải game.",
            component_type="storage",
            technical_attributes={"interface": "NVMe PCIe 4.0", "capacity": "1TB"},
            estimated_wattage=5,
        )
        self._add_product(
            "Case Mid Tower Pro",
            "CASE-ATX-01",
            1090000,
            "linhkien",
            20,
            "Case thoáng khí, hỗ trợ nhiều form factor mainboard phổ biến.",
            component_type="case",
            technical_attributes={"supported_form_factors": ["ATX", "Micro-ATX", "Mini-ITX"], "max_gpu_length": "340mm"},
        )
        self._add_product(
            "PSU 650W Bronze",
            "PSU-650-01",
            1390000,
            "linhkien",
            22,
            "Nguồn 650W ổn định cho build gaming tầm trung.",
            component_type="psu",
            technical_attributes={"wattage": 650, "certification": "80+ Bronze"},
        )
        self._add_product(
            "PSU 750W Gold",
            "PSU-750-01",
            1990000,
            "linhkien",
            15,
            "Nguồn 750W chuẩn Gold phù hợp các build nâng cấp mạnh hơn.",
            component_type="psu",
            technical_attributes={"wattage": 750, "certification": "80+ Gold"},
        )

        self._ingest_crawled_products()

        self.coupons['LAPTOP10'] = Coupon(code='LAPTOP10', discount_percent=10, min_order=5000000, description='Giảm 10% đơn từ 5 triệu')
        self.coupons['NEWUSER'] = Coupon(code='NEWUSER', discount_percent=5, min_order=0, description='Ưu đãi khách mới 5%')
        self.coupons['SUMMER20'] = Coupon(code='SUMMER20', discount_percent=20, min_order=10000000, description='Khuyến mãi hè giảm 20% đơn từ 10 triệu')

        # Seed sample orders for warranty lookup and test
        order1 = Order(
            id=next(self._order_id),
            user_id=sample_user.id,
            phone="0987654321",
            shipping_address="123 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh",
            items=[
                OrderItem(product_id=1, qty=1, product_name="Laptop Gaming Titan", unit_price=21990000)
            ],
            status="delivered",
            total_price=21990000,
            payment_method="bank",
            created_at=(datetime.now() - timedelta(days=60)).isoformat(),
            note="Giao hàng giờ hành chính"
        )
        self.orders[order1.id] = order1

        order2 = Order(
            id=next(self._order_id),
            user_id=sample_user.id,
            phone="0987654321",
            shipping_address="123 Nguyễn Trãi, Quận 1, TP. Hồ Chí Minh",
            items=[
                OrderItem(product_id=10, qty=1, product_name="VGA RTX 4060 8GB", unit_price=8990000),
                OrderItem(product_id=8, qty=2, product_name="RAM DDR4 16GB 3200", unit_price=1190000)
            ],
            status="delivered",
            total_price=11370000,
            payment_method="cod",
            created_at=(datetime.now() - timedelta(days=120)).isoformat(),
            note="Linh kiện lắp ráp tại nhà"
        )
        self.orders[order2.id] = order2

        self.create_support_ticket(user_id=sample_user.id, user_name=sample_user.full_name, order_id=1, subject="Hỗ trợ đổi trả", message="Sản phẩm bị lỗi màn hình.")
        self.create_support_ticket(user_id=sample_user.id, user_name=sample_user.full_name, order_id=2, subject="Câu hỏi bảo hành", message="Thời gian bảo hành như thế nào?")

        # Seed sample reviews
        self.create_review(
            product_id=1,
            user_id=sample_user.id,
            user_name=sample_user.full_name,
            rating=5,
            comment="Máy build rất đầm tay, màn hình 165Hz sắc nét, tản nhiệt tốt khi chơi game nặng. Giao hàng hỏa tốc rất nhanh!"
        )
        self.create_review(
            product_id=10,
            user_id=sample_user.id,
            user_name=sample_user.full_name,
            rating=5,
            comment="VGA RTX 4060 chính hãng nguyên seal, render video và chơi Cyberpunk 2077 mượt mà. Đáng tiền!"
        )

    # ─────────────────── USER ───────────────────

    def create_user(self, email: str, password: str, full_name: str, role: str) -> User:
        user = User(
            id=next(self._user_id),
            email=email,
            password=hash_password(password),
            full_name=full_name,
            role=role,
        )
        self.users[user.id] = user
        self.persist()
        return user

    def find_user_by_email(self, email: str) -> User | None:
        return next((u for u in self.users.values() if u.email.strip().lower() == (email or "").strip().lower()), None)

    def get_user(self, user_id: int) -> User | None:
        return self.users.get(user_id)

    def list_users(self) -> List[User]:
        return list(self.users.values())

    def update_user(self, user_id: int, full_name: str | None = None, role: str | None = None) -> User | None:
        user = self.users.get(user_id)
        if not user:
            return None
        if full_name is not None:
            user.full_name = full_name
        if role is not None:
            user.role = role
        self.persist()
        return user

    def update_user_profile(self, user_id: int, full_name: str | None = None, phone: str | None = None, address: str | None = None) -> User | None:
        user = self.users.get(user_id)
        if not user:
            return None
        if full_name is not None:
            user.full_name = full_name
        if address is not None and address not in user.addresses:
            user.addresses.append(address)
        self.persist()
        return user

    def change_user_password(self, user_id: int, new_password: str) -> bool:
        user = self.users.get(user_id)
        if not user:
            return False
        user.password = hash_password(new_password)
        self.persist()
        return True

    def delete_user(self, user_id: int) -> bool:
        if user_id not in self.users:
            return False
        del self.users[user_id]
        self.persist()
        return True

    # ─────────────────── PRODUCT ───────────────────

    def list_products(
        self,
        query: str | None = None,
        category: str | None = None,
        component_type: str | None = None,
        product_type: str | None = None,
    ) -> List[Product]:
        items = list(self.products.values())
        if query:
            needle = query.lower().strip()
            items = [
                product
                for product in items
                if needle in product.name.lower()
                or needle in product.sku.lower()
                or needle in product.description.lower()
            ]
        if category:
            cat = category.lower().strip()
            if cat in ("accessory", "gear", "phukien"):
                accessory_types = {"accessory", "keyboard", "mouse", "audio", "networking", "software"}
                items = [p for p in items if p.component_type and p.component_type.lower() in accessory_types]
            else:
                # If category matches category, product_type or component_type (e.g. 'cpu', 'gpu', 'monitor', 'laptop', 'pc', 'linhkien')
                items = [
                    p for p in items
                    if (p.category and p.category.lower() == cat)
                    or (p.product_type and p.product_type.lower() == cat)
                    or (p.component_type and p.component_type.lower() == cat)
                ]
        if component_type:
            comp = component_type.lower().strip()
            items = [p for p in items if p.component_type and p.component_type.lower() == comp]
        if product_type:
            pt = product_type.lower().strip()
            items = [p for p in items if p.product_type and p.product_type.lower() == pt]
        return items

    def get_product(self, product_id: int) -> Product | None:
        return self.products.get(product_id)

    def create_product(
        self,
        name: str,
        sku: str,
        price: float,
        category: str,
        stock: int,
        description: str,
        product_type: str = "laptop",
        component_type: str | None = None,
        technical_attributes: Dict[str, Any] | None = None,
        estimated_wattage: int = 0,
    ) -> Product:
        p = self._add_product(
            name=name,
            sku=sku,
            price=price,
            category=category,
            stock=stock,
            description=description,
            product_type=product_type,
            component_type=component_type,
            technical_attributes=technical_attributes or {},
            estimated_wattage=estimated_wattage,
        )
        self.persist()
        return p

    def update_product(
        self,
        product_id: int,
        name: str | None = None,
        price: float | None = None,
        stock: int | None = None,
        description: str | None = None,
        category: str | None = None,
    ) -> Product | None:
        p = self.products.get(product_id)
        if not p:
            return None
        if name is not None:
            p.name = name
        if price is not None:
            p.price = price
        if stock is not None:
            p.stock = stock
        if description is not None:
            p.description = description
        if category is not None:
            p.category = category
        self.persist()
        return p

    def delete_product(self, product_id: int) -> bool:
        if product_id not in self.products:
            return False
        del self.products[product_id]
        self.persist()
        return True

    # ─────────────────── ORDER ───────────────────

    def create_order(self, user_id, phone, shipping_address, items, payment_method='cod', note: str = '', use_points: int = 0, coupon: "Coupon | None" = None) -> Order:
        subtotal = sum(item.unit_price * item.qty for item in items)
        total = subtotal

        discount_amount = 0.0
        if coupon:
            discount_amount = round(subtotal * coupon.discount_percent / 100)
            total -= discount_amount

        user = self.get_user(user_id)
        points_used = 0
        if user and use_points > 0:
            # 1 điểm = 1.000đ; chỉ trừ số điểm thực sự cần dùng, không đốt điểm dư
            points_used = min(int(use_points), int(user.points), int(-(-total // 1000)))
            points_used = max(points_used, 0)
            user.points -= points_used
            total = max(0, total - points_used * 1000)

        points_earned = int(total * 0.01 / 1000)
        if user:
            user.points += points_earned

        order = Order(
            id=next(self._order_id),
            user_id=user_id,
            phone=phone,
            shipping_address=shipping_address,
            items=items,
            status="pending",
            total_price=total,
            payment_method=payment_method,
            note=note,
            coupon_code=coupon.code if coupon else '',
            discount_amount=discount_amount,
            points_used=points_used,
            points_earned=points_earned if user else 0,
        )
        self.orders[order.id] = order
        self.persist()
        return order

    def list_orders_for_user(self, user_id: int) -> List[Order]:
        return [o for o in self.orders.values() if o.user_id == user_id]

    def list_orders(self) -> List[Order]:
        return list(self.orders.values())

    def get_order(self, order_id: int) -> Order | None:
        return self.orders.get(order_id)

    def update_order_status(self, order_id: int, status: str) -> Order | None:
        order = self.orders.get(order_id)
        if not order:
            return None
        # Restore stock + refund/revoke points when cancelling
        if status == 'cancelled' and order.status != 'cancelled':
            for item in order.items:
                product = self.products.get(item.product_id)
                if product:
                    product.stock += item.qty
            user = self.get_user(order.user_id)
            if user:
                user.points = max(0, user.points + order.points_used - order.points_earned)
        order.status = status
        self.persist()
        return order

    # ─────────────────── REVIEW ───────────────────

    def create_review(self, product_id, user_id, user_name, rating, comment) -> Review:
        r = Review(id=next(self._review_id), product_id=product_id, user_id=user_id,
                   user_name=user_name, rating=rating, comment=comment)
        self.reviews[r.id] = r
        self.persist()
        return r

    def get_reviews_for_product(self, product_id: int) -> List[Review]:
        return [r for r in self.reviews.values() if r.product_id == product_id]

    def list_all_reviews(self) -> List[Review]:
        return sorted(list(self.reviews.values()), key=lambda r: r.id, reverse=True)

    def get_review_by_user_product(self, user_id, product_id) -> Review | None:
        return next((r for r in self.reviews.values() if r.user_id == user_id and r.product_id == product_id), None)

    def delete_review(self, review_id: int) -> bool:
        if review_id not in self.reviews:
            return False
        del self.reviews[review_id]
        self.persist()
        return True

    # ─────────────────── COUPON ───────────────────

    def create_coupon(self, code: str, discount_percent: int, min_order: float, description: str) -> Coupon:
        c = Coupon(code=code.upper(), discount_percent=discount_percent, min_order=min_order, description=description)
        self.coupons[c.code] = c
        self.persist()
        return c

    def get_coupon(self, code: str) -> Coupon | None:
        return self.coupons.get(code.upper())

    def list_coupons(self) -> List[Coupon]:
        return list(self.coupons.values())

    def delete_coupon(self, code: str) -> bool:
        c = code.upper()
        if c in self.coupons:
            del self.coupons[c]
            self.persist()
            return True
        return False

    # ─────────────────── SUPPORT TICKET ───────────────────

    def create_support_ticket(self, user_id: int, user_name: str, order_id: int, subject: str, message: str) -> SupportTicket:
        t = SupportTicket(id=next(self._ticket_id), user_id=user_id, user_name=user_name, order_id=order_id, subject=subject, message=message)
        self.support_tickets[t.id] = t
        self.persist()
        return t

    def list_support_tickets(self) -> List[SupportTicket]:
        return list(self.support_tickets.values())

    def update_ticket_status(self, ticket_id: int, status: str) -> SupportTicket | None:
        t = self.support_tickets.get(ticket_id)
        if t:
            t.status = status
            self.persist()
            return t
        return None

    # ─────────────────── EXTRA ───────────────────

    def add_subscriber(self, email: str) -> None:
        if email not in self.subscribers:
            self.subscribers.append(email)
            self.persist()

    def get_user_notifications(self, user_id: int) -> List[Dict[str, Any]]:
        return [n for n in self.notifications if n.get("user_id") is None or n.get("user_id") == user_id]

    def add_user_address(self, user_id: int, address: str) -> bool:
        user = self.get_user(user_id)
        if user:
            if address not in user.addresses:
                user.addresses.append(address)
            return True
        return False

    def search_warranty(self, phone_or_order_id: str) -> List[Dict[str, Any]]:
        results = []
        term = str(phone_or_order_id or "").strip()
        if not term:
            return results

        for order in self.orders.values():
            match_order_id = str(order.id) == term
            match_phone = order.phone == term or (len(term) >= 4 and term in order.phone)
            if match_order_id or match_phone:
                customer = self.get_user(order.user_id)
                customer_name = customer.full_name if customer else "Khách hàng"
                try:
                    created_dt = datetime.fromisoformat(order.created_at) if order.created_at else datetime.now()
                except Exception:
                    created_dt = datetime.now()

                for idx, item in enumerate(order.items):
                    p_name_lower = item.product_name.lower()
                    if "laptop" in p_name_lower or "pc" in p_name_lower:
                        warranty_months = 24
                    elif "vga" in p_name_lower or "rtx" in p_name_lower or "cpu" in p_name_lower or "mainboard" in p_name_lower or "ram" in p_name_lower:
                        warranty_months = 36
                    else:
                        warranty_months = 12

                    expiry_dt = created_dt + timedelta(days=int(warranty_months * 30.4))
                    now = datetime.now()
                    is_active = now <= expiry_dt
                    days_remaining = max(0, (expiry_dt - now).days) if is_active else 0
                    total_days = max(1, (expiry_dt - created_dt).days)
                    days_used = max(0, (now - created_dt).days)
                    percent_used = min(100, max(0, int((days_used / total_days) * 100)))

                    serial = f"SN-LT-{order.id:03d}-{item.product_id:03d}-{idx+1:02d}"

                    results.append({
                        "order_id": order.id,
                        "product_id": item.product_id,
                        "product_name": item.product_name,
                        "unit_price": item.unit_price,
                        "qty": item.qty,
                        "phone": order.phone,
                        "customer_name": customer_name,
                        "created_at": order.created_at,
                        "start_date": created_dt.strftime("%d/%m/%Y"),
                        "expiry_date": expiry_dt.strftime("%d/%m/%Y"),
                        "warranty_months": warranty_months,
                        "serial_number": serial,
                        "is_active": is_active,
                        "status": "active" if is_active else "expired",
                        "status_label": "Còn hạn bảo hành chính hãng" if is_active else "Hết hạn bảo hành",
                        "remaining_days": days_remaining,
                        "percent_used": percent_used,
                        "warranty_type": "Bảo hành 1 đổi 1 trong 30 ngày & BH hãng " + str(warranty_months) + " tháng",
                        "shipping_address": order.shipping_address
                    })
        return results

    def create_preorder(self, user_id: int, product_id: int, phone: str) -> PreOrder:
        po = PreOrder(
            id=next(self._preorder_id),
            user_id=user_id,
            product_id=product_id,
            phone=phone
        )
        self.preorders[po.id] = po
        self.persist()
        return po

    def create_appointment(self, user_name: str, phone: str, store_location: str, date: str, time: str) -> StoreAppointment:
        apt = StoreAppointment(
            id=next(self._appointment_id),
            user_name=user_name,
            phone=phone,
            store_location=store_location,
            date=date,
            time=time
        )
        self.appointments[apt.id] = apt
        self.persist()
        return apt

    def get_user_tier(self, user_id: int) -> str:
        total_spent = sum(order.total_price for order in self.orders.values() if order.user_id == user_id and order.status != 'cancelled')
        if total_spent >= 50000000:
            return 'Kim Cương'
        elif total_spent >= 20000000:
            return 'Vàng'
        return 'Bạc'

    def get_analytics_summary(self) -> Dict[str, Any]:
        revenue_by_category = {}
        customer_spending = {}
        
        for order in self.orders.values():
            if order.status != 'cancelled':
                if order.user_id not in customer_spending:
                    customer_spending[order.user_id] = 0
                customer_spending[order.user_id] += order.total_price
                
                for item in order.items:
                    product = self.get_product(item.product_id)
                    if product:
                        cat = product.category
                        if cat not in revenue_by_category:
                            revenue_by_category[cat] = 0
                        revenue_by_category[cat] += item.qty * item.unit_price

        top_customers_ids = sorted(customer_spending.keys(), key=lambda uid: customer_spending[uid], reverse=True)[:5]
        top_customers = []
        for uid in top_customers_ids:
            u = self.get_user(uid)
            top_customers.append({
                "user_id": uid,
                "name": u.full_name if u else "Unknown",
                "total_spent": customer_spending[uid]
            })

        return {
            "revenue_by_category": revenue_by_category,
            "top_customers": top_customers
        }

store = InMemoryStore()
