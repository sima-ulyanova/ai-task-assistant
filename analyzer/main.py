from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Task text analyzer", version="1.0.0")

class AnalyzeRequest(BaseModel):
    text: str = Field(min_length=1, max_length=500)

def analyze(text: str) -> dict:
    value = text.lower()
    high = ("срочно", "asap", "urgent", "до завтра", "до пятницы", "сегодня", "deadline", "клиент", "налог")
    low = ("когда-нибудь", "не срочно", "позже", "идея", " someday")
    priority = "high" if any(word in value for word in high) else "low" if any(word in value for word in low) else "medium"
    categories = {
        "business": ("клиент", "презентац", "отчет", "встреч", "проект", "сделк", "бизнес", "заказчик"),
        "personal": ("дом", "семь", "покуп", "личн", "уборк", "продукт", "муж", "мама"),
        "study": ("учеб", "курс", "экзамен", "лекц", "книг", "изуч", "study"),
        "health": ("трениров", "спорт", "здоров", "бег", "йог", "gym", "врач"),
    }
    category = next((name for name, words in categories.items() if any(word in value for word in words)), "other")
    return {"priority": priority, "category": category}

@app.get("/health")
def health(): return {"status": "ok"}

@app.post("/analyze")
def analyze_task(payload: AnalyzeRequest): return analyze(payload.text)
