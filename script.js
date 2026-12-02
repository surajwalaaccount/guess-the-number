/* ELEMENTS */
const startInput = document.getElementById("start-limit");
const endInput = document.getElementById("end-limit");
const maxAttemptsInput = document.getElementById("max-attempts");
const guessInput = document.getElementById("guess-input");

const attemptsDisplay = document.getElementById("attempts");
const bestScoreDisplay = document.getElementById("best-score");
const message = document.getElementById("message");

const submitBtn = document.getElementById("submit-btn");
const restartBtn = document.getElementById("restart-btn");
const rangeText = document.getElementById("range-text");
const themeBtn = document.getElementById("theme-btn");

/* GAME VARIABLES */
let secretNumber = null;
let startLimit = 1;
let endLimit = 50;
let attempts = 0;
let maxAttempts = 7;
let gameOver = true;
let bestScore = null;

/* DARK / LIGHT MODE */
function setTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");

    themeBtn.textContent =
        theme === "dark" ? "☀️ Light" : "🌙 Dark";

    document.querySelector('meta[name="theme-color"]')
        .setAttribute(
            "content",
            theme === "dark" ? "#101126" : "#6d5dfc"
        );

    localStorage.setItem("guessNumberTheme", theme);
}

const savedTheme = localStorage.getItem("guessNumberTheme");
setTheme(savedTheme === "dark" ? "dark" : "light");

themeBtn.addEventListener("click", function() {
    setTheme(
        document.body.classList.contains("dark")
            ? "light"
            : "dark"
    );
});

/* SHOW MESSAGE */
function showMessage(text, type = "") {
    message.textContent = text;
    message.className = "message";

    if (type) {
        message.classList.add(type);
    }
}

/* LOAD BEST SCORE */
function loadBestScore() {
    const key = "bestScore_" + startLimit + "_" + endLimit;
    const savedScore = localStorage.getItem(key);

    bestScore = savedScore === null ? null : Number(savedScore);

    bestScoreDisplay.textContent =
        bestScore === null ? "--" : bestScore;
}

/* START GAME */
function startGame() {
    const newStart = Number(startInput.value);
    const newEnd = Number(endInput.value);
    const newAttempts = Number(maxAttemptsInput.value);

    if (
        startInput.value.trim() === "" ||
        !Number.isSafeInteger(newStart) ||
        newStart < 1 ||
        newStart > 1000000000
    ) {
        gameOver = true;
        guessInput.disabled = true;
        submitBtn.disabled = true;
        showMessage("Please enter a valid Start Limit!", "error");
        startInput.focus();
        return;
    }

    if (
        endInput.value.trim() === "" ||
        !Number.isSafeInteger(newEnd) ||
        newEnd <= newStart ||
        newEnd > 1000000000
    ) {
        gameOver = true;
        guessInput.disabled = true;
        submitBtn.disabled = true;
        showMessage(
            "End Limit must be greater than Start Limit!",
            "error"
        );
        endInput.focus();
        return;
    }

    if (
        maxAttemptsInput.value.trim() === "" ||
        !Number.isInteger(newAttempts) ||
        newAttempts < 1 ||
        newAttempts > 100
    ) {
        gameOver = true;
        guessInput.disabled = true;
        submitBtn.disabled = true;
        showMessage(
            "Attempts must be between 1 and 100!",
            "error"
        );
        maxAttemptsInput.focus();
        return;
    }

    startLimit = newStart;
    endLimit = newEnd;
    maxAttempts = newAttempts;

    secretNumber =
        Math.floor(
            Math.random() * (endLimit - startLimit + 1)
        ) + startLimit;

    attempts = 0;
    gameOver = false;

    guessInput.value = "";
    guessInput.min = startLimit;
    guessInput.max = endLimit;

    guessInput.disabled = false;
    submitBtn.disabled = false;

    rangeText.textContent =
        "Choose between " + startLimit + " and " + endLimit;

    attemptsDisplay.textContent =
        attempts + " / " + maxAttempts;

    loadBestScore();

    showMessage("Game started! Make your first guess.");

    console.log("Secret Number:", secretNumber);

    guessInput.focus();
}

/* CHECK GUESS */
function checkGuess() {
    if (gameOver) return;

    const guess = Number(guessInput.value);

    if (guessInput.value.trim() === "") {
        showMessage("Please enter a number!", "error");
        guessInput.focus();
        return;
    }

    if (!Number.isSafeInteger(guess)) {
        showMessage("Please enter a valid whole number!", "error");
        guessInput.focus();
        return;
    }

    if (guess < startLimit || guess > endLimit) {
        showMessage(
            "Enter a number between " + startLimit + " and " + endLimit + "!",
            "error"
        );
        guessInput.value = "";
        guessInput.focus();
        return;
    }

    attempts++;

    attemptsDisplay.textContent =
        attempts + " / " + maxAttempts;

    if (guess === secretNumber) {
        gameOver = true;

        showMessage(
            "🎉 Correct! You Won in " + attempts + " attempts!",
            "correct"
        );

        const key = "bestScore_" + startLimit + "_" + endLimit;

        if (bestScore === null || attempts < bestScore) {
            bestScore = attempts;
            localStorage.setItem(key, bestScore);
            bestScoreDisplay.textContent = bestScore;
        }

        submitBtn.disabled = true;
        guessInput.disabled = true;
    }

    else if (guess < secretNumber) {
        if (attempts >= maxAttempts) {
            endGame();
        } else {
            showMessage(
                "⬇ Your number is LOW! Try a higher number.",
                "low"
            );
        }
    }

    else {
        if (attempts >= maxAttempts) {
            endGame();
        } else {
            showMessage(
                "⬆ Your number is HIGH! Try a lower number.",
                "high"
            );
        }
    }

    if (!gameOver) {
        guessInput.value = "";
        guessInput.focus();
    }
}

/* GAME OVER */
function endGame() {
    gameOver = true;

    showMessage(
        "Game Over! Correct number was " + secretNumber,
        "high"
    );

    submitBtn.disabled = true;
    guessInput.disabled = true;
}

/* EVENTS */
submitBtn.addEventListener("click", checkGuess);
restartBtn.addEventListener("click", startGame);

guessInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        checkGuess();
    }
});

/* INITIALIZE */
bestScoreDisplay.textContent = "--";
startGame();
