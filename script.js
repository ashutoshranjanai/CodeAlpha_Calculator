const currentDisplay = document.getElementById("current");
const previousDisplay = document.getElementById("previous");

let currentInput = "0";
let previousInput = "";
let operator = null;
let shouldReset = false;

function updateDisplay() {
    currentDisplay.textContent = currentInput;

    if (operator !== null) {
        previousDisplay.textContent =
            `${previousInput} ${getSymbol(operator)}`;
    } else {
        previousDisplay.textContent = "";
    }
}

function getSymbol(op) {
    const symbols = {
        "+": "+",
        "-": "−",
        "*": "×",
        "/": "÷"
    };
    return symbols[op];
}

function appendNumber(number) {
    if (currentInput === "Error") clearCalculator();

    if (shouldReset) {
        currentInput = number;
        shouldReset = false;
    } else {
        if (currentInput === "0") {
            currentInput = number;
        } else if (currentInput.length < 15) {
            currentInput += number;
        }
    }

    updateDisplay();
}

function appendDecimal() {
    if (currentInput === "Error") clearCalculator();

    if (shouldReset) {
        currentInput = "0.";
        shouldReset = false;
    } else if (!currentInput.includes(".")) {
        currentInput += ".";
    }

    updateDisplay();
}

function chooseOperator(nextOperator) {
    if (currentInput === "Error") return;

    if (operator !== null && !shouldReset) {
        calculate();
    }

    previousInput = currentInput;
    operator = nextOperator;
    shouldReset = true;
    updateDisplay();
}

function calculate() {
    if (operator === null || shouldReset) return;

    const first = parseFloat(previousInput);
    const second = parseFloat(currentInput);
    let result;

    switch (operator) {
        case "+":
            result = first + second;
            break;
        case "-":
            result = first - second;
            break;
        case "*":
            result = first * second;
            break;
        case "/":
            if (second === 0) {
                currentInput = "Error";
                previousInput = "";
                operator = null;
                shouldReset = true;
                updateDisplay();
                return;
            }
            result = first / second;
            break;
    }

    currentInput = String(
        Number.parseFloat(result.toPrecision(12))
    );

    previousInput = "";
    operator = null;
    shouldReset = true;
    updateDisplay();
}

function clearCalculator() {
    currentInput = "0";
    previousInput = "";
    operator = null;
    shouldReset = false;
    updateDisplay();
}

function deleteNumber() {
    if (currentInput === "Error" || shouldReset) {
        currentInput = "0";
        shouldReset = false;
    } else {
        currentInput = currentInput.slice(0, -1) || "0";
    }

    updateDisplay();
}

function percentage() {
    if (currentInput === "Error") return;

    currentInput = String(
        parseFloat(currentInput) / 100
    );

    shouldReset = true;
    updateDisplay();
}

function toggleSign() {
    if (currentInput === "Error" || currentInput === "0") return;

    currentInput = currentInput.startsWith("-")
        ? currentInput.slice(1)
        : "-" + currentInput;

    updateDisplay();
}

// Button click handling
document.querySelectorAll("[data-number]").forEach(button => {
    button.addEventListener("click", () => {
        appendNumber(button.dataset.number);
    });
});

document.querySelectorAll("[data-operator]").forEach(button => {
    button.addEventListener("click", () => {
        chooseOperator(button.dataset.operator);
    });
});

document.querySelectorAll("[data-action]").forEach(button => {
    button.addEventListener("click", () => {
        const action = button.dataset.action;

        switch (action) {
            case "clear":
                clearCalculator();
                break;
            case "delete":
                deleteNumber();
                break;
            case "decimal":
                appendDecimal();
                break;
            case "equals":
                calculate();
                break;
            case "percent":
                percentage();
                break;
            case "sign":
                toggleSign();
                break;
        }
    });
});

// Keyboard support
document.addEventListener("keydown", event => {
    const key = event.key;

    if (/^[0-9]$/.test(key)) {
        appendNumber(key);
    } else if (["+", "-", "*", "/"].includes(key)) {
        chooseOperator(key);
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    } else if (key === ".") {
        appendDecimal();
    } else if (key === "Backspace") {
        deleteNumber();
    } else if (key === "Escape") {
        clearCalculator();
    } else if (key === "%") {
        percentage();
    }
});

updateDisplay();