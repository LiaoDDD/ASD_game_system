from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
import random
from typing import Dict, List, Tuple

app = FastAPI()

# 設定靜態檔案和模板
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

# 題目資料庫
# 水果辨識題目資料 - 按等級劃分
fruit_levels = {
    1: [
        {"id": 1, "image": "蘋果.png", "answer": "蘋果", "pinyin": "píng guǒ"},
        {"id": 2, "image": "香蕉.jpg", "answer": "香蕉", "pinyin": "xiāng jiāo"},
        {"id": 3, "image": "橘子.jpeg", "answer": "橘子", "pinyin": "jú zi"},
        {"id": 4, "image": "西瓜.webp", "answer": "西瓜", "pinyin": "xī guā"},
        {"id": 5, "image": "葡萄.png", "answer": "葡萄", "pinyin": "pú táo"},
    ],
    2: [
        {"id": 6, "image": "草莓.jpeg", "answer": "草莓", "pinyin": "cǎo méi"},
        {"id": 7, "image": "芒果.png", "answer": "芒果"},
        {"id": 8, "image": "櫻桃.jpeg", "answer": "櫻桃"},
        {"id": 9, "image": "鳳梨.jpeg", "answer": "鳳梨"},
        {"id": 10, "image": "百香果.jpeg", "answer": "百香果"},
    ]
}

# 情境敘述題目資料（選擇題模式）
scenario_questions = [
    {"id": 1, "image": "肚子痛.jpeg", "answer": "我肚子痛", "options": ["我肚子痛", "我頭痛", "我很開心", "我想睡覺"], "description": "表達身體不舒服"},
    {"id": 2, "image": "餓了.jpeg", "answer": "我餓了", "options": ["我餓了", "我飽了", "我渴了", "我累了"], "description": "表達飢餓感"},
    {"id": 3, "image": "上廁所.webp", "answer": "我想上廁所", "options": ["我口渴", "我想上廁所", "我想睡覺", "我很冷"], "description": "表達需要上廁所"},
    {"id": 4, "image": "生氣.png", "answer": "我很生氣", "options": ["我很生氣", "我很有精神", "我肚子痛", "我很開心"], "description": "表達生氣情緒"},
    {"id": 5, "image": "很開心.jpeg", "answer": "我很開心", "options": ["我很開心", "我很難過", "我很生氣", "我很害怕"], "description": "表達快樂情緒"},
]


# --- 數學題目產生器 ---
def lcm(a: int, b: int) -> int:
    from math import gcd
    return a * b // gcd(a, b)


def simplify_fraction(n: int, d: int) -> Tuple[int, int]:
    from math import gcd
    if d == 0:
        return n, d
    g = gcd(abs(n), abs(d))
    n //= g
    d //= g
    # keep sign on numerator
    if d < 0:
        n, d = -n, -d
    return n, d


def fraction_to_str(n: int, d: int) -> str:
    n, d = simplify_fraction(n, d)
    if d == 1:
        return str(n)
    return f"{n}/{d}"


def generate_fraction_questions(count: int = 5) -> List[dict]:
    qs: List[dict] = []
    for i in range(count):
        # denominators 2..10 to keep simple
        d1 = random.randint(2, 10)
        d2 = random.randint(2, 10)
        n1 = random.randint(1, d1 - 1)
        n2 = random.randint(1, d2 - 1)
        op = random.choice(['+', '-'])
        text = f"{n1}/{d1} {op} {n2}/{d2}"
        L = lcm(d1, d2)
        a = n1 * (L // d1)
        b = n2 * (L // d2)
        res_n = a + b if op == '+' else a - b
        res_d = L
        ans = fraction_to_str(res_n, res_d)
        qs.append({"id": 1000 + i, "text": text, "answer": ans})
    return qs


def generate_negative_questions(count: int = 5) -> List[dict]:
    def fmt(n: int) -> str:
        return f"({n})" if n < 0 else str(n)

    qs: List[dict] = []
    for i in range(count):
        a = random.randint(-9, 9)
        b = random.randint(-9, 9)
        op = random.choice(['+', '-'])
        text = f"{fmt(a)} {op} {fmt(b)}"
        ans_val = a + b if op == '+' else a - b
        qs.append({"id": 2000 + i, "text": text, "answer": str(ans_val)})
    return qs


def generate_capacity_questions(count: int = 5) -> List[dict]:
    qs: List[dict] = []
    for i in range(count):
        question_type = random.choice(["l_to_ml", "mixed_to_ml", "ml_to_l"])

        if question_type == "l_to_ml":
            liters = random.randint(1, 9)
            text = f"{liters} 公升 = ? 毫升"
            answer = str(liters * 1000)
        elif question_type == "mixed_to_ml":
            liters = random.randint(1, 5)
            milliliters = random.choice([100, 200, 300, 400, 500, 600, 700, 800, 900])
            text = f"{liters} 公升 {milliliters} 毫升 = ? 毫升"
            answer = str(liters * 1000 + milliliters)
        else:
            liters = random.randint(1, 9)
            total_ml = liters * 1000
            text = f"{total_ml} 毫升 = ? 公升"
            answer = str(liters)

        qs.append({"id": 3000 + i, "text": text, "answer": answer})
    return qs

# 遊戲模式配置
game_modes = {
    "fruit": {
        "name": "打字練習",
        "instruction": "看圖片並輸入對應的中文詞彙",
        "has_levels": True,
        "levels": fruit_levels
    },
    "scenario": {
        "name": "情境判斷",
        "instruction": "根據圖片情境選擇對應的中文敘述",
        "has_levels": False,
        "questions": scenario_questions,
        "input_type": "multiple_choice"
    },
    "math": {
        "name": "數學練習",
        "instruction": "請解出數學題目",
        "has_levels": True,
        # 這裡僅返回可選單元（1: 分數計算, 2: 負數加減, 3: 容量單位）
        "levels": {1: [], 2: [], 3: []}
    }
}

# 遊戲狀態儲存
game_sessions: Dict[str, dict] = {}


# Pydantic 模型
class AnswerRequest(BaseModel):
    session_id: str
    answer: str


class SessionRequest(BaseModel):
    session_id: str


class StartGameRequest(BaseModel):
    mode: str
    level: int | None = None


def normalize_math_answer(s: str) -> str:
    """Normalize math text answers by trimming spaces and removing outer parentheses.
    Examples: ' (-1) ' -> '-1', ' ( -1/2 ) ' -> '-1/2' """
    ns = s.strip().replace(" ", "")
    if len(ns) >= 2 and ns[0] == '(' and ns[-1] == ')':
        ns = ns[1:-1]
    return ns


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    """首頁"""
    return templates.TemplateResponse("index.html", {"request": request})


@app.get("/game_modes")
async def get_game_modes():
    """獲取可用的遊戲模式"""
    return {
        "modes": [
            {
                "id": mode_id,
                "name": mode_data["name"],
                "instruction": mode_data["instruction"],
                "has_levels": mode_data.get("has_levels", False)
            }
            for mode_id, mode_data in game_modes.items()
        ]
    }

@app.get("/get_levels")
async def get_levels(mode: str):
    """獲取指定模式的可用等級"""
    if mode not in game_modes or not game_modes[mode].get("has_levels", False):
        return {"error": "Invalid mode or mode has no levels"}
    return {"levels": list(game_modes[mode]["levels"].keys())}


@app.post("/start_game")
async def start_game(request: StartGameRequest):
    """開始新遊戲"""
    if request.mode not in game_modes:
        return {"error": "Invalid game mode"}

    mode_config = game_modes[request.mode]
    
    if mode_config.get("has_levels", False):
        if request.level is None or request.level not in mode_config["levels"]:
            return {"error": "Invalid level for this mode"}
        # 動態產生數學題目
        if request.mode == "math":
            if request.level == 1:
                selected_questions = generate_fraction_questions(5)
            elif request.level == 2:
                selected_questions = generate_negative_questions(5)
            else:
                selected_questions = generate_capacity_questions(5)
        else:
            selected_questions = mode_config["levels"][request.level]
    else:
        selected_questions = mode_config["questions"]

    session_id = str(random.randint(1000, 9999))
    
    # 隨機排序題目
    shuffled_questions = random.sample(selected_questions, len(selected_questions))
    
    # 如果是選擇題模式，為每題隨機排序選項
    if request.mode == "scenario":
        for i, question in enumerate(shuffled_questions):
            if "options" in question:
                shuffled_questions[i] = question.copy()
                shuffled_questions[i]["shuffled_options"] = random.sample(question["options"], len(question["options"]))
    
    game_sessions[session_id] = {
        "score": 0,
        "current_question": 0,
        "questions": shuffled_questions,
        "answered": [],
        "mode": request.mode,
        "level": request.level
    }
    
    # 準備回傳的題目資料
    first_question = game_sessions[session_id]["questions"][0].copy()
    if request.mode == "scenario" and "options" in first_question:
        first_question["options"] = first_question.get("shuffled_options", first_question["options"])
    
    return {
        "session_id": session_id, 
        "question": first_question,
        "mode": request.mode,
        "instruction": mode_config["instruction"],
        "input_type": mode_config.get("input_type", "text"),
        "total_questions": len(shuffled_questions)
    }


@app.post("/check_answer")
async def check_answer(request: AnswerRequest):
    """檢查答案"""
    if request.session_id not in game_sessions:
        return {"error": "Session not found"}
    
    session = game_sessions[request.session_id]
    current_q = session["questions"][session["current_question"]]
    
    # 依模式調整答案比對（數學模式允許輸入以括號包覆負數，如 (-1)）
    if session["mode"] == "math":
        user_ans = normalize_math_answer(request.answer)
        expected = normalize_math_answer(str(current_q["answer"]))
        is_correct = user_ans == expected
    else:
        is_correct = request.answer.strip() == current_q["answer"]
    
    if is_correct:
        session["score"] += 10
    
    session["answered"].append({
        "question": current_q,
        "user_answer": request.answer,
        "is_correct": is_correct
    })
    
    return {
        "is_correct": is_correct,
        "correct_answer": current_q["answer"],
        "score": session["score"]
    }


@app.post("/next_question")
async def next_question(request: SessionRequest):
    """下一題"""
    if request.session_id not in game_sessions:
        return {"error": "Session not found"}
    
    session = game_sessions[request.session_id]
    session["current_question"] += 1
    
    if session["current_question"] >= len(session["questions"]):
        # 遊戲結束
        final_score = session["score"]
        total_questions = len(session["questions"])
        del game_sessions[request.session_id]
        return {
            "game_over": True,
            "final_score": final_score,
            "total_questions": total_questions
        }
    
    # 準備下一題資料
    next_q = session["questions"][session["current_question"]].copy()
    if session["mode"] == "scenario" and "options" in next_q:
        next_q["options"] = next_q.get("shuffled_options", next_q["options"])
    
    return {
        "game_over": False,
        "question": next_q,
        "question_number": session["current_question"] + 1,
        "total_questions": len(session["questions"]),
        "input_type": game_modes[session["mode"]].get("input_type", "text")
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
