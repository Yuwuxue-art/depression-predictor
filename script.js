// --- 1. 定义特征权重 (根据您提供的的重要性排序) ---
// 越重要，权重越高
const WEIGHTS = {
    'Gender': 9,
    'Episodic memory': 8,
    'Pain': 7,
    'Age': 6,
    'Marital status': 5,
    'Exercise': 4,
    'Chronic': 3,
    'Disabilities': 2,
    'Delayed memory': 1
};

// --- 2. 定义风险计算规则 ---
// (这些是基于常识的假设，您可以修改它们)

// 定义连续变量的标准化范围
const RANGES = {
    'Episodic memory': { min: 0, max: 10 }, // 假设记忆得分在 0-10 之间
    'Age': { min: 60, max: 90 },             // 假设年龄风险在 60-90 岁之间增长
    'Delayed memory': { min: 0, max: 10 }  // 假设记忆得分在 0-10 之间
};

// 计算总的可能最大风险分数 (用于归一化)
// (9+8+7+6+5+4+3+2+1) = 45
const MAX_SCORE = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);

// --- 3. 监听表单提交 ---
document.getElementById('prediction-form').addEventListener('submit', function(event) {
    event.preventDefault(); // 阻止页面刷新

    // 获取所有表单数据
    const formData = new FormData(event.target);
    const inputs = {};
    formData.forEach((value, key) => {
        // 将 key 替换为正确的 ID (如果 name 和 id 不同)
        // 在我们的 HTML 中, name 和 id 是一致的
        inputs[key] = parseFloat(value);
    });

    let currentScore = 0;

    // --- 4. 根据规则计算当前风险分数 ---

    // 1. Gender (权重 9) - 假设女性(1)风险略高
    if (inputs['Gender'] === 1) {
        currentScore += WEIGHTS['Gender'];
    }

    // 2. Episodic memory (权重 8) - 假设分数越低(0)，风险越高
    let memScore = Math.max(RANGES['Episodic memory'].min, Math.min(RANGES['Episodic memory'].max, inputs['Episodic memory']));
    let memRisk = (RANGES['Episodic memory'].max - memScore) / (RANGES['Episodic memory'].max - RANGES['Episodic memory'].min);
    currentScore += memRisk * WEIGHTS['Episodic memory'];

    // 3. Pain (权重 7) - 假设有疼痛(1)风险高
    if (inputs['Pain'] === 1) {
        currentScore += WEIGHTS['Pain'];
    }

    // 4. Age (权重 6) - 假设年龄越大(90)风险越高
    let ageScore = Math.max(RANGES['Age'].min, Math.min(RANGES['Age'].max, inputs['Age']));
    let ageRisk = (ageScore - RANGES['Age'].min) / (RANGES['Age'].max - RANGES['Age'].min);
    currentScore += ageRisk * WEIGHTS['Age'];

    // 5. Marital status (权重 5) - 假设非在婚(0)风险高
    if (inputs['Marital status'] === 0) {
        currentScore += WEIGHTS['Marital status'];
    }

    // 6. Exercise (权重 4) - 假设不锻炼(0)风险高
    if (inputs['Exercise'] === 0) {
        currentScore += WEIGHTS['Exercise'];
    }

    // 7. Chronic (权重 3) - 假设有慢性病(1)风险高
    if (inputs['Chronic'] === 1) {
        currentScore += WEIGHTS['Chronic'];
    }

    // 8. Disabilities (权重 2) - 假设有残疾(1)风险高
    if (inputs['Disabilities'] === 1) {
        currentScore += WEIGHTS['Disabilities'];
    }

    // 9. Delayed memory (权重 1) - 假设分数越低(0)，风险越高
    let delayMemScore = Math.max(RANGES['Delayed memory'].min, Math.min(RANGES['Delayed memory'].max, inputs['Delayed memory']));
    let delayMemRisk = (RANGES['Delayed memory'].max - delayMemScore) / (RANGES['Delayed memory'].max - RANGES['Delayed memory'].min);
    currentScore += delayMemRisk * WEIGHTS['Delayed memory'];

    // --- 5. 计算最终概率 ---
    // 将当前分数归一化到 0-100%
    const probability = (currentScore / MAX_SCORE);

    // --- 6. 显示结果和建议 ---
    displayResult(probability, inputs);
});


/**
 * 在网页上显示预测结果和建议
 * @param {number} probability - 预测的概率 (0到1之间)
 * @param {object} inputs - 用户的原始输入值
 */
function displayResult(probability, inputs) {
    const resultContainer = document.getElementById('result-container');
    const probabilityValueEl = document.getElementById('probability-value');
    const adviceListEl = document.getElementById('advice-list');

    // 显示百分比
    const percentage = (probability * 100).toFixed(2);
    probabilityValueEl.textContent = `${percentage}%`;

    // 根据风险高低改变颜色
    if (probability < 0.3) {
        probabilityValueEl.style.color = "#5cb85c"; // 绿色 (低风险)
    } else if (probability < 0.6) {
        probabilityValueEl.style.color = "#f0ad4e"; // 黄色 (中风险)
    } else {
        probabilityValueEl.style.color = "#d9534f"; // 红色 (高风险)
    }

    // --- 7. 生成动态建议 ---
    let adviceItems = [];

    // 根据高风险输入项生成建议
    if (inputs['Pain'] === 1) {
        adviceItems.push("您提到了身体有疼痛感。慢性疼痛是导致情绪低落的重要因素，请及时咨询医生，积极管理疼痛。");
    }
    if (inputs['Exercise'] === 0) {
        adviceItems.push("您目前没有锻炼习惯。即使是每天散步15-30分钟，也对改善情绪和身体健康有巨大帮助。");
    }
    if (inputs['Episodic memory'] <= 4 || inputs['Delayed memory'] <= 4) {
        adviceItems.push("您的记忆力得分偏低。多进行一些锻炼大脑的活动（如阅读、下棋）并保持充足睡眠，有助于保持大脑活跃。");
    }
     if (inputs['Marital status'] === 0) {
        adviceItems.push("非在婚（如独居、丧偶）的老年人更需要社交支持。请多与家人、朋友和邻里联系，或尝试参加社区活动。");
    }
    if (inputs['Chronic'] === 1 || inputs['Disabilities'] === 1) {
        adviceItems.push("管理好慢性疾病或残疾是保持身心健康的基础，请遵医嘱，并保持积极心态。");
    }
   
    // 通用建议
    adviceItems.push("请注意，本模型仅为基于简单规则的估算，不能替代专业的医疗诊断。如果您感到情绪持续低落，请务必咨询心理医生或专业人士。");

    // 清空旧建议并添加新建议
    adviceListEl.innerHTML = "";
    adviceItems.forEach(text => {
        const li = document.createElement('li');
        li.textContent = text;
        adviceListEl.appendChild(li);
    });

    // 显示结果区域
    resultContainer.classList.remove('hidden');
    
    // 滚动到结果区域
    resultContainer.scrollIntoView({ behavior: 'smooth' });
}