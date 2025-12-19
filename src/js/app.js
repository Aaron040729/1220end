// app.js

// SCORM API initialization (use project SCORM wrapper if available)
var scorm = window.SCORM || null;

if (!scorm) {
    // fallback shim to avoid errors when SCORM not available
    scorm = {
        init: function(){ return false; },
        setValue: function(){ return false; },
        commit: function(){ return false; },
        finish: function(){ return false; },
        setScore: function(){ return false; }
    };
}

// Variables to store user data
var userScore = 0;
var userAnswers = [];

// Load questions from CSV
function loadQuestions() {
    fetch('../data/questions.csv')
        .then(response => response.text())
        .then(data => {
            const questions = parseCSV(data);
            displayQuestions(questions);
        });
}

// Parse CSV data
function parseCSV(data) {
    const lines = data.split('\n');
    const questions = lines.map(line => {
        const [question, option_a, option_b, option_c, correct_answer] = line.split(',');
        return { question, option_a, option_b, option_c, correct_answer };
    });
    return questions;
}

// Display questions on the page
function displayQuestions(questions) {
    const quizContainer = document.getElementById('quiz');
    questions.forEach((q, index) => {
        const questionElement = document.createElement('div');
        questionElement.innerHTML = `
            <p>${q.question}</p>
            <input type="radio" name="question${index}" value="${q.option_a}">${q.option_a}<br>
            <input type="radio" name="question${index}" value="${q.option_b}">${q.option_b}<br>
            <input type="radio" name="question${index}" value="${q.option_c}">${q.option_c}<br>
        `;
        quizContainer.appendChild(questionElement);
    });
}

// Calculate score and save to SCORM
function calculateScore() {
    const questions = document.querySelectorAll('div');
    questions.forEach((q, index) => {
        const selectedOption = q.querySelector(`input[name="question${index}"]:checked`);
        if (selectedOption && selectedOption.value === q.correct_answer) {
            userScore++;
        }
    });
    // 儲存分數到 SCORM（若 wrapper 有 setScore helper，則使用之）
    if (typeof scorm.setScore === 'function') {
        scorm.setScore(userScore);
    } else if (typeof scorm.setValue === 'function') {
        scorm.setValue('cmi.core.score.raw', userScore);
        if (typeof scorm.commit === 'function') scorm.commit();
    }
}

// Initialize SCORM and load questions
function init() {
    if (scorm && typeof scorm.init === 'function') scorm.init();
    loadQuestions();
}

// Event listener for form submission
var submitBtn = document.getElementById('submit');
if (submitBtn) {
    submitBtn.addEventListener('click', function() {
        calculateScore();
        if (scorm && typeof scorm.finish === 'function') scorm.finish();
    });
}

// Start the application
window.onload = init;