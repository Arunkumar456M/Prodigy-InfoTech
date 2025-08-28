(() => {
  const boardEl = document.getElementById('board');
  const statusText = document.getElementById('statusText');
  const scoreX = document.getElementById('scoreX');
  const scoreO = document.getElementById('scoreO');
  const scoreDraw = document.getElementById('scoreDraw');

  const modePVP = document.getElementById('modePVP');
  const modeAI  = document.getElementById('modeAI');
  const difficultyRow = document.getElementById('difficultyRow');
  const diffEasy = document.getElementById('diffEasy');
  const diffHard = document.getElementById('diffHard');
  const startX = document.getElementById('startX');
  const startO = document.getElementById('startO');
  const resetBtn = document.getElementById('reset');
  const clearBtn = document.getElementById('clearScore');

  let board = Array(9).fill('');
  let current = 'X';
  let gameOver = false;
  let pvp = true;
  let aiLevel = 'easy';
  let humanAs = 'X';
  const scores = { X:0, O:0, D:0 };

  const WIN = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  const cells = [];
  for (let i=0;i<9;i++){
    const c = document.createElement('button');
    c.className = 'cell';
    c.addEventListener('click', () => handlePlayerMove(i));
    boardEl.appendChild(c);
    cells.push(c);
  }

  function setActive(group, activeBtn){
    [...group.children].forEach(b => b.classList.toggle('active', b===activeBtn));
  }

  modePVP.onclick = () => { pvp = true; setActive(modePVP.parentElement, modePVP); restart();};
  modeAI.onclick  = () => { pvp = false; setActive(modePVP.parentElement, modeAI); restart();};
  diffEasy.onclick= () => { aiLevel='easy'; setActive(diffEasy.parentElement, diffEasy); };
  diffHard.onclick= () => { aiLevel='hard'; setActive(diffEasy.parentElement, diffHard); };
  startX.onclick  = () => { humanAs='X'; setActive(startX.parentElement, startX); restart(); };
  startO.onclick  = () => { humanAs='O'; setActive(startX.parentElement, startO); restart(); };
  resetBtn.onclick= () => restart();
  clearBtn.onclick= () => { scores.X=0; scores.O=0; scores.D=0; updateScore(); };

  function restart(){
    board = Array(9).fill('');
    gameOver = false;
    current = 'X';
    cells.forEach(c => { c.textContent=''; c.className='cell'; });
    setStatus(`${current} to move`);
    if (!pvp && humanAs !== current){
      setTimeout(aiMove, 250);
    }
  }

  function setStatus(msg){ statusText.textContent = msg; }
  function updateScore(){
    scoreX.textContent = `X: ${scores.X}`;
    scoreO.textContent = `O: ${scores.O}`;
    scoreDraw.textContent = `Draws: ${scores.D}`;
  }

  function handlePlayerMove(i){
    if (gameOver || board[i]) return;
    if (!pvp && current !== humanAs) return;
    place(i, current);

    const res = checkGame();
    if (res.over){ endGame(res); return; }
    swap();

    if (!pvp){ setTimeout(aiMove, 200); }
  }

  function place(i, mark){
    board[i] = mark;
    cells[i].textContent = mark;
    cells[i].classList.add('filled', mark);
  }
  function swap(){
    current = current === 'X' ? 'O' : 'X';
    setStatus(`${current} to move`);
  }

  function checkGame(){
    for (const [a,b,c] of WIN){
      if (board[a] && board[a]===board[b] && board[a]===board[c]){
        return { over:true, winner: board[a], line:[a,b,c] };
      }
    }
    if (board.every(Boolean)) return { over:true, winner:null };
    return { over:false };
  }

  function endGame({winner, line}){
    gameOver = true;
    if (winner){
      setStatus(`${winner} wins!`);
      scores[winner] += 1;
      if (line) for (const i of line) cells[i].classList.add('win');
    } else {
      setStatus(`It's a draw.`);
      scores.D += 1;
    }
    updateScore();
  }

  function aiMove(){
    if (gameOver) return;
    const aiMark = humanAs === 'X' ? 'O' : 'X';
    let move;

    if (aiLevel === 'easy'){
      const empty = board.map((v,idx)=> v ? null : idx).filter(v=>v!==null);
      move = empty[Math.floor(Math.random()*empty.length)];
    } else {
      move = bestMoveMinimax(board.slice(), aiMark).index;
    }

    place(move, aiMark);
    const res = checkGame();
    if (res.over){ endGame(res); return; }
    swap();
  }

  function bestMoveMinimax(b, ai){
    const hu = ai === 'X' ? 'O' : 'X';
    const WIN = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

    function emptyIndices(brd){ return brd.map((v,i)=> v?null:i).filter(v=>v!==null); }
    function winner(brd){ for (const [a,b,c] of WIN){ if (brd[a] && brd[a]===brd[b] && brd[a]===brd[c]) return brd[a]; } return null; }
    function score(brd, depth){
      const w = winner(brd);
      if (w === ai) return 10 - depth;
      if (w === hu) return depth - 10;
      return 0;
    }

    function minimax(brd, player, depth){
      const w = winner(brd);
      if (w || emptyIndices(brd).length === 0){ return { score: score(brd, depth) }; }
      const moves = [];
      for (const idx of emptyIndices(brd)){
        const move = { index: idx };
        brd[idx] = player;
        move.score = minimax(brd, player === ai ? hu : ai, depth+1).score;
        brd[idx] = '';
        moves.push(move);
      }
      return player === ai ? moves.reduce((a,b)=> a.score>b.score?a:b) : moves.reduce((a,b)=> a.score<b.score?a:b);
    }

    return minimax(b, ai, 0);
  }

  updateScore();
  restart();
})();
