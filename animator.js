export class SpriteAnimator {
  constructor(spriteWidth, spriteHeight, scale = 4) {
    this.spriteWidth = spriteWidth;   // Ширина 1 кадра в файле (например, 32)
    this.spriteHeight = spriteHeight; // Высота 1 кадра в файле (например, 32)
    this.scale = scale;               // Во сколько раз увеличить пиксели на экране
    
    this.animations = {};             // Словарь всех анимаций (idle, run и т.д.)
    this.currentAnimName = null;      // Имя текущей активной анимации
    
    this.currentFrame = 0;            // Текущий номер кадра (0, 1, 2...)
    this.frameTimer = 0;              // Счетчик прошедшего времени
    this.frameInterval = 120;         // Скорость: смена кадра каждые 120 мс
    this.flipX = false;               // Смотрит ли персонаж влево
  }

  // Добавляем новую полоску анимации в библиотеку персонажа
  addAnimation(name, image, totalFrames) {
    this.animations[name] = {
      image: image,
      totalFrames: totalFrames
    };
    
    // Если это первая добавленная анимация — делаем её активной по умолчанию
    if (!this.currentAnimName) {
      this.currentAnimName = name;
    }
  }

  // Переключение на другую анимацию (например, с 'idle' на 'run')
  play(name) {
    if (this.currentAnimName !== name && this.animations[name]) {
      this.currentAnimName = name;
      this.currentFrame = 0; // Сбрасываем на первый кадр новой анимации
      this.frameTimer = 0;
    }
  }

  // Обновляем таймер и переключаем кадры
  update(deltaTime) {
    const anim = this.animations[this.currentAnimName];
    if (!anim) return;

    this.frameTimer += deltaTime;
    if (this.frameTimer >= this.frameInterval) {
      this.currentFrame = (this.currentFrame + 1) % anim.totalFrames;
      this.frameTimer = 0;
    }
  }

  // Рисуем текущий кадр на холсте
  draw(ctx, x, y) {
    const anim = this.animations[this.currentAnimName];
    if (!anim || !anim.image) return;

    const finalWidth = this.spriteWidth * this.scale;
    const finalHeight = this.spriteHeight * this.scale;

    ctx.save(); // Сохраняем настройки холста перед отражением
    ctx.imageSmoothingEnabled = false; // Выключаем сглаживание пикселей

    if (this.flipX) {
      // Переносим точку отсчета в правый край персонажа и отражаем по горизонтали
      ctx.translate(x + finalWidth, y);
      ctx.scale(-1, 1);
      ctx.drawImage(
        anim.image,
        this.currentFrame * this.spriteWidth, 0, this.spriteWidth, this.spriteHeight,
        0, 0, finalWidth, finalHeight
      );
    } else {
      // Обычная отрисовка (смотрит вправо)
      ctx.drawImage(
        anim.image,
        this.currentFrame * this.spriteWidth, 0, this.spriteWidth, this.spriteHeight,
        x, y, finalWidth, finalHeight
      );
    }

    ctx.restore(); // Возвращаем настройки холста в исходное состояние
  }
}
