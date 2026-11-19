from __future__ import annotations

import os
import uuid
from typing import AsyncGenerator, List

from app.core.config import settings
from app.services.data_store import store
from app.services.hardware import recommend_build, serialize_product
from app.services.vector_store import Document, SimpleVectorStore


class ChatEngine:
    def __init__(self) -> None:
        self._store = SimpleVectorStore()
        self._system_prompt = (
            "Bạn là chuyên gia tư vấn phần cứng TechShop, lịch sự, chính xác và luôn trả lời bằng tiếng Việt. "
            "Ưu tiên đưa ra cấu hình, giá tham khảo, mã sản phẩm và liên kết nội bộ khi phù hợp."
        )

    async def train(self, texts: List[str]) -> dict:
        docs = [Document(id=str(uuid.uuid4()), text=text) for text in texts]
        self._store.add_documents(docs)
        return {"ingested": len(docs)}

    async def ask(self, question: str) -> dict:
        references = self._store.search(question)
        build = recommend_build(question)
        if build:
            return {
                "answer": self._format_build_response(question, build),
                "sources": [product.id for product in build["products"]],
            }

        context = "\n".join([doc.text for doc in references])
        response = await self._generate_response(question, context)
        return {"answer": response, "sources": [doc.id for doc in references]}

    async def stream_answer(self, question: str) -> AsyncGenerator[str, None]:
        response = await self.ask(question)
        answer = response["answer"]
        for start in range(0, len(answer), 32):
            yield answer[start : start + 32]

    async def _generate_response(self, question: str, context: str) -> str:
        inventory_context = self._inventory_summary(question)
        if context:
            return (
                f"{self._system_prompt}\n\n"
                f"Thông tin tham chiếu:\n{context}\n\n"
                f"{inventory_context}\n\n"
                f"Câu hỏi: {question}\n"
                "Trả lời: Dựa trên dữ liệu hiện có, tôi có thể ưu tiên các sản phẩm phù hợp trong kho."
            )
        if settings.llm_provider.lower() == "openai" and settings.openai_api_key:
            return (
                f"{self._system_prompt}\n\n{inventory_context}\n\nCâu hỏi: {question}\n"
                f"Trả lời: Hệ thống đã sẵn sàng kết nối OpenAI {settings.openai_model} nếu bạn cài SDK tương ứng."
            )
        if settings.llm_provider.lower() == "gemini" and settings.gemini_api_key:
            return (
                f"{self._system_prompt}\n\n{inventory_context}\n\nCâu hỏi: {question}\n"
                f"Trả lời: Hệ thống đã sẵn sàng kết nối Google Gemini {settings.gemini_model} nếu bạn cài SDK tương ứng."
            )
        return (
            f"{self._system_prompt}\n\n{inventory_context}\n\nCâu hỏi: {question}\n"
            "Trả lời: Hiện chưa có dữ liệu tham chiếu đủ mạnh, nhưng tôi vẫn có thể tư vấn theo ngân sách và nhu cầu cụ thể."
        )

    def _inventory_summary(self, question: str) -> str:
        if "pc" in question.lower() or "cấu hình" in question.lower():
            products = store.list_products(None, "linhkien")[:6]
            lines = [f"- #{product.id} {product.name}: {product.description}" for product in products]
            return "Kho linh kiện nổi bật:\n" + "\n".join(lines)
        return ""

    def _format_build_response(self, question: str, build: dict) -> str:
        lines = [
            self._system_prompt,
            "",
            f"**Câu hỏi:** {question}",
            "",
            f"**Gợi ý cấu hình:** {build['name']}",
            f"**Tổng giá:** {build['total_price']:,} ₫",
            "",
            "| Hạng mục | Sản phẩm | Giá |",
            "|---|---:|---:|",
        ]
        for product in build["products"]:
            lines.append(
                f"| {product.component_type or product.category} | [{product.name}](/products/{product.id}) (#{product.id}) | {product.price:,} ₫ |"
            )
        lines.append("")
        lines.append("**Ghi chú tương thích:**")
        if build["compatibility"]["warnings"]:
            lines.extend(f"- {warning}" for warning in build["compatibility"]["warnings"])
        else:
            lines.append("- Cấu hình tương thích tốt và đã được cân bằng theo công suất.")
        lines.append("")
        lines.append("Nếu bạn muốn, tôi có thể tối ưu lại theo ưu tiên gaming, đồ hoạ hoặc văn phòng.")
        return "\n".join(lines)


chat_engine = ChatEngine()
