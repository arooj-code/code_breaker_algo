/* ============================================================
   main.js — Handles all logic and page routing based on filename
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Highlight Active Nav Link
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        if (link.getAttribute('href') === currentPage) link.classList.add('active');
    });

    // 2. Route to specific page logic
    if (currentPage === 'index.html') initBinaryRain();
    if (currentPage === 'game.html') initGame();
    if (currentPage === 'decrease.html') initDecreaseConquer();
    if (currentPage === 'exhaustive.html') initExhaustiveSearch();
    if (currentPage === 'quiz.html') initQuiz();
});

// ==========================================
// HOME PAGE LOGIC (Binary Rain)
// ==========================================
function initBinaryRain() {
    const canvas = document.getElementById('binary-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let columns = [];
    function resize() {
        canvas.width = window.innerWidth; canvas.height = canvas.parentElement.clientHeight;
        columns = Array.from({ length: Math.floor(canvas.width / 20) }, () => Math.random() * canvas.height);
    }
    window.addEventListener('resize', resize); resize();
    function draw() {
        ctx.fillStyle = 'rgba(7, 11, 24, 0.1)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = '16px monospace'; ctx.fillStyle = 'rgba(57, 224, 255, 0.7)';
        columns.forEach((y, i) => {
            ctx.fillText(Math.random() > 0.5 ? '1' : '0', i * 20, y);
            columns[i] = y > canvas.height && Math.random() > 0.95 ? 0 : y + 16;
        });
        requestAnimationFrame(draw);
    }
    draw();
}

// ==========================================
// GAME PAGE LOGIC
// ==========================================
let secretCode = "";
function initGame() {
    document.getElementById('start-game-btn').addEventListener('click', () => {
        const n = parseInt(document.getElementById('length-select').value);
        secretCode = Array.from({ length: n }, () => Math.random() < 0.5 ? '0' : '1').join('');
        document.getElementById('game-area').style.display = 'block';
        document.getElementById('setup-area').style.display = 'none';
        document.getElementById('guess-input').maxLength = n;
        document.getElementById('guess-input').placeholder = "0".repeat(n);
        document.getElementById('history-body').innerHTML = "";
        document.getElementById('feedback').innerHTML = "";
        document.getElementById('guess-input').value = "";
        document.getElementById('guess-input').focus();
    });

    document.getElementById('submit-guess-btn').addEventListener('click', () => {
        const guess = document.getElementById('guess-input').value;
        if (guess.length !== secretCode.length || /[^01]/.test(guess)) {
            alert("Please enter exactly " + secretCode.length + " bits (0s and 1s)."); return;
        }
        let matches = 0;
        for (let i = 0; i < secretCode.length; i++) if (secretCode[i] === guess[i]) matches++;
        
        const row = `<tr><td class="mono">${guess}</td><td class="mono" style="color:var(--cyan)">${matches}</td></tr>`;
        document.getElementById('history-body').insertAdjacentHTML('afterbegin', row);

        if (matches === secretCode.length) {
            document.getElementById('feedback').innerHTML = `<div class="feedback success">Mission Accomplished! The code was ${secretCode}.</div>`;
            document.getElementById('submit-guess-btn').disabled = true;
        }
        document.getElementById('guess-input').value = "";
        document.getElementById('guess-input').focus();
    });
}

// ==========================================
// DECREASE & CONQUER VISUALIZATION
// ==========================================
let dcSecret = "", dcQuestions = [], dcAnswers = [], dcStep = 0;
function initDecreaseConquer() {
    document.getElementById('dc-start').addEventListener('click', () => {
        const n = parseInt(document.getElementById('dc-length').value);
        dcSecret = Array.from({ length: n }, () => Math.random() < 0.5 ? '0' : '1').join('');
        dcQuestions = []; dcAnswers = []; dcStep = 0;
        
        // Generate the n questions exactly as per documentation
        for (let i = 1; i <= n; i++) {
            let q = "1".repeat(i - 1) + "0".repeat(n - i + 1);
            dcQuestions.push(q);
            let matches = 0;
            for (let j = 0; j < n; j++) if (q[j] === dcSecret[j]) matches++;
            dcAnswers.push(matches);
        }
        
        document.getElementById('dc-setup').style.display = 'none';
        document.getElementById('dc-viz').style.display = 'block';
        document.getElementById('dc-secret').innerText = dcSecret; // revealed at end
        document.getElementById('dc-secret').style.filter = "blur(6px)";
        dcStep = 0; updateDCUI();
    });

    document.getElementById('dc-next').addEventListener('click', () => { if (dcStep < dcQuestions.length + 1) { dcStep++; updateDCUI(); } });
    document.getElementById('dc-prev').addEventListener('click', () => { if (dcStep > 0) { dcStep--; updateDCUI(); } });
}

function updateDCUI() {
    const n = dcSecret.length;
    let html = "";
    
    if (dcStep < dcQuestions.length) {
        // Showing the questioning phase
        html += `<p>Step ${dcStep + 1}: Ask question <strong>${dcQuestions[dcStep]}</strong></p>`;
        html += `<p>Answer received: <strong style="color:var(--cyan)">${dcAnswers[dcStep]}</strong></p>`;
    } else {
        // Final deduction phase
        html += `<p>All questions asked. Now we deduce the bits!</p>`;
        let recovered = "";
        for (let i = 0; i < n - 1; i++) {
            recovered += dcAnswers[i + 1] > dcAnswers[i] ? "1" : "0";
        }
        let zeroCount = dcAnswers[0];
        let knownZeros = (recovered.match(/0/g) || []).length;
        recovered += (knownZeros === zeroCount) ? "1" : "0";
        
        html += `<p>Recovered Code: <strong class="mono" style="font-size:20px; color:var(--cyan)">${recovered}</strong></p>`;
        document.getElementById('dc-secret').style.filter = "none";
    }

    // Show answer array
    html += `<div style="margin-top:20px; font-family:var(--mono)">Answers Array: [${dcAnswers.join(", ")}]</div>`;
    document.getElementById('dc-output').innerHTML = html;
}

// ==========================================
// EXHAUSTIVE SEARCH VISUALIZATION
// ==========================================
let exSecret = "", exCandidates = [], exStep = 0;
function initExhaustiveSearch() {
    document.getElementById('ex-start').addEventListener('click', () => {
        const n = parseInt(document.getElementById('ex-length').value);
        exSecret = Array.from({ length: n }, () => Math.random() < 0.5 ? '0' : '1').join('');
        exCandidates = [];
        
        // Generate candidates in order 000, 001, 010...
        for (let i = 0; i < Math.pow(2, n); i++) {
            exCandidates.push(i.toString(2).padStart(n, '0'));
        }
        exStep = 0;
        
        document.getElementById('ex-setup').style.display = 'none';
        document.getElementById('ex-viz').style.display = 'block';
        document.getElementById('ex-secret').innerText = exSecret;
        document.getElementById('ex-secret').style.filter = "blur(6px)";
        updateExUI();
    });

    document.getElementById('ex-next').addEventListener('click', () => { if (exStep < exCandidates.length - 1) { exStep++; updateExUI(); } });
    document.getElementById('ex-prev').addEventListener('click', () => { if (exStep > 0) { exStep--; updateExUI(); } });
}

function updateExUI() {
    const candidate = exCandidates[exStep];
    let matches = 0;
    for (let i = 0; i < exSecret.length; i++) if (candidate[i] === exSecret[i]) matches++;
    
    let html = `<p>Trying Candidate: <strong class="mono" style="font-size:20px; color:var(--cyan)">${candidate}</strong></p>`;
    html += `<p>Matching positions: <strong>${matches}</strong> out of ${exSecret.length}</p>`;
    
    if (matches === exSecret.length) {
        html += `<div class="feedback success">Code found! The secret was ${candidate}.</div>`;
        document.getElementById('ex-secret').style.filter = "none";
    } else {
        html += `<p>Candidates tested: ${exStep + 1}</p>`;
    }
    document.getElementById('ex-output').innerHTML = html;
}

// ==========================================
// QUIZ LOGIC
// ==========================================
function initQuiz() {
    const questions = [
        { q: "What is the maximum number of questions Algorithm 1 (Decrease & Conquer) needs?", a: ["n", "2^n", "n/2", "n^2"], c: 0 },
        { q: "What is the worst-case time complexity of Exhaustive Search?", a: ["Θ(n)", "Θ(n log n)", "Θ(n * 2^n)", "Θ(2^n)"], c: 2 },
        { q: "If A[i+1] > A[i] in Decrease & Conquer, the secret bit is:", a: ["1", "0", "Unknown", "Random"], c: 0 }
    ];
    
    let html = "";
    questions.forEach((item, index) => {
        html += `<div class="card" style="margin-bottom:16px">
            <h3>${index + 1}. ${item.q}</h3>
            <div style="margin-top:12px; display:flex; flex-direction:column; gap:8px;">
                ${item.a.map((opt, i) => `<label><input type="radio" name="q${index}" value="${i}"> <span class="mono">${opt}</span></label>`).join('')}
            </div>
        </div>`;
    });
    html += `<button class="btn btn-primary" id="submit-quiz">Submit Quiz</button>`;
    html += `<div id="quiz-result" class="feedback" style="display:none; margin-top:20px;"></div>`;
    document.getElementById('quiz-container').innerHTML = html;

    document.getElementById('submit-quiz').addEventListener('click', () => {
        let score = 0;
        questions.forEach((item, index) => {
            const selected = document.querySelector(`input[name="q${index}"]:checked`);
            if (selected && parseInt(selected.value) === item.c) score++;
        });
        const res = document.getElementById('quiz-result');
        res.style.display = "block";
        res.innerHTML = `You scored ${score} out of ${questions.length}!`;
    });
}