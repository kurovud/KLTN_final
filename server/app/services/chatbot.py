from __future__ import annotations

import json
import os
import re
import uuid
from pathlib import Path
from typing import Any, AsyncGenerator, Dict, List

from app.core.config import settings
from app.core.paths import get_repo_root
from app.services.data_store import store
from app.services.hardware import recommend_build, serialize_product
from app.services.vector_store import Document, SimpleVectorStore


class ChatEngine:
    def __init__(self) -> None:
        self._store = SimpleVectorStore()
        self._kb_entries: List[Dict[str, Any]] = []
        self._system_prompt = (
            "Bạn là chuyên gia tư vấn phần cứng và chính sách của hệ thống LaptopAI (AI BUILD - Smart PC Store & AI Advisor), "
            "lịch sự, chính xác và luôn trả lời bằng tiếng Việt. "
            "Ưu tiên đưa ra cấu hình, giá niêm yết VND tròn, mã sản phẩm, chính sách bảo hành/thanh toán SePay và liên kết nội bộ khi phù hợp."
        )
        self.reload_knowledge_base()

    def reload_knowledge_base(self) -> Dict[str, Any]:
        """
        Tự động kéo và nạp toàn bộ Knowledge Base chính thức từ thư mục Data/:
        - Data/KNOWLEDGE_BASE_CHINH_SACH_LAPTOPAI.md (Chính sách bảo hành, đổi trả, giao vận, thanh toán SePay, FAQ)
        - Data/ai_corpus/ai_qa_dataset.jsonl (Cặp câu hỏi & trả lời huấn luyện AI)
        - Data/ai_corpus/rag_knowledge_corpus.jsonl (Tài liệu RAG sản phẩm & tư vấn cấu hình)
        - Data/ai_knowledge_modules/02_troubleshooting_guides/pc_troubleshooting_kb.json
        """
        repo_root = get_repo_root()
        data_dir = repo_root / "Data"
        docs: List[Document] = []
        entries: List[Dict[str, Any]] = []

        # 1. Nạp KNOWLEDGE_BASE_CHINH_SACH_LAPTOPAI.md
        md_file = data_dir / "KNOWLEDGE_BASE_CHINH_SACH_LAPTOPAI.md"
        if md_file.exists():
            try:
                raw_md = md_file.read_text(encoding="utf-8")
                sections = re.split(r"\n(?=##\s+|\###\s+)", raw_md)
                for idx, sec in enumerate(sections):
                    clean_sec = sec.strip()
                    if len(clean_sec) < 30:
                        continue
                    first_line = clean_sec.splitlines()[0].lstrip("# ").strip()
                    doc_id = f"kb_policy_{idx+1}"
                    docs.append(Document(id=doc_id, text=clean_sec))
                    entries.append({
                        "id": doc_id,
                        "source": "KNOWLEDGE_BASE_CHINH_SACH_LAPTOPAI.md",
                        "category": "policy_faq",
                        "title": first_line[:120],
                        "content": clean_sec[:600],
                    })
            except Exception:
                pass

        # 2. Nạp Data/ai_corpus/ai_qa_dataset.jsonl
        qa_file = data_dir / "ai_corpus" / "ai_qa_dataset.jsonl"
        if qa_file.exists():
            try:
                with open(qa_file, "r", encoding="utf-8") as f:
                    for idx, line in enumerate(f):
                        if idx >= 150:
                            break
                        line = line.strip()
                        if not line:
                            continue
                        obj = json.loads(line)
                        q = str(obj.get("question") or obj.get("instruction") or "").strip()
                        a = str(obj.get("answer") or obj.get("output") or obj.get("response") or "").strip()
                        if q and a:
                            doc_id = f"kb_qa_{idx+1}"
                            text = f"Hỏi: {q}\nĐáp: {a}"
                            docs.append(Document(id=doc_id, text=text))
                            entries.append({
                                "id": doc_id,
                                "source": "ai_corpus/ai_qa_dataset.jsonl",
                                "category": obj.get("category") or "qa_advisor",
                                "title": q[:120],
                                "content": a[:600],
                            })
            except Exception:
                pass

        # 3. Nạp Data/ai_knowledge_modules/02_troubleshooting_guides/pc_troubleshooting_kb.json
        ts_file = data_dir / "ai_knowledge_modules" / "02_troubleshooting_guides" / "pc_troubleshooting_kb.json"
        if ts_file.exists():
            try:
                raw_ts = json.loads(ts_file.read_text(encoding="utf-8"))
                items = raw_ts if isinstance(raw_ts, list) else (raw_ts.get("items") or raw_ts.get("guides") or [])
                for idx, item in enumerate(items):
                    if not isinstance(item, dict):
                        continue
                    title = str(item.get("symptom") or item.get("title") or item.get("problem") or f"Troubleshooting #{idx+1}")
                    body = json.dumps(item, ensure_ascii=False)
                    doc_id = f"kb_troubleshoot_{idx+1}"
                    docs.append(Document(id=doc_id, text=f"{title}: {body}"))
                    entries.append({
                        "id": doc_id,
                        "source": "pc_troubleshooting_kb.json",
                        "category": "troubleshooting",
                        "title": title[:120],
                        "content": body[:600],
                    })
            except Exception:
                pass

        # 4. Nạp Data/ai_corpus/rag_knowledge_corpus.jsonl (Tài liệu RAG sản phẩm tiêu biểu)
        rag_file = data_dir / "ai_corpus" / "rag_knowledge_corpus.jsonl"
        if rag_file.exists():
            try:
                with open(rag_file, "r", encoding="utf-8") as f:
                    for idx, line in enumerate(f):
                        if idx >= 120:
                            break
                        line = line.strip()
                        if not line:
                            continue
                        obj = json.loads(line)
                        title = str(obj.get("title") or obj.get("name") or f"Tài liệu RAG #{idx+1}")
                        text = str(obj.get("text") or obj.get("content") or "")
                        if text:
                            doc_id = str(obj.get("id") or f"kb_rag_{idx+1}")
                            docs.append(Document(id=doc_id, text=f"{title}\n{text}"))
                            entries.append({
                                "id": doc_id,
                                "source": "ai_corpus/rag_knowledge_corpus.jsonl",
                                "category": obj.get("category") or "hardware_rag",
                                "title": title[:120],
                                "content": text[:500],
                            })
            except Exception:
                pass

        self._store = SimpleVectorStore()
        if docs:
            self._store.add_documents(docs)
        self._kb_entries = entries
        return {
            "totalDocuments": len(docs),
            "sourcesLoaded": [
                "KNOWLEDGE_BASE_CHINH_SACH_LAPTOPAI.md",
                "ai_corpus/ai_qa_dataset.jsonl",
                "ai_knowledge_modules/pc_troubleshooting_kb.json",
                "ai_corpus/rag_knowledge_corpus.jsonl",
            ],
        }

    def list_knowledge_entries(self) -> List[Dict[str, Any]]:
        if not self._kb_entries:
            self.reload_knowledge_base()
        return self._kb_entries

    async def train(self, texts: List[str]) -> dict:
        docs = [Document(id=str(uuid.uuid4()), text=text) for text in texts]
        self._store.add_documents(docs)
        for d in docs:
            self._kb_entries.insert(0, {
                "id": d.id,
                "source": "custom_training",
                "category": "custom",
                "title": d.text[:100],
                "content": d.text[:500],
            })
        return {"ingested": len(docs), "totalKnowledgeEntries": len(self._kb_entries)}

    async def ask(self, question: str) -> dict:
        if not self._kb_entries:
            self.reload_knowledge_base()
        references = self._store.search(question, limit=4)
        build = recommend_build(question)
        if build and any(k in question.lower() for k in ("build", "cấu hình", "triệu", "lắp pc", "dàn pc")):
            return {
                "answer": self._format_build_response(question, build),
                "sources": [product.id for product in build["products"]],
            }

        context = "\n\n---\n\n".join([doc.text for doc in references])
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
                f"**Tư vấn từ Hệ thống Tri thức (Knowledge Base) LaptopAI:**\n\n"
                f"{context}\n\n"
                f"{inventory_context}"
            ).strip()
        return (
            f"{self._system_prompt}\n\n{inventory_context}\n\n"
            f"Bạn có thể hỏi tôi về chính sách bảo hành 36 tháng, đổi trả 30 ngày, thanh toán SePay VietQR tự động hoặc tư vấn cấu hình PC 3D theo ngân sách."
        )

    def _inventory_summary(self, question: str) -> str:
        q_low = question.lower()
        if any(k in q_low for k in ("pc", "cấu hình", "laptop", "rtx", "cpu", "ram", "ssd", "giá")):
            products = store.list_products(None, None)[:5]
            lines = [f"- **#{product.id} {product.name}** — Giá: `{int(round(product.price)):,} ₫`" for product in products]
            return "\n**Sản phẩm nổi bật sẵn kho:**\n" + "\n".join(lines)
        return ""

    def _format_build_response(self, question: str, build: dict) -> str:
        total_p = int(round(float(build["total_price"] or 0)))
        lines = [
            self._system_prompt,
            "",
            f"**Câu hỏi:** {question}",
            "",
            f"**Gợi ý cấu hình:** {build['name']}",
            f"**Tổng giá:** {total_p:,} ₫",
            "",
            "| Hạng mục | Sản phẩm | Giá |",
            "|---|---:|---:|",
        ]
        for product in build["products"]:
            p_price = int(round(float(product.price or 0)))
            lines.append(
                f"| {product.component_type or product.category} | [{product.name}](/products/{product.id}) (#{product.id}) | {p_price:,} ₫ |"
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
