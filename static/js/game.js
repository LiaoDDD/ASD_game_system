let sessionId = null;
let currentQuestion = null;
let selectedMode = null;
let selectedLevel = null;
let selectedAnswer = null;
let currentInputType = 'text';
let userName = '';

// DOM 元素
const loginScreen = document.getElementById('login-screen');
const startScreen = document.getElementById('start-screen');
const levelScreen = document.getElementById('level-screen');
const gameScreen = document.getElementById('game-screen');
const resultScreen = document.getElementById('result-screen');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');
const backToModesBtn = document.getElementById('back-to-modes-btn');
const backFromGameBtn = document.getElementById('back-from-game-btn');
const feedback = document.getElementById('feedback');
const correctAnimation = document.getElementById('correct-animation');
const scoreElement = document.getElementById('score');
const questionImage = document.getElementById('question-image');
const questionNumber = document.getElementById('question-number');
const totalQuestions = document.getElementById('total-questions');
const finalScore = document.getElementById('final-score');
const gameInstruction = document.getElementById('game-instruction');
const answerArea = document.getElementById('answer-area');
const modeTitle = document.getElementById('mode-title');
const userNameInput = document.getElementById('user-name');
const loginBtn = document.getElementById('login-btn');
const welcomeMessage = document.getElementById('welcome-message');
const playerNameDisplay = document.getElementById('player-name');
const levelSelectionArea = document.getElementById('level-selection-area');
const questionText = document.getElementById('question-text');

// 登入事件處理
loginBtn.addEventListener('click', handleLogin);
userNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleLogin();
    }
});

function handleLogin() {
    const name = userNameInput.value.trim();
    if (!name) {
        alert('請輸入你的名字！');
        userNameInput.focus();
        return;
    }
    
    userName = name;
    
    // 切換畫面
    loginScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    
    // 更新歡迎訊息
    welcomeMessage.textContent = `${userName}，歡迎來到練習遊戲！請選擇遊戲模式：`;
}

// 模式選擇事件監聽
document.addEventListener('DOMContentLoaded', function() {
    // 動態獲取遊戲模式
    fetch('/game_modes')
        .then(response => response.json())
        .then(data => {
            const modeSelection = document.querySelector('.mode-selection');
            modeSelection.innerHTML = ''; // 清空現有模式
            data.modes.forEach(mode => {
                const card = document.createElement('div');
                card.className = 'mode-card';
                card.dataset.mode = mode.id;
                card.dataset.hasLevels = mode.has_levels;
                
                const icon = mode.id === 'fruit' ? '⌨️' : (mode.id === 'math' ? '➗' : (mode.id === 'scenario' ? '🎭' : '🎮'));
                card.innerHTML = `
                    <h3>${icon} ${mode.name}</h3>
                    <p>${mode.instruction}</p>
                    <button class="btn btn-mode">選擇此模式</button>
                `;
                
                card.addEventListener('click', handleModeSelection);
                modeSelection.appendChild(card);
            });
        });
});

async function handleModeSelection(event) {
    const card = event.currentTarget;
    selectedMode = card.dataset.mode;
    const hasLevels = card.dataset.hasLevels === 'true';

    if (hasLevels) {
        // 顯示等級選擇畫面
        try {
            const response = await fetch(`/get_levels?mode=${selectedMode}`);
            const data = await response.json();
            if (data.error) {
                alert(data.error);
                return;
            }
            
            levelSelectionArea.innerHTML = ''; // 清空舊等級
            data.levels.forEach(level => {
                const card = document.createElement('div');
                card.className = 'level-card';
                card.dataset.level = level;

                let title = `等級 ${level}`;
                let description = '挑戰開始！';

                if (selectedMode === 'fruit') {
                    if (level == 1) description = '從基礎水果開始練習';
                    else if (level == 2) description = '更多種類的水果等你挑戰';
                } else if (selectedMode === 'math') {
                    if (level == 1) { title = '單元 1：分數計算'; description = '加減分數小練習'; }
                    else if (level == 2) { title = '單元 2：負數加減'; description = '負數加減法練習'; }
                    else if (level == 3) { title = '單元 3：容量單位'; description = '公升與毫升換算練習'; }
                }

                card.innerHTML = `
                    <h3>${title}</h3>
                    <p>${description}</p>
                `;

                card.addEventListener('click', () => {
                    selectedLevel = level;
                    startGame();
                });
                levelSelectionArea.appendChild(card);
            });

            startScreen.classList.add('hidden');
            levelScreen.classList.remove('hidden');

        } catch (error) {
            console.error('獲取等級失敗:', error);
            alert('無法獲取等級列表，請重試');
        }
    } else {
        // 直接開始遊戲
        selectedLevel = null;
        startGame();
    }
}

// 返回模式選擇
backToModesBtn.addEventListener('click', () => {
    levelScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
});

// 從遊戲中返回
backFromGameBtn.addEventListener('click', () => {
    gameScreen.classList.add('hidden');
    
    // 根據是否有選擇等級，來決定返回到哪一頁
    if (selectedLevel !== null) {
        levelScreen.classList.remove('hidden');
    } else {
        startScreen.classList.remove('hidden');
    }
    // 重置等級選擇，以免影響下次遊戲
    selectedLevel = null;
});

// 重新開始遊戲
restartBtn.addEventListener('click', function() {
    resultScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
});

// 下一題
nextBtn.addEventListener('click', getNextQuestion);

async function startGame() {
    if (!selectedMode) {
        alert('請先選擇遊戲模式');
        return;
    }

    try {
        const response = await fetch('/start_game', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                mode: selectedMode,
                level: selectedLevel
            })
        });
        
        const data = await response.json();
        
        if (data.error) {
            alert(data.error);
            return;
        }
        
        sessionId = data.session_id;
        currentQuestion = data.question;
        currentInputType = data.input_type || 'text';
        
        // 切換畫面
        startScreen.classList.add('hidden');
        levelScreen.classList.add('hidden');
        resultScreen.classList.add('hidden');
        gameScreen.classList.remove('hidden');
        
        // 重置分數和題號
        scoreElement.textContent = '0';
        questionNumber.textContent = '1';
        totalQuestions.textContent = data.total_questions;
        
        // 顯示模式標題和玩家名稱
        if (selectedMode === 'fruit') {
            modeTitle.textContent = `⌨️ 打字練習 - 等級 ${selectedLevel}`;
        } else if (selectedMode === 'math') {
            let unitName = '數學單元';
            if (selectedLevel == 1) unitName = '分數計算';
            else if (selectedLevel == 2) unitName = '負數加減';
            else if (selectedLevel == 3) unitName = '容量單位';
            modeTitle.textContent = `➗ 數學練習 - ${unitName}`;
        } else if (selectedMode === 'scenario') {
            modeTitle.textContent = '🎭 情境判斷';
        }
        
        // 顯示玩家名稱
        playerNameDisplay.textContent = userName;
        
        // 隱藏遊戲說明列（避免顯示額外 bar）
        gameInstruction.textContent = '';
        gameInstruction.classList.add('hidden');
        
        // 顯示第一題
        displayQuestion(currentQuestion);
        
    } catch (error) {
        console.error('開始遊戲失敗:', error);
        alert('無法開始遊戲，請重試');
    }
}

function displayQuestion(question) {
    // 根據題型顯示圖片或文字
    if (question.image) {
        questionImage.src = `/static/images/${question.image}`;
        questionImage.classList.remove('hidden');
        questionText.classList.add('hidden');
        questionText.textContent = '';
    } else {
        questionImage.classList.add('hidden');
        questionImage.src = '';
        questionText.textContent = question.text || '';
        questionText.classList.remove('hidden');
    }
    feedback.classList.add('hidden');
    nextBtn.classList.add('hidden');
    selectedAnswer = null;
    
    // 清空答題區域
    answerArea.innerHTML = '';
    
    if (currentInputType === 'multiple_choice') {
        // 創建選擇題介面
        createMultipleChoiceUI(question.options || []);
    } else {
        // 創建文字輸入介面
        createTextInputUI();
    }
}

function createTextInputUI() {
    const inputDiv = document.createElement('div');
    inputDiv.className = 'input-area';
    
    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'answer-input';
    input.className = 'answer-input';
    input.placeholder = '請輸入答案';
    input.autocomplete = 'off';
    
    const submitBtn = document.createElement('button');
    submitBtn.id = 'submit-btn';
    submitBtn.className = 'btn btn-submit';
    submitBtn.textContent = '確認答案';
    
    inputDiv.appendChild(input);
    inputDiv.appendChild(submitBtn);
    answerArea.appendChild(inputDiv);
    
    // 綁定事件
    input.focus();
    submitBtn.addEventListener('click', () => checkTextAnswer());
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkTextAnswer();
        }
    });
}

function createMultipleChoiceUI(options) {
    const choiceDiv = document.createElement('div');
    choiceDiv.className = 'multiple-choice-area';
    
    const optionsGrid = document.createElement('div');
    optionsGrid.className = 'options-grid';
    
    options.forEach(option => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        btn.addEventListener('click', () => selectOption(option, btn));
        optionsGrid.appendChild(btn);
    });
    
    choiceDiv.appendChild(optionsGrid);
    answerArea.appendChild(choiceDiv);
}

function selectOption(answer, btnElement) {
    // 如果已經提交過答案，不允許再選擇
    if (btnElement.disabled) return;
    
    selectedAnswer = answer;
    
    // 立即提交答案
    checkMultipleChoiceAnswer(btnElement);
}

async function checkTextAnswer() {
    const input = document.getElementById('answer-input');
    const submitBtn = document.getElementById('submit-btn');
    const answer = input.value.trim();
    
    if (!answer) {
        alert('請輸入答案');
        return;
    }
    
    try {
        const response = await fetch('/check_answer', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                session_id: sessionId,
                answer: answer
            })
        });
        
        const data = await response.json();
        
        // 顯示回饋
        showFeedback(data.is_correct, data.correct_answer);
        
        // 更新分數
        scoreElement.textContent = data.score;
        
        // 禁用輸入
        submitBtn.disabled = true;
        input.disabled = true;
        
        // 顯示下一題按鈕
        setTimeout(() => {
            nextBtn.classList.remove('hidden');
        }, data.is_correct ? 2000 : 0);
        
    } catch (error) {
        console.error('檢查答案失敗:', error);
        alert('無法檢查答案，請重試');
    }
}

async function checkMultipleChoiceAnswer(selectedBtn) {
    if (!selectedAnswer) {
        alert('請選擇一個答案');
        return;
    }
    
    try {
        const response = await fetch('/check_answer', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                session_id: sessionId,
                answer: selectedAnswer
            })
        });
        
        const data = await response.json();
        
        // 禁用所有按鈕
        const allBtns = document.querySelectorAll('.option-btn');
        allBtns.forEach(btn => {
            btn.disabled = true;
            if (btn.textContent === data.correct_answer) {
                btn.classList.add('correct');
            } else if (btn === selectedBtn && !data.is_correct) {
                btn.classList.add('incorrect');
            }
        });
        
        // 顯示回饋
        showFeedback(data.is_correct, data.correct_answer);
        
        // 更新分數
        scoreElement.textContent = data.score;
        
        // 顯示下一題按鈕
        setTimeout(() => {
            nextBtn.classList.remove('hidden');
        }, data.is_correct ? 2000 : 0);
        
    } catch (error) {
        console.error('檢查答案失敗:', error);
        alert('無法檢查答案，請重試');
    }
}

function showFeedback(isCorrect, correctAnswer) {
    feedback.classList.remove('hidden');
    if (isCorrect) {
        feedback.textContent = '✓ 答對了！';
        feedback.className = 'feedback correct';
        showCorrectAnimation();
    } else {
        feedback.textContent = `✗ 答錯了！正確答案是：${correctAnswer}`;
        feedback.className = 'feedback incorrect';
    }
}

async function getNextQuestion() {
    try {
        const response = await fetch('/next_question', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                session_id: sessionId
            })
        });
        
        const data = await response.json();
        
        if (data.game_over) {
            // 遊戲結束
            gameScreen.classList.add('hidden');
            resultScreen.classList.remove('hidden');
            finalScore.textContent = `${data.final_score} 分（共 ${data.total_questions} 題）`;
        } else {
            // 顯示下一題
            currentQuestion = data.question;
            currentInputType = data.input_type || 'text';
            questionNumber.textContent = data.question_number;
            totalQuestions.textContent = data.total_questions;
            displayQuestion(currentQuestion);
        }
        
    } catch (error) {
        console.error('獲取下一題失敗:', error);
        alert('無法獲取下一題，請重試');
    }
}

// 顯示答對動畫
function showCorrectAnimation() {
    // 重置動畫
    correctAnimation.classList.remove('hidden');
    
    // 重新觸發動畫
    const checkmark = correctAnimation.querySelector('.checkmark');
    checkmark.style.animation = 'none';
    checkmark.offsetHeight; // 強制重繪
    checkmark.style.animation = 'pulse 0.5s ease-out, fill .4s ease-in-out .2s forwards, scale .3s ease-in-out .6s both';
    
    // 2秒後隱藏動畫
    setTimeout(() => {
        correctAnimation.classList.add('hidden');
    }, 2000);
}
