class Mech {
    constructor(x, y, color, direction) {
        this.x = x;
        this.y = y;
        this.width = 48;
        this.height = 64;
        this.health = 100;
        this.maxHealth = 100;
        this.speed = 4;
        this.isDefending = false;
        this.isAttacking = false;
        this.attackTimer = 0;
        this.direction = direction; // 1 向右, -1 向左
        this.color = color;
        this.attackCooldown = 500;
        this.lastAttackTime = 0;
        this.animFrame = 0;
        this.animTimer = 0;
    }

    move(dx, dy, canvasWidth, canvasHeight) {
        const newX = this.x + dx * this.speed;
        const newY = this.y + dy * this.speed;
        
        if (newX >= 0 && newX + this.width <= canvasWidth) {
            this.x = newX;
        }
        if (newY >= 50 && newY + this.height <= canvasHeight - 50) {
            this.y = newY;
        }
        
        if (dx !== 0) {
            this.direction = dx > 0 ? 1 : -1;
        }
    }

    attack(currentTime) {
        if (currentTime - this.lastAttackTime >= this.attackCooldown) {
            this.isAttacking = true;
            this.attackTimer = 200;
            this.lastAttackTime = currentTime;
            return true;
        }
        return false;
    }

    defend(active) {
        this.isDefending = active;
    }

    takeDamage(amount) {
        if (this.isDefending) {
            amount = Math.floor(amount * 0.3);
        }
        this.health = Math.max(0, this.health - amount);
    }

    update(deltaTime) {
        this.animTimer += deltaTime;
        if (this.animTimer > 150) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 4;
        }

        if (this.isAttacking) {
            this.attackTimer -= deltaTime;
            if (this.attackTimer <= 0) {
                this.isAttacking = false;
            }
        }
    }

    draw(ctx) {
        ctx.save();
        
        const centerX = this.x + this.width / 2;
        
        if (this.direction === -1) {
            ctx.translate(centerX, 0);
            ctx.scale(-1, 1);
            ctx.translate(-centerX, 0);
        }

        this.drawPixelMech(ctx);
        
        if (this.isDefending) {
            this.drawShield(ctx);
        }
        
        if (this.isAttacking) {
            this.drawAttack(ctx);
        }
        
        ctx.restore();
    }

    drawPixelMech(ctx) {
        const x = this.x;
        const y = this.y;
        
        ctx.fillStyle = this.color;
        
        ctx.fillRect(x + 12, y + 20, 24, 28);
        ctx.fillRect(x + 14, y + 4, 20, 18);
        ctx.fillRect(x + 14, y + 48, 8, 16);
        ctx.fillRect(x + 26, y + 48, 8, 16);
        
        const armOffset = Math.sin(this.animFrame * Math.PI / 2) * 2;
        
        if (this.isAttacking) {
            ctx.fillRect(x + 36, y + 20, 20, 8);
            ctx.fillRect(x + 52, y + 16, 12, 16);
        } else {
            ctx.fillRect(x + 36, y + 22 + armOffset, 8, 16);
        }
        
        ctx.fillRect(x + 4, y + 22 - armOffset, 8, 16);
        
        ctx.fillStyle = this.color === '#4a90d9' ? '#2980b9' : '#c0392b';
        ctx.fillRect(x + 16, y + 24, 16, 16);
        
        ctx.fillStyle = '#00ff88';
        ctx.fillRect(x + 28, y + 10, 4, 4);
        
        ctx.fillStyle = '#333';
        ctx.fillRect(x + 12, y + 62, 12, 4);
        ctx.fillRect(x + 26, y + 62, 12, 4);
    }

    drawShield(ctx) {
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.6;
        
        ctx.beginPath();
        ctx.arc(
            this.x + this.width / 2, 
            this.y + this.height / 2, 
            45, 
            0, 
            Math.PI * 2
        );
        ctx.stroke();
        
        ctx.globalAlpha = 1;
    }

    drawAttack(ctx) {
        const effectX = this.direction === 1 ? 
            this.x + this.width : 
            this.x - 30;
        
        ctx.fillStyle = '#ffff00';
        ctx.globalAlpha = 0.8;
        
        for (let i = 0; i < 5; i++) {
            const size = 8 + Math.random() * 8;
            ctx.fillRect(
                effectX + Math.random() * 40,
                this.y + 20 + Math.random() * 20,
                size,
                size
            );
        }
        
        ctx.globalAlpha = 1;
    }

    getAttackHitbox() {
        if (!this.isAttacking) return null;
        
        return {
            x: this.direction === 1 ? 
                this.x + this.width : 
                this.x - 60,
            y: this.y,
            width: 60,
            height: this.height
        };
    }

    getHitbox() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.keys = {};
        this.gameOver = false;
        this.winner = null;
        this.lastTime = 0;
        this.effects = [];
        
        this.init();
        this.setupEventListeners();
        this.gameLoop(0);
    }

    init() {
        this.player1 = new Mech(100, 200, '#4a90d9', 1);
        this.player2 = new Mech(490, 200, '#e74c3c', -1);
        this.gameOver = false;
        this.winner = null;
        this.effects = [];
        
        document.getElementById('gameOverlay').classList.remove('active');
        this.updateHealthUI();
    }

    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            
            if (e.key === ' ' && this.gameOver) {
                this.init();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
    }

    handleInput(currentTime) {
        let p1dx = 0, p1dy = 0;
        
        if (this.keys['w']) p1dy = -1;
        if (this.keys['s']) p1dy = 1;
        if (this.keys['a']) p1dx = -1;
        if (this.keys['d']) p1dx = 1;
        
        if (p1dx !== 0 || p1dy !== 0) {
            this.player1.move(p1dx, p1dy, this.canvas.width, this.canvas.height);
        }
        
        if (this.keys['f']) {
            if (this.player1.attack(currentTime)) {
                this.addEffect(this.player1.x + this.player1.width, this.player1.y + 20, '#ffff00');
            }
        }
        
        this.player1.defend(this.keys['g']);

        let p2dx = 0, p2dy = 0;
        
        if (this.keys['arrowup']) p2dy = -1;
        if (this.keys['arrowdown']) p2dy = 1;
        if (this.keys['arrowleft']) p2dx = -1;
        if (this.keys['arrowright']) p2dx = 1;
        
        if (p2dx !== 0 || p2dy !== 0) {
            this.player2.move(p2dx, p2dy, this.canvas.width, this.canvas.height);
        }
        
        if (this.keys['/']) {
            if (this.player2.attack(currentTime)) {
                this.addEffect(this.player2.x - 30, this.player2.y + 20, '#ffff00');
            }
        }
        
        this.player2.defend(this.keys['.']);
    }

    checkCollisions() {
        const p1Hitbox = this.player1.getHitbox();
        const p2Hitbox = this.player2.getHitbox();
        
        const p1Attack = this.player1.getAttackHitbox();
        const p2Attack = this.player2.getAttackHitbox();
        
        if (p1Attack && this.checkHitboxCollision(p1Attack, p2Hitbox)) {
            this.player2.takeDamage(10);
            this.addEffect(this.player2.x + 20, this.player2.y + 20, '#ff0000');
        }
        
        if (p2Attack && this.checkHitboxCollision(p2Attack, p1Hitbox)) {
            this.player1.takeDamage(10);
            this.addEffect(this.player1.x + 20, this.player1.y + 20, '#ff0000');
        }
        
        this.updateHealthUI();
        
        if (this.player1.health <= 0) {
            this.endGame('玩家2 获胜!');
        } else if (this.player2.health <= 0) {
            this.endGame('玩家1 获胜!');
        }
    }

    checkHitboxCollision(a, b) {
        return a.x < b.x + b.width &&
               a.x + a.width > b.x &&
               a.y < b.y + b.height &&
               a.y + a.height > b.y;
    }

    addEffect(x, y, color) {
        this.effects.push({
            x: x,
            y: y,
            color: color,
            life: 300,
            maxLife: 300
        });
    }

    updateEffects(deltaTime) {
        this.effects = this.effects.filter(effect => {
            effect.life -= deltaTime;
            return effect.life > 0;
        });
    }

    updateHealthUI() {
        const healthBar1 = document.getElementById('healthBar1');
        const healthBar2 = document.getElementById('healthBar2');
        const healthText1 = document.getElementById('healthText1');
        const healthText2 = document.getElementById('healthText2');
        
        const p1Percent = (this.player1.health / this.player1.maxHealth) * 100;
        const p2Percent = (this.player2.health / this.player2.maxHealth) * 100;
        
        healthBar1.style.width = p1Percent + '%';
        healthBar2.style.width = p2Percent + '%';
        
        healthText1.textContent = `${this.player1.health}/${this.player1.maxHealth}`;
        healthText2.textContent = `${this.player2.health}/${this.player2.maxHealth}`;
    }

    endGame(winnerText) {
        this.gameOver = true;
        this.winner = winnerText;
        
        document.getElementById('winnerText').textContent = winnerText;
        document.getElementById('gameOverlay').classList.add('active');
    }

    update(deltaTime, currentTime) {
        if (!this.gameOver) {
            this.handleInput(currentTime);
            this.player1.update(deltaTime);
            this.player2.update(deltaTime);
            this.checkCollisions();
        }
        this.updateEffects(deltaTime);
    }

    render() {
        this.ctx.fillStyle = '#0f0f1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawBackground();
        
        this.player1.draw(this.ctx);
        this.player2.draw(this.ctx);
        
        this.drawEffects();
    }

    drawBackground() {
        this.ctx.fillStyle = '#1a1a2e';
        for (let x = 0; x < this.canvas.width; x += 32) {
            for (let y = 0; y < this.canvas.height; y += 32) {
                if ((x + y) % 64 === 0) {
                    this.ctx.fillRect(x, y, 32, 32);
                }
            }
        }
        
        this.ctx.fillStyle = '#2d2d44';
        this.ctx.fillRect(0, this.canvas.height - 50, this.canvas.width, 50);
        
        this.ctx.fillStyle = '#3d3d5c';
        for (let x = 0; x < this.canvas.width; x += 16) {
            this.ctx.fillRect(x, this.canvas.height - 50, 8, 4);
        }
    }

    drawEffects() {
        this.effects.forEach(effect => {
            const alpha = effect.life / effect.maxLife;
            const size = 20 * alpha;
            
            this.ctx.globalAlpha = alpha;
            this.ctx.fillStyle = effect.color;
            this.ctx.fillRect(
                effect.x - size/2,
                effect.y - size/2,
                size,
                size
            );
        });
        this.ctx.globalAlpha = 1;
    }

    gameLoop(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this.update(deltaTime, timestamp);
        this.render();
        
        requestAnimationFrame((t) => this.gameLoop(t));
    }
}

window.addEventListener('load', () => {
    new Game();
});
