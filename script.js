// --- THEME SWITCHER LOGIC ---
const themeMenu = document.getElementById('themeMenu');

function toggleThemeMenu() {
    themeMenu.classList.toggle('active');
}

// Close menu when clicking outside
document.addEventListener('click', function(event) {
    const isClickInside = document.getElementById('themeToggleBtn').contains(event.target) || themeMenu.contains(event.target);
    if (!isClickInside) {
        themeMenu.classList.remove('active');
    }
});

function setTheme(themeName) {
    if (themeName === 'default') {
        document.body.removeAttribute('data-theme');
    } else {
        document.body.setAttribute('data-theme', themeName);
    }
    localStorage.setItem('jee_theme', themeName);
    themeMenu.classList.remove('active');
}

// Load saved theme on start
const savedTheme = localStorage.getItem('jee_theme');
if (savedTheme) {
    setTheme(savedTheme);
}


// --- EXISTING COUNTDOWN LOGIC ---
const targetDate = new Date("Jan 21, 2027 00:00:00").getTime();
const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');

function updateTimer() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.innerText = days.toString().padStart(2, '0');
    hoursEl.innerText = hours.toString().padStart(2, '0');
    minutesEl.innerText = minutes.toString().padStart(2, '0');
    secondsEl.innerText = seconds.toString().padStart(2, '0');
}

setInterval(updateTimer, 1000);
updateTimer();


// --- STREAK COUNTER LOGIC ---
function updateStreak() {
    const today = new Date().toDateString();
    const lastLogin = localStorage.getItem('jee_last_login');
    let streak = parseInt(localStorage.getItem('jee_streak_count')) || 0;

    if (lastLogin !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastLogin === yesterday.toDateString()) {
            streak++;
        } else {
            streak = 1; // Reset or start new
        }
        localStorage.setItem('jee_last_login', today);
        localStorage.setItem('jee_streak_count', streak);
    }
    document.getElementById('streakCount').innerText = streak;
}
updateStreak();


// --- DAILY TODO LOGIC ---
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const taskCount = document.getElementById('task-count');
let todos = JSON.parse(localStorage.getItem('jee_prep_todos')) || [];

function saveTodos() {
    localStorage.setItem('jee_prep_todos', JSON.stringify(todos));
    renderTodos();
}

function renderTodos() {
    todoList.innerHTML = '';
    let completedCount = 0;
    
    if (todos.length === 0) {
        todoList.innerHTML = '<li style="text-align:center; opacity: 0.6; padding:1rem; font-style:italic;">No tasks yet. Add one!</li>';
    }

    todos.forEach((todo, index) => {
        if(todo.completed) completedCount++;
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <div style="display:flex; align-items:center; cursor:pointer; flex:1;" onclick="toggleTodo(${index})">
                <div class="todo-checkbox"></div>
                <span>${todo.text}</span>
            </div>
            <button onclick="deleteTodo(${index})" class="delete-btn">×</button>
        `;
        todoList.appendChild(li);
    });
    taskCount.innerText = `${completedCount}/${todos.length}`;
}

function addTodo() {
    const text = todoInput.value.trim();
    if (text) {
        todos.push({ text: text, completed: false });
        todoInput.value = '';
        saveTodos();
    }
}

function toggleTodo(index) {
    todos[index].completed = !todos[index].completed;
    saveTodos();
}

function deleteTodo(index) {
    todos.splice(index, 1);
    saveTodos();
}

todoInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') addTodo();
});
renderTodos();


// --- WEEKLY GOALS LOGIC ---
const weeklyInput = document.getElementById('weeklyInput');
const weeklyList = document.getElementById('weeklyList');
const weeklyCount = document.getElementById('weekly-count');
let weeklyTodos = JSON.parse(localStorage.getItem('jee_weekly_goals')) || [];

function saveWeekly() {
    localStorage.setItem('jee_weekly_goals', JSON.stringify(weeklyTodos));
    renderWeekly();
}

function renderWeekly() {
    weeklyList.innerHTML = '';
    let completedCount = 0;
    
    if (weeklyTodos.length === 0) {
        weeklyList.innerHTML = '<li style="text-align:center; opacity: 0.6; padding:1rem; font-style:italic;">Set a goal for the week!</li>';
    }

    weeklyTodos.forEach((todo, index) => {
        if(todo.completed) completedCount++;
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <div style="display:flex; align-items:center; cursor:pointer; flex:1;" onclick="toggleWeekly(${index})">
                <div class="todo-checkbox"></div>
                <span>${todo.text}</span>
            </div>
            <button onclick="deleteWeekly(${index})" class="delete-btn">×</button>
        `;
        weeklyList.appendChild(li);
    });
    weeklyCount.innerText = `${completedCount}/${weeklyTodos.length}`;
}

function addWeekly() {
    const text = weeklyInput.value.trim();
    if (text) {
        weeklyTodos.push({ text: text, completed: false });
        weeklyInput.value = '';
        saveWeekly();
    }
}

function toggleWeekly(index) {
    weeklyTodos[index].completed = !weeklyTodos[index].completed;
    saveWeekly();
}

function deleteWeekly(index) {
    weeklyTodos.splice(index, 1);
    saveWeekly();
}

weeklyInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') addWeekly();
});
renderWeekly();


// --- SCRATCHPAD LOGIC ---
const scratchpad = document.getElementById('scratchpad');
scratchpad.value = localStorage.getItem('jee_scratchpad') || '';

scratchpad.addEventListener('input', function() {
    localStorage.setItem('jee_scratchpad', this.value);
});


// --- ROBUST FOCUS TIMER & STATS LOGIC (UPDATED WITH STOP & PRECISE TIME) ---
let timerInterval;
let timerEndTime;
let timerPaused = false;
let timerRemainingSeconds = 0;
let currentSessionType = ''; // 'FOCUS' or 'BREAK'
let currentSessionTotalSeconds = 0; // To track how long the session was set for

const timerDisplay = document.getElementById('timerDisplay');
const timerStatus = document.getElementById('timerStatus');
const defaultTitle = document.title;

const btnFocus = document.getElementById('btn-focus');
const btnBreak = document.getElementById('btn-break');
const btnToggle = document.getElementById('btn-toggle');
const btnStop = document.getElementById('btn-stop');
const btnReset = document.getElementById('btn-reset');
const inputFocus = document.getElementById('focusTimeInput');
const inputBreak = document.getElementById('breakTimeInput');

const sessionCountEl = document.getElementById('sessionCount');
const totalFocusTimeEl = document.getElementById('totalFocusTime');

function getVirtualDate() {
    // 5 AM LOGIC: Subtract 5 hours from current time.
    const now = new Date();
    now.setHours(now.getHours() - 5);
    return now.toDateString();
}

function formatDuration(totalSeconds) {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h}h ${m}m ${s}s`;
}

function loadFocusStats() {
    const todayKey = getVirtualDate();
    const lastFocusDate = localStorage.getItem('jee_focus_date');
    
    // Reset counters if we have crossed 5 AM into a new "virtual" day
    if (lastFocusDate !== todayKey) {
        localStorage.setItem('jee_focus_date', todayKey);
        localStorage.setItem('jee_focus_sessions', 0);
        localStorage.setItem('jee_focus_seconds', 0); // Storing seconds now for precision
    }

    // Display current values
    const sessions = localStorage.getItem('jee_focus_sessions') || 0;
    const totalSeconds = parseInt(localStorage.getItem('jee_focus_seconds')) || 0;
    
    sessionCountEl.innerText = sessions;
    totalFocusTimeEl.innerText = formatDuration(totalSeconds);
}

function updateFocusStats(secondsToAdd, completedSession) {
    // First, run the check to see if we crossed 5 AM while the timer was running
    loadFocusStats(); 
    
    let sessions = parseInt(localStorage.getItem('jee_focus_sessions')) || 0;
    let totalSeconds = parseInt(localStorage.getItem('jee_focus_seconds')) || 0;

    if (completedSession) {
        sessions++;
    }
    totalSeconds += secondsToAdd;

    localStorage.setItem('jee_focus_sessions', sessions);
    localStorage.setItem('jee_focus_seconds', totalSeconds);

    // Update UI
    sessionCountEl.innerText = sessions;
    totalFocusTimeEl.innerText = formatDuration(totalSeconds);
}

// Initialize on load
loadFocusStats();

function startFocus() {
    const mins = parseInt(inputFocus.value) || 25;
    currentSessionType = 'FOCUS';
    currentSessionTotalSeconds = mins * 60;
    startSession(currentSessionTotalSeconds, 'Focus Session');
}

function startBreak() {
    const mins = parseInt(inputBreak.value) || 5;
    currentSessionType = 'BREAK';
    currentSessionTotalSeconds = mins * 60;
    startSession(currentSessionTotalSeconds, 'Break Time');
}

function startSession(seconds, label) {
    clearInterval(timerInterval);
    timerRemainingSeconds = seconds;
    timerPaused = false;
    timerEndTime = Date.now() + (seconds * 1000);
    
    updateDisplay(seconds);
    timerStatus.innerText = `${label} running...`;
    
    btnFocus.style.display = 'none';
    btnBreak.style.display = 'none';
    btnReset.style.display = 'none'; // Hide reset during run
    
    btnToggle.style.display = 'inline-block';
    btnToggle.innerText = 'Pause';
    btnToggle.classList.remove('reset');
    btnToggle.classList.add('toggle');
    
    btnStop.style.display = 'inline-block'; // Show Stop button
    
    timerInterval = setInterval(timerTick, 200); 
}

function timerTick() {
    if (timerPaused) return;

    const now = Date.now();
    const left = Math.ceil((timerEndTime - now) / 1000);

    if (left <= 0) {
        clearInterval(timerInterval);
        updateDisplay(0);
        document.title = "Time's Up!";
        timerStatus.innerText = "Session Complete!";
        
        // Log stats only if it was a FOCUS session and it completed naturally
        if (currentSessionType === 'FOCUS') {
            updateFocusStats(currentSessionTotalSeconds, true);
        }

        setTimeout(() => {
           alert(currentSessionType === 'FOCUS' ? "Focus Session Complete! Take a break." : "Break Over! Back to work."); 
           resetUI(); 
        }, 100);
    } else {
        timerRemainingSeconds = left;
        updateDisplay(left);
        document.title = `${formatTime(left)} - ${timerStatus.innerText.split(' ')[0]}`;
    }
}

function toggleTimer() {
    if (timerPaused) {
        timerPaused = false;
        timerEndTime = Date.now() + (timerRemainingSeconds * 1000);
        btnToggle.innerText = 'Pause';
        timerStatus.innerText = "Resumed...";
    } else {
        timerPaused = true;
        btnToggle.innerText = 'Resume';
        timerStatus.innerText = "Paused";
        document.title = `Paused - ${formatTime(timerRemainingSeconds)}`;
    }
}

function stopTimer() {
    if (confirm("Stop session? Time studied so far will be saved, but session won't count as complete.")) {
        clearInterval(timerInterval);
        
        // Calculate how much time was actually spent
        const timeSpent = currentSessionTotalSeconds - timerRemainingSeconds;
        
        if (currentSessionType === 'FOCUS' && timeSpent > 0) {
            updateFocusStats(timeSpent, false); // false = do not increment session count
        }
        
        resetUI();
        timerStatus.innerText = "Session Stopped.";
    }
}

function resetTimer() {
    clearInterval(timerInterval);
    document.title = defaultTitle;
    
    const mins = parseInt(inputFocus.value) || 25;
    updateDisplay(mins * 60);
    
    resetUI();
    timerStatus.innerText = "Ready to grind?";
}

function resetUI() {
    btnFocus.style.display = 'inline-block';
    btnBreak.style.display = 'inline-block';
    btnReset.style.display = 'inline-block';
    
    btnToggle.style.display = 'none';
    btnStop.style.display = 'none'; // Hide stop button
    
    document.title = defaultTitle;
    currentSessionType = '';
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function updateDisplay(seconds) {
    timerDisplay.innerText = formatTime(seconds);
}


// --- SYLLABUS TRACKER & PROGRESS LOGIC ---
const syllabus = {
    physics: [
        "Units & Dimensions", "Kinematics", "NLM & Friction", "Circular Motion", "WPE", 
        "COM", "Rotational Motion", "MPOS (Solids)", "MPOF (Fluids)", "Gravitation", 
        "KTG", "Thermodynamics", "Waves", "Oscillations", "Electric Charges & Fields", 
        "Electric Potential Energy", "Capacitance", "Current Electricity", "Magnetism", 
        "EMI", "AC", "EM Waves", "Ray Optics", "Wave Optics", "Modern Physics", "Errors & Measurement"
    ],
    maths: [
        "Sets, Relations & Functions", "Complex Numbers", "Quadratic Equations", 
        "Matrices & Determinants", "Permutations & Combinations", "Binomial Theorem", 
        "Sequence & Series", "Limits, Continuity & Diff", "Integral Calculus", 
        "Differential Equations", "Straight Lines", "Circles", "Conic Sections", 
        "3D Geometry", "Vector Algebra", "Probability & Statistics", "Trigonometry"
    ],
    chemistry: [
        "Mole Concept", "Atomic Structure", "Thermodynamics", 
        "Solutions", "Chemical Equilibrium","Ionic Equilibrium", "Redox Rxn" ,"Electrochemistry", "Chemical Kinetics", 
        "Periodicity", "Chemical Bonding", "Coordination Compounds", 
        "p-Block Elements", "d- and f-Block", "Salt Analysis", "IUPAC Nomenclature", 
        "GOC", "Isomerism", "Hydrocarbons", "Haloalkanes & Haloarenes", "Alcohols, Phenols & Ethers", 
        "Aldehydes, Ketones & Acids", "Amines", "Biomolecules & Polymers"
    ]
};


let trackerData = JSON.parse(localStorage.getItem('jee_tracker_data')) || {
    physics: {},
    maths: {},
    chemistry: {}
};


let currentSubject = 'physics';

function switchTab(subject) {
    currentSubject = subject;
  
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if(btn.innerText.toLowerCase() === subject) btn.classList.add('active');
    });
    renderTracker();
}

function renderTracker() {
    const tbody = document.getElementById('trackerBody');
    tbody.innerHTML = '';
    const chapters = syllabus[currentSubject];

    chapters.forEach((chapter, index) => {
       
        const data = trackerData[currentSubject][index] || { theory: false, pyqs: false, special: false, revision: '' };

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${chapter}</td>
            <td><input type="checkbox" class="tracker-checkbox" ${data.theory ? 'checked' : ''} onchange="updateTracker('${index}', 'theory', this.checked)"></td>
            <td><input type="checkbox" class="tracker-checkbox" ${data.pyqs ? 'checked' : ''} onchange="updateTracker('${index}', 'pyqs', this.checked)"></td>
            <td><input type="checkbox" class="tracker-checkbox" ${data.special ? 'checked' : ''} onchange="updateTracker('${index}', 'special', this.checked)"></td>
            <td><input type="text" class="revision-input" value="${data.revision}" placeholder="-" oninput="updateTracker('${index}', 'revision', this.value)"></td>
        `;
        tbody.appendChild(tr);
    });
    updateProgressBars();
}

function updateTracker(index, field, value) {
    if (!trackerData[currentSubject][index]) {
        trackerData[currentSubject][index] = { theory: false, pyqs: false, special: false, revision: '' };
    }
    trackerData[currentSubject][index][field] = value;
    localStorage.setItem('jee_tracker_data', JSON.stringify(trackerData));
    updateProgressBars();
}

function updateProgressBars() {
    const subjects = ['physics', 'maths', 'chemistry'];
    
    subjects.forEach(sub => {
        const totalChapters = syllabus[sub].length;
        let completed = 0;
        
        for(let i=0; i<totalChapters; i++) {
            if(trackerData[sub][i] && trackerData[sub][i].theory && trackerData[sub][i].pyqs) {
                completed++;
            }
        }
        
        const pct = Math.round((completed / totalChapters) * 100);
        const subShort = sub === 'physics' ? 'phy' : (sub === 'maths' ? 'math' : 'chem');
        
        document.getElementById(`prog-${subShort}-bar`).style.width = `${pct}%`;
        document.getElementById(`prog-${subShort}-text`).innerText = `${pct}%`;
    });
}

renderTracker();


// --- MISTAKE LOG LOGIC ---
let mistakes = JSON.parse(localStorage.getItem('jee_mistakes')) || [];

function saveMistakes() {
    localStorage.setItem('jee_mistakes', JSON.stringify(mistakes));
    renderMistakes();
}

function renderMistakes() {
    const tbody = document.getElementById('mistakeBody');
    tbody.innerHTML = '';
    
    if (mistakes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="padding: 1.5rem; opacity: 0.6;">No mistakes logged yet. Good job!</td></tr>';
        return;
    }

    mistakes.forEach((m, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${m.topic}</td>
            <td><span class="mistake-tag tag-${m.type}">${m.type}</span></td>
            <td style="text-align:left; font-size: 0.9rem; opacity: 0.9;">${m.note}</td>
            <td><button onclick="deleteMistake(${index})" class="delete-btn" style="float:none;">×</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function addMistake() {
    const topic = document.getElementById('mistakeTopic').value.trim();
    const type = document.getElementById('mistakeType').value;
    const note = document.getElementById('mistakeNote').value.trim();
    
    if (topic && note) {
        mistakes.push({ topic, type, note });
        document.getElementById('mistakeTopic').value = '';
        document.getElementById('mistakeNote').value = '';
        saveMistakes();
    } else {
        alert("Please fill in the topic and what you learned.");
    }
}

function deleteMistake(index) {
    mistakes.splice(index, 1);
    saveMistakes();
}

renderMistakes();


// --- MOCK TEST TRACKER LOGIC ---
let mockScores = JSON.parse(localStorage.getItem('jee_mock_scores')) || [];

function saveMockScores() {
    localStorage.setItem('jee_mock_scores', JSON.stringify(mockScores));
    renderMockTable();
}

function renderMockTable() {
    const tbody = document.getElementById('mockBody');
    tbody.innerHTML = '';
    
    if (mockScores.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="padding: 1.5rem; opacity: 0.6;">No mock tests recorded yet.</td></tr>';
        return;
    }

    mockScores.sort((a, b) => new Date(b.date) - new Date(a.date));

    mockScores.forEach((score, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${score.date}</td>
            <td>${score.p}</td>
            <td>${score.c}</td>
            <td>${score.m}</td>
            <td><strong>${score.total}</strong></td>
            <td><button onclick="deleteMock(${index})" class="delete-btn" style="float:none;">×</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function addMockScore() {
    const date = document.getElementById('mockDate').value;
    const p = parseInt(document.getElementById('mockP').value) || 0;
    const c = parseInt(document.getElementById('mockC').value) || 0;
    const m = parseInt(document.getElementById('mockM').value) || 0;

    if (date) {
        mockScores.push({
            date: date,
            p: p,
            c: c,
            m: m,
            total: p + c + m
        });
        
        document.getElementById('mockDate').value = '';
        document.getElementById('mockP').value = '';
        document.getElementById('mockC').value = '';
        document.getElementById('mockM').value = '';
        
        saveMockScores();
    } else {
        alert("Please select a date.");
    }
}

function deleteMock(index) {
    if(confirm("Delete this score entry?")) {
        mockScores.splice(index, 1);
        saveMockScores();
    }
}

renderMockTable();


// --- QUOTE ROTATION ---
const quotes = [
    "Success is the sum of small efforts, repeated day in and day out.",
    "Don't stop when you're tired. Stop when you're done.",
    "The pain you feel today will be the strength you feel tomorrow.",
    "There is no elevator to success. You have to take the stairs.",
    "Do something today that your future self will thank you for.",
    "Arise, awake, and stop not till the goal is reached.",
    "You don’t get what you wish for. You get what you work for.",
    "Fall seven times, stand up eight.",
    "Hard work beats talent when talent doesn't work hard.",
    "Suffer now and live the rest of your life as a champion.",
    "The pain of discipline is far less than the pain of regret."
];

function rotateQuote() {
    const quoteEl = document.getElementById('quote');
    const randomIndex = Math.floor(Math.random() * quotes.length);
    quoteEl.style.opacity = 0;
    setTimeout(() => {
        quoteEl.innerText = `"${quotes[randomIndex]}"`;
        quoteEl.style.opacity = 1;
    }, 500);
}
setInterval(rotateQuote, 12000);
