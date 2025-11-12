import { useState } from 'react';
import './App.css';

function Square({ value, onSquareClick, isWinning }) {
  return (
    <button className={`square ${isWinning ? 'winner' : ''}`} onClick={onSquareClick}>
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    // if someone already won or the square is filled, do nothing
    if (calculateWinner(squares) || squares[i]) {
      return;
    }
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    // pass the index of the move so the Game can record location
    onPlay(nextSquares, i);
  }

  const win = calculateWinner(squares);
  const winner = win ? win.winner : null;
  const winningLine = win ? win.line : null;

  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else if (squares.every(Boolean)) {
    status = 'Result: Draw';
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  // build board with two loops instead of hardcoding
  const boardRows = [];
  for (let row = 0; row < 3; row++) {
    const squaresRow = [];
    for (let col = 0; col < 3; col++) {
      const idx = row * 3 + col;
      squaresRow.push(
        <Square
          key={idx}
          value={squares[idx]}
          onSquareClick={() => handleClick(idx)}
          isWinning={winningLine && winningLine.includes(idx)}
        />
      );
    }
    boardRows.push(
      <div key={row} className="board-row">
        {squaresRow}
      </div>
    );
  }

  return (
    <>
      <div className="status">{status}</div>
      {boardRows}
    </>
  );
}

export default function Game() {
  // history now stores objects: { squares: Array(9), location: index }
  const [history, setHistory] = useState([{ squares: Array(9).fill(null), location: null }]);
  const [currentMove, setCurrentMove] = useState(0);
  const [isAscending, setIsAscending] = useState(true);

  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove].squares;

  function handlePlay(nextSquares, moveIndex) {
    const nextHistory = [...history.slice(0, currentMove + 1), { squares: nextSquares, location: moveIndex }];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }

  const moves = history.map((step, move) => {
    const loc = step.location;
    let locText = '';
    if (loc !== null && loc !== undefined) {
      const r = Math.floor(loc / 3) + 1;
      const c = (loc % 3) + 1;
      locText = ` (row ${r}, col ${c})`;
    }

    if (move === currentMove) {
      // For the current move only, show text instead of a button
      return (
        <li key={move}>
          <span>You are at move #{move}{locText}</span>
        </li>
      );
    }

    let description;
    if (move > 0) {
      description = 'Go to move #' + move + locText;
    } else {
      description = 'Go to game start';
    }
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  const movesToDisplay = isAscending ? moves : moves.slice().reverse();

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <div style={{ marginBottom: '0.5rem' }}>
          <button onClick={() => setIsAscending(!isAscending)}>
            {isAscending ? 'Sort: Ascending' : 'Sort: Descending'}
          </button>
        </div>
        <ol>{movesToDisplay}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  return null;
}
