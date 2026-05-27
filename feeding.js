// Interactive feeding section
const aquariumCanvas = document.getElementById('aquariumCanvas');

if (aquariumCanvas) {
    const ctx = aquariumCanvas.getContext('2d');
    aquariumCanvas.width = aquariumCanvas.offsetWidth;
    aquariumCanvas.height = aquariumCanvas.offsetHeight;

    const fish = [];
    const food = [];
    let score = 0;

    class Fish {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.vx = Math.random() * 3 - 1.5;
            this.vy = Math.random() * 3 - 1.5;
            this.radius = Math.random() * 15 + 10;
            this.color = this.generateColor();
            this.targetFood = null;
            this.energy = 100;
        }

        generateColor() {
            const colors = ['#ff6b6b', '#4ecdc4', '#ffd700', '#9b59b6', '#ff8787'];
            return colors[Math.floor(Math.random() * colors.length)];
        }

        update() {
            // Move towards food if available
            if (food.length > 0 && this.energy < 100) {
                const closestFood = food.reduce((closest, f) => {
                    const dist = Math.hypot(f.x - this.x, f.y - this.y);
                    const closestDist = Math.hypot(closest.x - this.x, closest.y - this.y);
                    return dist < closestDist ? f : closest;
                });

                const dx = closestFood.x - this.x;
                const dy = closestFood.y - this.y;
                const distance = Math.hypot(dx, dy);

                if (distance > 5) {
                    this.vx += (dx / distance) * 0.1;
                    this.vy += (dy / distance) * 0.1;
                }

                // Check if eating food
                if (distance < this.radius + closestFood.radius) {
                    food.splice(food.indexOf(closestFood), 1);
                    this.energy = Math.min(100, this.energy + 20);
                }
            } else {
                // Random movement
                if (Math.random() < 0.02) {
                    this.vx = Math.random() * 3 - 1.5;
                    this.vy = Math.random() * 3 - 1.5;
                }
            }

            // Speed limit
            const speed = Math.hypot(this.vx, this.vy);
            if (speed > 3) {
                this.vx = (this.vx / speed) * 3;
                this.vy = (this.vy / speed) * 3;
            }

            this.x += this.vx;
            this.y += this.vy;

            // Boundary bouncing
            if (this.x - this.radius < 0 || this.x + this.radius > aquariumCanvas.width) {
                this.vx *= -1;
                this.x = Math.max(this.radius, Math.min(aquariumCanvas.width - this.radius, this.x));
            }
            if (this.y - this.radius < 0 || this.y + this.radius > aquariumCanvas.height) {
                this.vy *= -1;
                this.y = Math.max(this.radius, Math.min(aquariumCanvas.height - this.radius, this.y));
            }

            // Decrease energy
            this.energy = Math.max(0, this.energy - 0.05);
        }

        draw() {
            // Body
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.ellipse(this.x, this.y, this.radius, this.radius * 0.7, 0, 0, Math.PI * 2);
            ctx.fill();

            // Tail
            ctx.beginPath();
            ctx.moveTo(this.x - this.radius, this.y);
            ctx.lineTo(this.x - this.radius - 10, this.y - 10);
            ctx.lineTo(this.x - this.radius - 10, this.y + 10);
            ctx.closePath();
            ctx.fill();

            // Eye
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(this.x + this.radius * 0.4, this.y - this.radius * 0.3, 2, 0, Math.PI * 2);
            ctx.fill();

            // Energy bar
            ctx.strokeStyle = '#0ea5e9';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.rect(this.x - this.radius, this.y - this.radius - 10, this.radius * 2, 3);
            ctx.stroke();

            ctx.fillStyle = this.energy > 50 ? '#4ecdc4' : this.energy > 25 ? '#ffd700' : '#ff6b6b';
            ctx.fillRect(this.x - this.radius, this.y - this.radius - 10, (this.radius * 2) * (this.energy / 100), 3);
        }
    }

    class Food {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.radius = 3;
            this.vy = 1.5; // Sinking
        }

        update() {
            this.y += this.vy;
        }

        draw() {
            ctx.fillStyle = '#ffd700';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }

        isOffScreen() {
            return this.y > aquariumCanvas.height;
        }
    }

    // Initialize fish
    for (let i = 0; i < 5; i++) {
        fish.push(new Fish(
            Math.random() * aquariumCanvas.width,
            Math.random() * aquariumCanvas.height
        ));
    }

    // Mouse click to drop food
    aquariumCanvas.addEventListener('click', (e) => {
        const rect = aquariumCanvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Drop 5 food particles
        for (let i = 0; i < 5; i++) {
            food.push(new Food(
                x + Math.random() * 20 - 10,
                y + Math.random() * 10 - 5
            ));
        }
    });

    // Touch support
    aquariumCanvas.addEventListener('touchstart', (e) => {
        const rect = aquariumCanvas.getBoundingClientRect();
        const touch = e.touches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;

        for (let i = 0; i < 5; i++) {
            food.push(new Food(
                x + Math.random() * 20 - 10,
                y + Math.random() * 10 - 5
            ));
        }
    });

    function animate() {
        // Clear canvas with water gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, aquariumCanvas.height);
        gradient.addColorStop(0, 'rgba(15, 52, 96, 0.5)');
        gradient.addColorStop(1, 'rgba(10, 31, 46, 0.7)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, aquariumCanvas.width, aquariumCanvas.height);

        // Draw bubbles
        ctx.fillStyle = 'rgba(14, 165, 233, 0.3)';
        for (let i = 0; i < 5; i++) {
            const bubbleX = Math.random() * aquariumCanvas.width;
            const bubbleY = Math.random() * aquariumCanvas.height;
            const bubbleRadius = Math.random() * 2 + 1;
            ctx.beginPath();
            ctx.arc(bubbleX, bubbleY, bubbleRadius, 0, Math.PI * 2);
            ctx.fill();
        }

        // Update and draw food
        for (let i = food.length - 1; i >= 0; i--) {
            food[i].update();
            food[i].draw();
            if (food[i].isOffScreen()) {
                food.splice(i, 1);
            }
        }

        // Update and draw fish
        fish.forEach(f => {
            f.update();
            f.draw();
        });

        // Draw stats
        ctx.fillStyle = '#0ea5e9';
        ctx.font = '14px sans-serif';
        ctx.fillText(`🐟 Fish: ${fish.length} | 🍲 Food: ${food.length}`, 10, 20);

        requestAnimationFrame(animate);
    }

    animate();

    // Resize handler
    window.addEventListener('resize', () => {
        aquariumCanvas.width = aquariumCanvas.offsetWidth;
        aquariumCanvas.height = aquariumCanvas.offsetHeight;
    });
}
