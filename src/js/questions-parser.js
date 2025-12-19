// This file is responsible for parsing the questions from the questions.csv file and converting them into a usable format for the application.

async function fetchQuestions() {
    const response = await fetch('../data/questions.csv');
    const data = await response.text();
    return parseCSV(data);
}

function parseCSV(data) {
    const lines = data.split('\n').map(line => line.split(','));
    const questions = [];

    for (let i = 1; i < lines.length; i++) { // Skip header
        const [question, option_a, option_b, option_c, correct_answer] = lines[i];
        if (question) {
            questions.push({
                question,
                options: {
                    a: option_a,
                    b: option_b,
                    c: option_c
                },
                correctAnswer: correct_answer
            });
        }
    }
    return questions;
}

// 暴露到全域，供非 module 的腳本呼叫
window.fetchQuestions = fetchQuestions;