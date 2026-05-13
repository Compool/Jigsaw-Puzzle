/**
 * Jigsaw Puzzle - Main App Controller
 */

class App {
    constructor() {
        this.screens = {
            home: document.getElementById('home-screen'),
            select: document.getElementById('select-screen'),
            game: document.getElementById('game-screen'),
            result: document.getElementById('result-screen')
        };
        
        this.buttons = {
            gotoSelect: document.getElementById('btn-goto-select'),
            backToHome: document.getElementById('btn-back-to-home'),
            startGame: document.getElementById('btn-start-game')
        };
        
        this.containers = {
            imageGrid: document.getElementById('image-grid'),
            difficultyGrid: document.getElementById('difficulty-grid'),
            board: document.getElementById('puzzle-board'),
            tray: document.getElementById('piece-tray')
        };

        this.hud = {
            timer: document.getElementById('timer-val'),
            moves: document.getElementById('moves-val')
        };

        // Game Configuration
        this.config = {
            selectedImage: null,
            selectedDifficulty: null
        };
        
        this.state = {
            timer: 0,
            timerId: null,
            moves: 0,
            placedCount: 0,
            totalPieces: 0
        };

        this.engine = new PuzzleEngine();
        this.dragDrop = new DragDropManager((piece) => this.handlePiecePlaced(piece));

        this.images = [
            { id: 'landscape', src: 'images/landscape.png', title: 'Landscape' },
            { id: 'animal', src: 'images/animal.png', title: 'Animal' },
            { id: 'painting', src: 'images/painting.png', title: 'Painting' },
            { id: 'city', src: 'images/city.png', title: 'City' },
            { id: 'nature', src: 'images/nature.png', title: 'Nature' },
            { id: 'space', src: 'images/space.png', title: 'Space' }
        ];

        this.difficulties = [
            { id: 'easy', name: '쉬움', size: 3, icon: '🌱' },
            { id: 'medium', name: '보통', size: 5, icon: '🌿' },
            { id: 'hard', name: '어려움', size: 7, icon: '🌲' },
            { id: 'expert', name: '전문가', size: 9, icon: '💎' }
        ];
        
        this.init();
    }

    init() {
        // Event Listeners
        this.buttons.gotoSelect.addEventListener('click', () => {
            this.renderSelectionOptions();
            this.navigateTo('select');
        });
        this.buttons.backToHome.addEventListener('click', () => this.navigateTo('home'));
        this.buttons.startGame.addEventListener('click', () => this.startGame());
        
        document.getElementById('btn-quit').addEventListener('click', () => {
            if (confirm('정말로 게임을 중단하시겠습니까?')) {
                this.stopTimer();
                this.navigateTo('home');
            }
        });

        document.getElementById('btn-hint').addEventListener('click', () => this.showHint());
        
        console.log('Jigsaw Puzzle App Initialized with Pastel Theme');
    }

    renderSelectionOptions() {
        // Render Images
        this.containers.imageGrid.innerHTML = '';
        this.images.forEach(img => {
            const card = document.createElement('div');
            card.className = 'image-card';
            if (this.config.selectedImage === img.src) card.classList.add('selected');
            
            card.innerHTML = `<img src="${img.src}" alt="${img.title}">`;
            card.onclick = () => this.selectImage(img.src, card);
            this.containers.imageGrid.appendChild(card);
        });

        // Render Difficulties
        this.containers.difficultyGrid.innerHTML = '';
        this.difficulties.forEach(diff => {
            const card = document.createElement('div');
            card.className = 'diff-card';
            if (this.config.selectedDifficulty === diff.size) card.classList.add('selected');
            
            card.innerHTML = `
                <div class="diff-info">
                    <span class="diff-name">${diff.name}</span>
                    <span class="diff-size">${diff.size}x${diff.size} (${diff.size * diff.size}조각)</span>
                </div>
                <span class="diff-icon">${diff.icon}</span>
            `;
            card.onclick = () => this.selectDifficulty(diff.size, card);
            this.containers.difficultyGrid.appendChild(card);
        });

        // Default selections if none
        if (!this.config.selectedImage) {
            const firstImg = this.containers.imageGrid.firstChild;
            if (firstImg) firstImg.click();
        }
        if (!this.config.selectedDifficulty) {
            const secondDiff = this.containers.difficultyGrid.children[1]; // Medium default
            if (secondDiff) secondDiff.click();
        }
    }

    selectImage(src, element) {
        this.config.selectedImage = src;
        document.querySelectorAll('.image-card').forEach(c => c.classList.remove('selected'));
        element.classList.add('selected');
    }

    selectDifficulty(size, element) {
        this.config.selectedDifficulty = size;
        document.querySelectorAll('.diff-card').forEach(c => c.classList.remove('selected'));
        element.classList.add('selected');
    }

    async startGame() {
        if (!this.config.selectedImage || !this.config.selectedDifficulty) {
            alert('이미지와 난이도를 선택해주세요!');
            return;
        }
        
        console.log('Starting game with:', this.config);
        
        // Reset state
        this.state.moves = 0;
        this.state.placedCount = 0;
        this.state.timer = 0;
        this.hud.moves.textContent = '0';
        this.hud.timer.textContent = '00:00';
        
        // Load image and generate pieces
        await this.engine.loadImage(this.config.selectedImage);
        const pieces = this.engine.generatePieces(this.config.selectedDifficulty);
        this.state.totalPieces = pieces.length;
        
        this.initGameBoard(pieces);
        this.navigateTo('game');
        this.startTimer();
    }

    initGameBoard(pieces) {
        this.containers.board.innerHTML = '';
        this.containers.tray.innerHTML = '';
        
        const boardWidth = 600;
        const boardHeight = (this.engine.image.height / this.engine.image.width) * boardWidth;
        
        this.containers.board.style.width = boardWidth + 'px';
        this.containers.board.style.height = boardHeight + 'px';
        
        // Shuffle pieces for the tray
        const shuffledPieces = this.engine.shuffle([...pieces]);
        
        shuffledPieces.forEach(p => {
            const el = document.createElement('div');
            el.className = 'puzzle-piece';
            
            // Size should include padding for tabs
            const padding = p.width * 0.3;
            el.style.width = (p.width + padding * 2) + 'px';
            el.style.height = (p.height + padding * 2) + 'px';
            
            // Apply Canvas content as background
            el.style.backgroundImage = `url(${p.canvas.toDataURL()})`;
            el.style.backgroundSize = '100% 100%';
            
            // Apply clipPath
            el.style.clipPath = p.clipPath;
            el.style.webkitClipPath = p.clipPath;
            
            this.dragDrop.attach(el, p);
            this.containers.tray.appendChild(el);
        });
    }

    startTimer() {
        this.stopTimer();
        this.state.timerId = setInterval(() => {
            this.state.timer++;
            const mins = Math.floor(this.state.timer / 60).toString().padStart(2, '0');
            const secs = (this.state.timer % 60).toString().padStart(2, '0');
            this.hud.timer.textContent = `${mins}:${secs}`;
        }, 1000);
    }

    stopTimer() {
        if (this.state.timerId) {
            clearInterval(this.state.timerId);
            this.state.timerId = null;
        }
    }

    handlePiecePlaced(piece) {
        this.state.moves++;
        this.state.placedCount++;
        this.hud.moves.textContent = this.state.moves;
        
        // Move element from fixed/tray to board
        const el = this.dragDrop.activePiece ? this.dragDrop.activePiece.element : document.querySelector('.dragging');
        if (el) {
            this.containers.board.appendChild(el);
        }

        if (this.state.placedCount === this.state.totalPieces) {
            this.handleWin();
        }
    }

    handleWin() {
        this.stopTimer();
        
        // Play win sound
        if (window.sound) window.sound.play('win');

        setTimeout(() => {
            alert(`🎉 축하합니다! 퍼즐을 완성했습니다!\n시간: ${this.hud.timer.textContent}\n이동 횟수: ${this.state.moves}`);
            this.navigateTo('home');
        }, 500);
    }

    showHint() {
        const board = this.containers.board;
        const hintOverlay = document.createElement('div');
        hintOverlay.style.position = 'absolute';
        hintOverlay.style.top = '0';
        hintOverlay.style.left = '0';
        hintOverlay.style.width = '100%';
        hintOverlay.style.height = '100%';
        hintOverlay.style.backgroundImage = `url(${this.config.selectedImage})`;
        hintOverlay.style.backgroundSize = 'cover';
        hintOverlay.style.opacity = '0.3';
        hintOverlay.style.pointerEvents = 'none';
        hintOverlay.style.zIndex = '0';
        hintOverlay.id = 'hint-overlay';
        
        board.appendChild(hintOverlay);
        setTimeout(() => {
            const overlay = document.getElementById('hint-overlay');
            if (overlay) overlay.remove();
        }, 2000);
    }

    /**
     * Navigation between screens
     * @param {string} screenName 
     */
    navigateTo(screenName) {
        // Hide all screens
        Object.values(this.screens).forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Show target screen
        const target = this.screens[screenName];
        if (target) {
            target.classList.add('active');
            window.scrollTo(0, 0);
        }
    }
}

// Initialize App on Load
window.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
