window.MathGen = (function() {
  const digitRanges = {
    1: { min: 1, max: 9 },
    2: { min: 10, max: 99 },
    3: { min: 100, max: 999 },
    4: { min: 1000, max: 9999 }
  };

  function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function validateConfig(config) {
    const r1 = digitRanges[config.num1Digits];
    const r2 = digitRanges[config.num2Digits];

    if (config.operator === '-') {
      // Need at least one pair where Num1 > Num2
      if (r1.max <= r2.min) {
        return { valid: false, message: "无法生成结果为正数的减法题，请调整位数。" };
      }
    } else if (config.operator === '/') {
      // Need at least one pair where Num1 >= Num2 and Num1 % Num2 == 0
      // Actually if r1.max < r2.min, it's impossible.
      if (r1.max < r2.min) {
        return { valid: false, message: "前一个数字位数不足以被后一个数字整除，请调整。" };
      }
      
      // Specifically for 1 / x, 2 / x where x > 1 etc.
      if (config.num1Digits === "1" && config.num2Digits === "2") {
          return { valid: false, message: "1位除以2位不可能得正整数商，请调整。" };
      }
    }
    return { valid: true };
  }

  function generateSingleQuestion(config) {
    const r1 = digitRanges[config.num1Digits];
    const r2 = digitRanges[config.num2Digits];
    let num1, num2, answer;

    let attempts = 0;
    while (attempts < 100) {
      if (config.operator === '+') {
        num1 = getRandomInt(r1.min, r1.max);
        num2 = getRandomInt(r2.min, r2.max);
        answer = num1 + num2;
      } else if (config.operator === '*') {
        num1 = getRandomInt(r1.min, r1.max);
        num2 = getRandomInt(r2.min, r2.max);
        answer = num1 * num2;
      } else if (config.operator === '-') {
        // Generate Result (C) and Subtrahend (B), derive Minuend (A)
        // A - B = C => A = B + C
        num2 = getRandomInt(r2.min, r2.max);
        // We know A must be strictly > B to make C > 0
        // A must be in r1.min to r1.max
        // So B must be < r1.max. If num2 >= r1.max, it's invalid, just retry.
        if (num2 >= r1.max) { attempts++; continue; }
        
        let minPossibleResult = Math.max(1, r1.min - num2);
        let maxPossibleResult = r1.max - num2;
        
        if (minPossibleResult > maxPossibleResult) { attempts++; continue; }
        
        answer = getRandomInt(minPossibleResult, maxPossibleResult);
        num1 = num2 + answer;
      } else if (config.operator === '/') {
        // Generate Divisor (B) and Quotient (C), derive Dividend (A)
        // A / B = C => A = B * C
        num2 = getRandomInt(r2.min, r2.max); // Cannot be 0 because ranges start at >= 1
        
        // C must be integer >= 1
        // A must be in [r1.min, r1.max]
        // B * C = A => C is in [ceil(r1.min/B), floor(r1.max/B)]
        let minC = Math.max(3, Math.ceil(r1.min / num2));
        let maxC = Math.floor(r1.max / num2);
        
        if (minC > maxC) { attempts++; continue; }
        
        answer = getRandomInt(minC, maxC);
        num1 = num2 * answer;
      }
      
      return {
        num1, num2, operator: config.operator, answer,
        text: `${num1} ${config.operator === '*' ? '×' : (config.operator === '/' ? '÷' : config.operator)} ${num2} =`
      };
    }
    
    throw new Error("Generater hit max attempts, config might be too restrictive.");
  }

  function getAnswerSize(answer) {
    if (answer < 10) return 'small';
    if (answer < 100) return 'medium';
    return 'large';
  }

  function generateQuestions(config, count = 10) {
    const validation = validateConfig(config);
    if (!validation.valid) {
      throw new Error(validation.message);
    }

    const questions = [];
    const answerSizes = []; // track sizes to avoid 4 consecutive same size

    for (let i = 0; i < count; i++) {
        let q;
        let isDuplicate = true;
        let retryCount = 0;
        
        while (isDuplicate && retryCount < 50) {
            q = generateSingleQuestion(config);
            isDuplicate = false;
            
            // Check Rule 1: Not identical to previous
            if (i > 0) {
                const prev = questions[i-1];
                if (prev.num1 === q.num1 && prev.num2 === q.num2 && prev.operator === q.operator) {
                    isDuplicate = true;
                }
            }
            
            // Note: Structure rule "no 3 consecutive identical structures" is implicitly handled 
            // because the user inputs the digits, and it's 10 questions of the SAME config. 
            // The PRD says "不允许连续 3 题结构相同", but if the user *chooses* "2位 + 2位" and generates 10 times, 
            // all 10 problems are 2位 + 2位... That's logically unavoidable if we use the top config selector strictly.
            // Oh wait, if the PRD means we shouldn't have 1-digit + 1-digit when they selected 2-digit + 2-digit? 
            // No, the selection strictly defines the digits. 2-digit is 10-99. 
            // I'll assume that rule limits situations where digits are entirely randomized without config.
            // Since we use strict config, all questions will naturally have the identical digit structure.
            
            // Check Rule 3: Avoid 4 identical answer sizes in a row
            if (!isDuplicate && answerSizes.length >= 3) {
               const size = getAnswerSize(q.answer);
               if (answerSizes[answerSizes.length-1] === size &&
                   answerSizes[answerSizes.length-2] === size &&
                   answerSizes[answerSizes.length-3] === size) {
                   isDuplicate = true; // Reject and retry
               }
            }
            
            retryCount++;
        }
        
        questions.push(q);
        answerSizes.push(getAnswerSize(q.answer));
    }
    
    return questions;
  }

  return { generateQuestions, validateConfig };
})();
