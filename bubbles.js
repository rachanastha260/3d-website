// Bubble animation for hero section
const bubbleCanvas = document.getElementById('bubbleCanvas');
if (bubbleCanvas) {
    const ctx = bubbleCanvas.getContext('2d');
    bubbleCanvas.width = window.innerWidth;
    bubbleCanvas.height = window.innerHeight * 1.2;

    const bubbles = [];

    class Bubble {
        constructor() {
            this.x = Math.random() * bubbleCanvas.width;
            this.y = bubbleCanvas.height + 10;
            this.radius = Math.random() * 3 + 2;
            this.speedY = -Math.random() * 1 - 0.5;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.opacity = Math.random() * 0.5 + 0.3;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.opacity -= 0.001;
        }

        draw() {
            ctx.fillStyle = `rgba(14, 165, 233, ${this.opacity})`;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }

        isOffScreen() {
            return this.y < -10 || this.opacity <= 0;
        }
    }

    function createBubble() {
        bubbles.push(new Bubble());
    }

    function animate() {
        ctx.clearRect(0, 0, bubbleCanvas.width, bubbleCanvas.height);

        // Create new bubbles occasionally
        if (Math.random() < 0.15) {
            createBubble();
        }

        // Update and draw bubbles
        for (let i = bubbles.length - 1; i >= 0; i--) {
            bubbles[i].update();
            bubbles[i].draw();

            if (bubbles[i].isOffScreen()) {
                bubbles.splice(i, 1);
            }
        }

        requestAnimationFrame(animate);
    }

    animate();

    // Resize handler
    window.addEventListener('resize', () => {
        bubbleCanvas.width = window.innerWidth;
        bubbleCanvas.height = window.innerHeight * 1.2;
    });
}
