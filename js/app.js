document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const btnGenerate = document.getElementById('generate-btn');
  const errorMsg = document.getElementById('error-message');
  const questionsSection = document.getElementById('questions-section');
  const questionsList = document.getElementById('questions-list');
  const btnSubmit = document.getElementById('submit-btn');
  const resultSection = document.getElementById('result-section');
  const scoreText = document.getElementById('score-text');
  const feedbackText = document.getElementById('feedback-text');
  const btnRestart = document.getElementById('restart-btn');
  const errorList = document.getElementById('error-list');
  const errorListContainer = document.getElementById('error-list-container');

  // State
  let currentQuestions = [];
  
  // Load initial theme without polluting DOM tags
  window.ThemeEngine.applyRandomTheme();

  // Validate on change
  function validate() {
      const config = {
      num1Digits: document.getElementById('num1-digits').value,
      operator: document.getElementById('operator').value,
      num2Digits: document.getElementById('num2-digits').value
    };
    const check = window.MathGen.validateConfig(config);
    if (!check.valid) {
        errorMsg.textContent = check.message;
        errorMsg.classList.remove('hidden');
        btnGenerate.disabled = true;
    } else {
        errorMsg.classList.add('hidden');
        btnGenerate.disabled = false;
    }
    return config;
  }

  ['num1-digits', 'operator', 'num2-digits'].forEach(id => {
      document.getElementById(id).addEventListener('change', validate);
  });

  // Generate Questions
  btnGenerate.addEventListener('click', () => {
    const config = validate();
    if (btnGenerate.disabled) return;

    try {
      currentQuestions = window.MathGen.generateQuestions(config, 10);
      renderQuestions(currentQuestions);
      window.ThemeEngine.applyRandomTheme(); // Refresh theme every time we generate
      
      questionsSection.classList.remove('hidden');
      resultSection.classList.add('hidden');
      btnSubmit.classList.remove('hidden');
    } catch (e) {
      errorMsg.textContent = "生成出错: " + e.message;
      errorMsg.classList.remove('hidden');
    }
  });

  function renderQuestions(questions) {
    questionsList.innerHTML = '';
    questions.forEach((q, index) => {
      const li = document.createElement('li');
      li.className = 'question-item';
      
      const badge = document.createElement('span');
      badge.className = 'question-badge';
      badge.innerText = `Q${index + 1}`;

      const textSpan = document.createElement('span');
      textSpan.className = 'question-text';
      textSpan.innerText = q.text;

      const input = document.createElement('input');
      input.type = 'number';
      input.className = 'question-input';
      input.id = `input-${index}`;
      input.dataset.index = index;
      input.placeholder = "?";

      const feedback = document.createElement('div');
      feedback.className = 'question-feedback';
      feedback.id = `feedback-${index}`;

      li.appendChild(badge);
      li.appendChild(textSpan);
      li.appendChild(input);
      li.appendChild(feedback);

      questionsList.appendChild(li);
    });
  }

  // Submit Logic
  btnSubmit.addEventListener('click', () => {
    // Check if any empty
    let hasEmpty = false;
    for (let i = 0; i < currentQuestions.length; i++) {
        const val = document.getElementById(`input-${i}`).value;
        if (val === '') {
            hasEmpty = true;
            break;
        }
    }

    if (hasEmpty) {
        alert('还有题目还没做完哦，检查一下吧！');
        return;
    }

    let correctCount = 0;
    const errors = [];
    errorList.innerHTML = '';

    currentQuestions.forEach((q, i) => {
        const input = document.getElementById(`input-${i}`);
        const feedback = document.getElementById(`feedback-${i}`);
        
        // Remove focus logic
        input.readOnly = true;
        
        if (parseInt(input.value, 10) === q.answer) {
            correctCount++;
            feedback.innerHTML = '✅';
            feedback.className = 'question-feedback correct';
        } else {
            feedback.innerHTML = '❌';
            feedback.className = 'question-feedback wrong';
            input.style.borderColor = '#d63031';
            input.style.color = '#d63031';
            
            // Log error
            errors.push(`第 ${i + 1} 题：${q.text} ${q.answer} （你的答案：${input.value}）`);
        }
    });

    // Score calculate
    const score = correctCount * 10;
    scoreText.innerText = `${score} 分`;

    if (score === 100) {
        feedbackText.innerText = "太完美了！全部答对！🎉💯";
        errorListContainer.classList.add('hidden');
    } else if (score >= 80) {
        feedbackText.innerText = "表现非常棒，再接再厉！🌟";
    } else if (score >= 60) {
        feedbackText.innerText = "及格啦，不过还有提升空间哦！加油！✨";
    } else {
        feedbackText.innerText = "不要灰心，再复习一下重来一次吧！💪";
    }

    if (errors.length > 0) {
        errorListContainer.classList.remove('hidden');
        errors.forEach(errText => {
            const li = document.createElement('li');
            li.innerHTML = errText.replace(/（你的答案：(.*)）/, '（你的答案：<span style="color:#d63031;">$1</span>）');
            errorList.appendChild(li);
        });
    }

    btnSubmit.classList.add('hidden');
    resultSection.classList.remove('hidden');
    
    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  btnRestart.addEventListener('click', () => {
      // Re-generate automatically to restart
      btnGenerate.click();
      window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});
