let gridSize = 9;
let originalBoard = [];
let solutions = [];
let currentIndex = 0;

// Create Sudoku Grid Based on User Input
document.getElementById("create-grid-btn").addEventListener("click", function() {
    gridSize = parseInt(document.getElementById("grid-size").value);
    if (!gridSize || gridSize <= 0 || gridSize > 9) {
        alert("Please enter a valid number between 1 and 9.");
        return;
    }
    createGrid(gridSize);
    document.getElementById("sudoku-board").classList.remove("hidden");
    document.querySelector(".buttons").classList.remove("hidden");
    document.querySelector('.carousel-navigation').classList.add("hidden"); // Hide carousel navigation
    document.getElementById("solution-info").classList.add("hidden"); // Hide solution info
    document.getElementById("carousel-content").innerHTML = ''; // Clear previous carousel content
});

// Create the Sudoku Grid
function createGrid(size) {
    const board = document.getElementById("sudoku-board");
    board.innerHTML = ''; // Clear previous grid
    board.style.gridTemplateColumns = `repeat(${size}, 40px)`;
    board.style.gridTemplateRows = `repeat(${size}, 40px)`;

    for (let i = 0; i < size * size; i++) {
        let input = document.createElement("input");
        input.setAttribute("type", "number");
        input.setAttribute("min", "1");
        input.setAttribute("max", size);
        input.classList.add("grid-input");
        input.addEventListener('input', function() {
            this.classList.add('user-input'); // Change color for user inputs
        });
        board.appendChild(input);
    }
}

// Get the board values from the grid
function getBoard() {
    const board = [];
    const inputs = document.querySelectorAll('#sudoku-board input');
    let row = [];

    inputs.forEach((input, i) => {
        const val = input.value ? parseInt(input.value) : 0;
        row.push(val);
        if ((i + 1) % gridSize === 0) {
            board.push(row);
            row = [];
        }
    });

    originalBoard = board.map(row => row.slice()); // Save the original board
    return board;
}

// Find empty cell
function findEmptyCell(board) {
    for (let row = 0; row < gridSize; row++) {
        for (let col = 0; col < gridSize; col++) {
            if (board[row][col] === 0) {
                return [row, col];
            }
        }
    }
    return null; // No empty cells
}

// Solve Sudoku using backtracking and return all possible solutions
function solveSudoku(board, solutions = []) {
    let emptyCell = findEmptyCell(board);
    if (!emptyCell) {
        solutions.push(board.map(row => row.slice())); // No more empty cells, solution found
        return true;
    }

    let [row, col] = emptyCell;

    for (let num = 1; num <= gridSize; num++) {
        if (isValid(board, row, col, num)) {
            board[row][col] = num;
            solveSudoku(board, solutions);  // Try solving with this value
            
            board[row][col] = 0; // Backtrack
        }
    }
    return false; // No valid number found, trigger backtracking
}

// Display solutions in the same grid, replacing the Sudoku solver inputs
function displaySolutionInPlace(solution) {
    const inputs = document.querySelectorAll('#sudoku-board input');
    
    solution.forEach((row, rowIndex) => {
        row.forEach((value, colIndex) => {
            let input = inputs[rowIndex * gridSize + colIndex];
            input.value = value;
            input.disabled = true; // Disable editing
            
            // Highlight if it's part of the original board
            if (originalBoard[rowIndex][colIndex] !== 0) {
                input.classList.add("disabled-user");
            }
        });
    });
}

// Check if placing number is valid
function isValid(board, row, col, num) {
    // Check row and column
    for (let i = 0; i < gridSize; i++) {
        if (board[row][i] === num || board[i][col] === num) {
            return false;
        }
    }

    // For non-perfect squares like 5x5, 6x6, 7x7, skip sub-grid check
    if (Math.sqrt(gridSize) % 1 !== 0) {
        return true;
    }

    // If gridSize is a perfect square (e.g., 4x4 or 9x9), check sub-grid
    let boxSize = Math.sqrt(gridSize);
    const startRow = Math.floor(row / boxSize) * boxSize;
    const startCol = Math.floor(col / boxSize) * boxSize;

    for (let i = 0; i < boxSize; i++) {
        for (let j = 0; j < boxSize; j++) {
            if (board[startRow + i][startCol + j] === num) {
                return false;
            }
        }
    }

    return true;
}

// Event listener for the Solve button
document.getElementById('solve-btn').addEventListener('click', function() {
    const board = getBoard();
    solutions = [];
    solveSudoku(board, solutions);

    if (solutions.length > 0) {
        currentIndex = 0;
        displaySolutionInPlace(solutions[currentIndex]);

        if (solutions.length > 1) {
            document.querySelector('.carousel-navigation').classList.remove("hidden"); // Show navigation buttons
        }

        document.getElementById("solve-btn").disabled = true; // Disable the Solve button
        document.getElementById("solution-info").classList.remove("hidden");
        updateSolutionInfo();
    } else {
        alert("No solution found for the given input.");
    }
});

// Event listener for the Reset button
document.getElementById('reset-btn').addEventListener('click', function() {
    createGrid(gridSize);
    document.querySelector('.carousel-navigation').classList.add('hidden'); // Hide navigation
    document.getElementById("solve-btn").disabled = false; // Re-enable the Solve button
    document.getElementById("solution-info").classList.add("hidden"); // Hide solution info
});

// Carousel navigation functionality
document.getElementById('next-btn').addEventListener('click', function() {
    currentIndex = (currentIndex + 1) % solutions.length;
    displaySolutionInPlace(solutions[currentIndex]);
    updateSolutionInfo();
});

document.getElementById('prev-btn').addEventListener('click', function() {
    currentIndex = (currentIndex - 1 + solutions.length) % solutions.length;
    displaySolutionInPlace(solutions[currentIndex]);
    updateSolutionInfo();
});

// Update solution info text like "Solution 1 of X"
function updateSolutionInfo() {
    const infoText = `Solution ${currentIndex + 1} of ${solutions.length}`;
    document.getElementById("solution-info").textContent = infoText;
}
