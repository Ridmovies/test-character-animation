import { SpriteAnimator } from './animator.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let characters = [];
let playerAnimator = null;
let currentCharacter = null;
let currentState = 'run';

// Регистрация персонажа с поддержкой квадратных и прямоугольных кадров
function registerCharacter(name, img, animType = 'run', manualFrames = 0) {
  const frameHeight = img.height;
  // Если задано число кадров вручную — делим общую ширину на него, иначе считаем квадратом
  const totalFrames = manualFrames > 0 
    ? manualFrames 
    : Math.max(1, Math.round(img.width / frameHeight));
    
  const frameWidth = Math.floor(img.width / totalFrames);
  const scale = Math.max(1, Math.round(200 / frameHeight));

  const newChar = {
    name: `${name} (${frameWidth}x${frameHeight}, ${totalFrames} к.)`,
    frameWidth: frameWidth,
    frameHeight: frameHeight,
    scale: scale,
    runImg: animType === 'run' ? img : null,
    runFrames: animType === 'run' ? totalFrames : 0,
    idleImg: animType === 'idle' ? img : null,
    idleFrames: animType === 'idle' ? totalFrames : 0
  };

  characters.push(newChar);
  updateCharacterSelect();
  selectCharacter(characters.length - 1);
}

// Обновление выпадающего списка
function updateCharacterSelect() {
  const select = document.getElementById('characterSelect');
  select.innerHTML = '';

  characters.forEach((char, index) => {
    const option = document.createElement('option');
    option.value = index;
    option.textContent = char.name;
    select.appendChild(option);
  });
}

// Выбор активного персонажа
function selectCharacter(index) {
  const char = characters[index];
  if (!char) return;

  document.getElementById('characterSelect').value = index;
  currentCharacter = char;
  // Передаем раздельно ширину и высоту кадра
  playerAnimator = new SpriteAnimator(char.frameWidth, char.frameHeight, char.scale);

  if (char.idleImg) playerAnimator.addAnimation('idle', char.idleImg, char.idleFrames);
  if (char.runImg) playerAnimator.addAnimation('run', char.runImg, char.runFrames);

  if (char.runImg) {
    currentState = 'run';
    playerAnimator.play('run');
  } else if (char.idleImg) {
    currentState = 'idle';
    playerAnimator.play('idle');
  }
}

// Загрузка файлов с диска
document.getElementById('fileInput').addEventListener('change', (e) => {
  const files = Array.from(e.target.files);
  if (files.length === 0) return;

  // Читаем, сколько кадров указано в поле "Кадров (0=авто)"
  const manualFrames = Number(document.getElementById('frameCountInput').value) || 0;

  files.forEach((file) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const type = file.name.toLowerCase().includes('idle') ? 'idle' : 'run';
        const cleanName = file.name.replace(/\.[^/.]+$/, '');
        registerCharacter(cleanName, img, type, manualFrames);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });

  e.target.value = '';
});

// Переключение списка
document.getElementById('characterSelect').addEventListener('change', (e) => {
  selectCharacter(Number(e.target.value));
});

// Кнопки управления
document.getElementById('btnIdle').addEventListener('click', () => {
  if (currentCharacter && currentCharacter.idleImg) {
    currentState = 'idle';
    playerAnimator.play('idle');
  } else {
    alert('Для этого спрайта загружен только бег (run). Загрузите файл со словом idle в названии.');
  }
});

document.getElementById('btnRun').addEventListener('click', () => {
  if (currentCharacter && currentCharacter.runImg) {
    currentState = 'run';
    playerAnimator.play('run');
  }
});

document.getElementById('btnFlip').addEventListener('click', () => {
  if (playerAnimator) playerAnimator.flipX = !playerAnimator.flipX;
});

// Ползунок скорости
const speedRange = document.getElementById('speedRange');
const speedValue = document.getElementById('speedValue');
speedRange.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  if (playerAnimator) playerAnimator.frameInterval = val;
  speedValue.textContent = val;
});

// Базовый персонаж при старте
const defaultImg = new Image();
defaultImg.src = './assets/orc/run.png';
defaultImg.onload = () => {
  registerCharacter('Орк (базовый)', defaultImg, 'run', 0);
};

// Игровой цикл
let lastTime = 0;

function gameLoop(timestamp) {
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Пол
  ctx.fillStyle = '#0f3460';
  ctx.fillRect(0, 310, canvas.width, 90);

  // Отрисовка персонажа с учетом раздельной ширины и высоты
  if (playerAnimator && currentCharacter) {
    playerAnimator.frameInterval = Number(speedRange.value);
    playerAnimator.update(deltaTime);

    const finalWidth = currentCharacter.frameWidth * currentCharacter.scale;
    const finalHeight = currentCharacter.frameHeight * currentCharacter.scale;
    const playerX = (canvas.width / 2) - (finalWidth / 2);
    const playerY = 310 - finalHeight;
    playerAnimator.draw(ctx, playerX, playerY);
  }

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
