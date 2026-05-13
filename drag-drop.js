/**
 * Jigsaw Puzzle - Drag and Drop Manager
 */

class DragDropManager {
    constructor(onPiecePlaced) {
        this.activePiece = null;
        this.offsetX = 0;
        this.offsetY = 0;
        this.onPiecePlaced = onPiecePlaced; // Callback for when a piece is snapped
        
        this.init();
    }

    init() {
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        document.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        document.addEventListener('touchend', (e) => this.handleTouchEnd(e));
    }

    attach(element, pieceData) {
        element.addEventListener('mousedown', (e) => this.handleMouseDown(e, element, pieceData));
        element.addEventListener('touchstart', (e) => this.handleTouchStart(e, element, pieceData), { passive: false });
    }

    handleMouseDown(e, element, pieceData) {
        if (pieceData.isPlaced) return;
        this.startDragging(e.pageX, e.pageY, element, pieceData);
    }

    handleTouchStart(e, element, pieceData) {
        if (pieceData.isPlaced) return;
        const touch = e.touches[0];
        this.startDragging(touch.pageX, touch.pageY, element, pieceData);
        e.preventDefault();
    }

    startDragging(x, y, element, pieceData) {
        this.activePiece = { element, data: pieceData };
        
        // Disable pointer events on piece to avoid interference
        element.style.pointerEvents = 'none';
        
        // Remove transform temporarily for accurate rect
        const originalTransform = element.style.transform;
        element.style.transform = 'none';
        const rect = element.getBoundingClientRect();
        element.style.transform = originalTransform;
        
        // Move element to body to escape any containing blocks (like tray with filters)
        // We must do this BEFORE calculating pageRect as it might change the rect
        const scrollX = window.scrollX;
        const scrollY = window.scrollY;
        
        this.offsetX = x - (rect.left + scrollX);
        this.offsetY = y - (rect.top + scrollY);
        
        document.body.appendChild(element);
        
        element.style.position = 'fixed';
        element.style.width = rect.width + 'px';
        element.style.height = rect.height + 'px';
        
        // Sync position immediately using viewport coords
        this.movePiece(x, y);
        
        element.style.zIndex = 2000;
        element.style.cursor = 'grabbing';
        element.classList.add('dragging');

        if (window.sound) window.sound.play('pick');
    }

    handleMouseMove(e) {
        if (!this.activePiece) return;
        this.movePiece(e.pageX, e.pageY);
    }

    handleTouchMove(e) {
        if (!this.activePiece) return;
        const touch = e.touches[0];
        this.movePiece(touch.pageX, touch.pageY);
        e.preventDefault();
    }

    movePiece(x, y) {
        const el = this.activePiece.element;
        // Viewport relative for 'fixed'
        const viewportX = x - window.scrollX;
        const viewportY = y - window.scrollY;
        
        el.style.left = (viewportX - this.offsetX) + 'px';
        el.style.top = (viewportY - this.offsetY) + 'px';
    }

    handleMouseUp(e) {
        if (!this.activePiece) return;
        this.stopDragging();
    }

    handleTouchEnd(e) {
        if (!this.activePiece) return;
        this.stopDragging();
    }

    stopDragging() {
        const { element, data } = this.activePiece;
        element.classList.remove('dragging');
        element.style.cursor = 'grab';
        element.style.pointerEvents = 'auto'; // Restore pointer events
        
        // Check if dropped near target
        this.checkSnap(element, data);
        
        this.activePiece = null;
    }

    checkSnap(element, data) {
        const board = document.getElementById('puzzle-board');
        const boardRect = board.getBoundingClientRect();
        const padding = data.width * 0.3;
        
        const currentRect = element.getBoundingClientRect();
        const currentImageX = currentRect.left + padding;
        const currentImageY = currentRect.top + padding;
        
        // Target top-left of the visual image (excluding padding)
        const targetX = boardRect.left + data.correctCol * data.width;
        const targetY = boardRect.top + data.correctRow * data.height;
        
        const dist = Math.sqrt(Math.pow(currentImageX - targetX, 2) + Math.pow(currentImageY - targetY, 2));
        const snapThreshold = data.width * 0.4;
        
        if (dist < snapThreshold) {
            // SNAP: Correct position
            element.style.position = 'absolute';
            element.style.left = (data.correctCol * data.width - padding) + 'px';
            element.style.top = (data.correctRow * data.height - padding) + 'px';
            element.style.zIndex = 1;
            element.classList.add('placed');
            data.isPlaced = true;
            
            if (window.sound) window.sound.play('snap');
            
            // Move from body to board
            board.appendChild(element);
            if (this.onPiecePlaced) this.onPiecePlaced(data);
        } else {
            // Check if dropped on board anyway (Free placement)
            const margin = 50; // generous margin around board
            if (currentImageX > boardRect.left - margin && 
                currentImageX < boardRect.right + margin &&
                currentImageY > boardRect.top - margin && 
                currentImageY < boardRect.bottom + margin) {
                
                element.style.position = 'absolute';
                // Translate viewport coords to board-relative coords
                element.style.left = (currentRect.left - boardRect.left) + 'px';
                element.style.top = (currentRect.top - boardRect.top) + 'px';
                element.style.zIndex = 10;
                board.appendChild(element);
            } else {
                // Return to tray
                const tray = document.getElementById('piece-tray');
                element.style.position = 'relative';
                element.style.left = '0';
                element.style.top = '0';
                element.style.width = 'auto'; // Reset width to let flex handle it
                element.style.height = 'auto';
                tray.appendChild(element);
            }
        }
    }
}
