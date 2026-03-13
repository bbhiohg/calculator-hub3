// 1. GLOBAL CURRENCY SETTINGS
let currentSymbol = '$';
let exchangeRate = 1; // 1 USD = 1 USD (Default)

function setCurrency(type, symbol) {
    currentSymbol = symbol;
    // 2026 Estimate: 1 USD ≈ 0.92 EUR
    exchangeRate = (type === 'EUR') ? 0.92 : 1;

    // Update the visual "Active" state of buttons
    document.querySelectorAll('.currency-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn-${type.toLowerCase()}`).classList.add('active');

    // RE-RUN ALL TOOLS: This ensures the screen updates immediately
    if (typeof calcTip === "function") calcTip();
    if (typeof calcBudget === "function") calcBudget();
    if (typeof calcSub === "function") calcSub();
    if (typeof calcDebt === "function") calcDebt();
    if (typeof calcDebt === "function") calcSavings();
}
// Navigation Logic
function showTool(toolId) {
    document.querySelectorAll('.tool-section').forEach(s => s.style.display = 'none');
    document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
    
    document.getElementById(toolId + '-tool').style.display = 'block';
    event.target.classList.add('active');
}

// Theme Logic
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
}

// 1. Tip Logic
function calcTip() {
    const bill = (parseFloat(document.getElementById('bill').value) || 0) * exchangeRate;
    const tip = parseFloat(document.getElementById('tipPercent').value) || 0;
    const people = parseInt(document.getElementById('people').value) || 1;
    
    const total = bill + (bill * (tip / 100));
    
    document.getElementById('tip-res').innerText = `${currentSymbol}${total.toFixed(2)}`;
    document.getElementById('per-person-res').innerText = `Per person: ${currentSymbol}${(total / people).toFixed(2)}`;
}

// 2. Budget Logic (Chart.js)
let myChart;
function calcBudget() {
    // Multiply the initial income by the exchangeRate
    const income = (parseFloat(document.getElementById('income').value) || 0) * exchangeRate;
    
    // Apply the 50/30/20 rule to the converted income
    const needs = income * 0.5;
    const wants = income * 0.3;
    const savings = income * 0.2;

    // Use currentSymbol instead of $
    document.getElementById('res-needs').innerText = `${currentSymbol}${needs.toFixed(0)}`;
    document.getElementById('res-wants').innerText = `${currentSymbol}${wants.toFixed(0)}`;
    document.getElementById('res-savings').innerText = `${currentSymbol}${savings.toFixed(0)}`;

    const ctx = document.getElementById('budgetChart').getContext('2d');
    if (myChart) myChart.destroy();
    
    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Needs', 'Wants', 'Savings'],
            datasets: [{
                data: [needs, wants, savings],
                // These colors match your Coffee and Cream palette
                backgroundColor: ['#1a1a1a', '#8c7862', '#e2ddd3'],
                borderWidth: 0
            }]
        },
        options: { 
            plugins: { 
                legend: { display: false } 
            },
            // Added animation for that premium editorial feel
            animation: {
                animateScale: true,
                animateRotate: true
            }
        }
    });
}

// 3. Savings Logic
function calcSavings() {
    // Apply exchangeRate to the goal and monthly deposit
    const goal = (parseFloat(document.getElementById('saveGoal').value) || 0) * exchangeRate;
    const monthly = (parseFloat(document.getElementById('saveMonthly').value) || 1) * exchangeRate;
    
    // The number of months stays the same because both values scale together
    const months = Math.ceil(goal / monthly);
    
    // Update the result (Months)
    const resElement = document.getElementById('save-res');
    if (resElement) {
        resElement.innerText = months;
    }

    // Optional: Add a label to show the goal in the current currency
    const goalLabel = document.getElementById('save-goal-label');
    if (goalLabel) {
        goalLabel.innerText = `Target: ${currentSymbol}${goal.toFixed(0)}`;
    }
}

// ====== Debt Payoff Logic ======
function calcDebt() {
    // 1. Apply exchangeRate to the monetary values
    const debt = (parseFloat(document.getElementById('debtAmount').value) || 0) * exchangeRate;
    const payment = (parseFloat(document.getElementById('debtPayment').value) || 0) * exchangeRate;
    const annualInterest = parseFloat(document.getElementById('debtInterest').value) || 0;
    
    // 2. Check if payment covers the interest
    const monthlyInterestRate = annualInterest / 100 / 12;
    if (payment <= (debt * monthlyInterestRate)) {
        document.getElementById('debt-res').innerText = "∞";
        document.getElementById('debt-total-paid').innerText = "Payment too low to cover interest.";
        return;
    }

    let balance = debt;
    let months = 0;
    let totalInterest = 0;

    // 3. Calculation Loop
    while (balance > 0 && months < 600) { 
        let interest = balance * monthlyInterestRate;
        totalInterest += interest;
        balance = balance + interest - payment;
        months++;
    }

    // 4. Update Display with currentSymbol
    document.getElementById('debt-res').innerText = months;
    document.getElementById('debt-total-paid').innerText = `Total interest paid: ${currentSymbol}${totalInterest.toFixed(2)}`;
}

// ====== Subscription Logic ======
function calcSub() {
    const monthly = parseFloat(document.getElementById('subMonthly').value) || 0;
    const duration = parseInt(document.getElementById('subDuration').value) || 0;
    
    const total = monthly * duration;
    const yearly = monthly * 12;

    document.getElementById('sub-res').innerText = `$${total.toFixed(2)}`;
    document.getElementById('sub-yearly').innerText = `Yearly cost: $${yearly.toFixed(2)}`;
}
// Function to auto-fill service details
function setSub(name, price) {
    document.getElementById('subName').value = name;
    document.getElementById('subMonthly').value = price;
    // Visually update result label to show we are tracking a specific service
    document.getElementById('res-label').innerText = `Total for ${name}`;
}

// Updated Subscription Logic
async function calcSub() {
    // 1. Keep your existing input logic at the top
    const name = document.getElementById('subName').value || "Subscription";
    const monthly = parseFloat(document.getElementById('subMonthly').value) || 0;
    const duration = parseInt(document.getElementById('subDuration').value) || 0;
    
    // 2. APPLY THE MATH (Multiply by exchangeRate)
    const total = (monthly * duration) * exchangeRate;
    const yearly = (monthly * 12) * exchangeRate;

    // 3. UPDATE THE DISPLAY (Use currentSymbol instead of $)
    const resDisplay = document.getElementById('sub-res');
    const yearlyDisplay = document.getElementById('sub-yearly');
    const resLabel = document.getElementById('res-label');

    if (resDisplay) {
        resDisplay.innerText = `${currentSymbol}${total.toFixed(2)}`;
    }
    if (yearlyDisplay) {
        yearlyDisplay.innerText = `Annual cost: ${currentSymbol}${yearly.toFixed(2)}`;
    }
    if (resLabel) {
        resLabel.innerText = `Total for ${name}`;
    }

    // 4. Update the history list so it reflects the new currency
    await loadHistory();

    // ... Keep your existing Supabase code below this ...
}
function updateGreeting() {
    const now = new Date();
    const hours = now.getHours();
    const greetingElement = document.getElementById('greeting-text');
    const dateElement = document.getElementById('day-date');
    
    let greeting = "Good Evening";
    if (hours < 12) greeting = "Good Morning";
    else if (hours < 18) greeting = "Good Afternoon";
    
    if (greetingElement) greetingElement.innerHTML = `${greeting}, <em>Friend</em>`;
    if (dateElement) dateElement.innerText = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

// Run it immediately
updateGreeting();
async function exportToPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // الألوان الثابتة للهوية البصرية
    const coffeeColor = [140, 120, 98]; // #8c7862
    const creamColor = [249, 247, 242]; // #f9f7f2
    const darkColor = [26, 26, 26];    // #1a1a1a

    // 1. خلفية الصفحة الكاملة
    doc.setFillColor(creamColor[0], creamColor[1], creamColor[2]);
    doc.rect(0, 0, 210, 297, 'F');

    // 2. الشعار في الزاوية (Italic)
    doc.setFont("times", "italic");
    doc.setFontSize(16);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.text("Financial Suite", 160, 25);

    // 3. العنوان الرئيسي وخط التقسيم العلوي
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.text("Financial Suite Report", 20, 30);
    doc.setDrawColor(coffeeColor[0], coffeeColor[1], coffeeColor[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 35, 190, 35);

    // دالة مساعدة لجلب القيم
    const getValue = (id) => {
        const el = document.getElementById(id);
        return el ? el.innerText : `${currentSymbol}0.00`;
    };

    // مصفوفة البيانات
    const results = [
        { label: "Subscriptions", value: getValue('sub-res') },
        { label: "Tip Calculator", value: getValue('tip-res') },
        { label: "Monthly Budget", value: getValue('res-needs') },
        { label: "Savings Goal", value: `${document.getElementById('save-res')?.innerText || "0"} Months` },
        { label: "Debt Payoff", value: `${document.getElementById('debt-res')?.innerText || "0"} Months` }
    ];

    // 4. رسم الأقسام بشكل جمالي
    let yPos = 55;
    doc.setFont("helvetica", "normal");
    
    results.forEach((item, index) => {
        // رسم مستطيل خفيف خلف كل قسم (Alternating background)
        if (index % 2 === 0) {
            doc.setFillColor(240, 237, 230); // لون أغمق قليلاً من الكريم للتنويع
            doc.rect(20, yPos - 7, 170, 15, 'F');
        }

        // رسم خط جانبي رفيع (Accent line) لكل قسم
        doc.setDrawColor(coffeeColor[0], coffeeColor[1], coffeeColor[2]);
        doc.setLineWidth(1);
        doc.line(20, yPos - 7, 20, yPos + 8);

        // كتابة النص
        doc.setFontSize(11);
        doc.setTextColor(coffeeColor[0], coffeeColor[1], coffeeColor[2]);
        doc.text(item.label.toUpperCase(), 25, yPos + 2);

        doc.setFontSize(13);
        doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
        doc.text(item.value, 185, yPos + 2, { align: "right" });

        yPos += 18; // المسافة بين كل قسم والآخر
    });

    // 5. التذييل (Footer)
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    const dateStr = new Date().toLocaleDateString();
    doc.text(`Official Document | ${dateStr} | Currency: ${currentSymbol}`, 20, 285);
    doc.line(20, 280, 190, 280); // خط بسيط قبل التذييل

    doc.save("my-financial-report.pdf");
}
