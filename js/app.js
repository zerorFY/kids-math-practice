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
  const themeTagsContainer = document.getElementById('theme-tags');

  // State
  let currentQuestions = [];
  
  // Initialize Theme
  function refreshTheme() {
    const activeTags = window.ThemeEngine.applyRandomTheme();
    themeTagsContainer.innerHTML = '';
    activeTags.forEach(tag => {
      const span = document.createElement('span');
      span.className = 'theme-tag';
      span.innerText = `${tag.role}: ${tag.name}`;
      span.style.backgroundColor = tag.color;
      themeTagsContainer.appendChild(span);
    });
  }

  // Load initial theme
  refreshTheme();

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
      refreshTheme(); // Refresh theme every time we generate
      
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
      
      const numSpan = document.createElement('span');
      numSpan.className = 'question-number';
      numSpan.innerText = `${index + 1}.`;

      const textSpan = document.createElement('span');
      textSpan.className = 'question-text';
      textSpan.innerText = q.text;

      const input = document.createElement('input');
      input.type = 'number';
      input.className = 'question-input';
      input.id = `input-${index}`;
      input.dataset.index = index;

      const feedback = document.createElement('div');
      feedback.className = 'question-feedback';
      feedback.id = `feedback-${index}`;

      li.appendChild(numSpan);
      li.appendChild(textSpan);
      
      const wrapper = document.createElement('div');
      wrapper.style.display = 'flex';
      wrapper.style.flexDirection = 'column';
      wrapper.appendChild(input);

      const correctAns = document.createElement('span');
      correctAns.className = 'correct-answer hidden';
      correctAns.id = `correct-${index}`;
      correctAns.innerText = q.answer;
      wrapper.appendChild(correctAns);

      li.appendChild(wrapper);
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
        alert('还有题目未做完呀~ 补充完整再交吧！');
        return;
    }

    let correctCount = 0;

    currentQuestions.forEach((q, i) => {
        const input = document.getElementById(`input-${i}`);
        const feedback = document.getElementById(`feedback-${i}`);
        const correctNode = document.getElementById(`correct-${i}`);
        
        // Remove focus logic
        input.readOnly = true;
        
        if (parseInt(input.value, 10) === q.answer) {
            correctCount++;
            feedback.innerHTML = '✅';
            feedback.className = 'question-feedback correct';
            correctNode.classList.add('hidden');
        } else {
            feedback.innerHTML = '❌';
            feedback.className = 'question-feedback wrong';
            correctNode.classList.remove('hidden');
            input.style.borderColor = '#d63031';
            input.style.color = '#d63031';
        }
    });

    // Score calculate
    const score = correctCount * 10;
    scoreText.innerText = `${score} 分`;

    if (score === 100) {
        feedbackText.innerText = "太棒了！全部答对啦！🎉";
    } else if (score >= 80) {
        feedbackText.innerText = "很不错哦，继续努力！🌟";
    } else {
        feedbackText.innerText = "不要灰心，再试一次吧！💪";
    }

    btnSubmit.classList.add('hidden');
    resultSection.classList.remove('hidden');
    
    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  btnRestart.addEventListener('click', () => {
      // Re-generate automatically instead of just clearing
      btnGenerate.click();
  });
});
