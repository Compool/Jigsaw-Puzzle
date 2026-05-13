/**
 * Jigsaw Puzzle - Puzzle Engine
 * Handles image slicing and piece generation
 */

class PuzzleEngine {
    constructor(canvasId) {
        this.pieces = [];
        this.gridSize = 0;
        this.image = new Image();
        this.pieceSize = 0;
    }

    async loadImage(src) {
        return new Promise((resolve, reject) => {
            this.image.onload = () => resolve(this.image);
            this.image.onerror = reject;
            this.image.src = src;
        });
    }

    generatePieces(gridSize) {
        this.gridSize = gridSize;
        this.pieces = [];
        
        // Calculate display size (keeping aspect ratio or fitting to board)
        const boardWidth = 600; // Standard board width
        this.pieceSize = boardWidth / gridSize;
        const boardHeight = (this.image.height / this.image.width) * boardWidth;
        const pieceHeight = boardHeight / gridSize;

        // Generate seeds for tab shapes (in/out)
        // tabs[row][col] = { top, right, bottom, left } where 1 is out, -1 is in, 0 is flat
        const tabs = [];
        for (let r = 0; r <= gridSize; r++) {
            tabs[r] = [];
            for (let c = 0; c <= gridSize; c++) {
                tabs[r][c] = {
                    h: (r > 0 && r < gridSize) ? (Math.random() > 0.5 ? 1 : -1) : 0, // horizontal join
                    v: (c > 0 && c < gridSize) ? (Math.random() > 0.5 ? 1 : -1) : 0  // vertical join
                };
            }
        }

        for (let r = 0; r < gridSize; r++) {
            for (let c = 0; c < gridSize; c++) {
                const piece = {
                    id: r * gridSize + c,
                    correctRow: r,
                    correctCol: c,
                    width: this.pieceSize,
                    height: pieceHeight,
                    // Tab shapes for this specific piece
                    tabs: {
                        top: r > 0 ? -tabs[r][c].h : 0,
                        right: c < gridSize - 1 ? tabs[r][c+1].v : 0,
                        bottom: r < gridSize - 1 ? tabs[r+1][c].h : 0,
                        left: c > 0 ? -tabs[r][c].v : 0
                    }
                };
                
                piece.clipPath = this.createPiecePath(piece);
                piece.canvas = this.slicePiece(piece);
                this.pieces.push(piece);
            }
        }
        return this.pieces;
    }

    createPiecePath(piece) {
        const s = this.pieceSize;
        const h = piece.height;
        const t = s * 0.2; // tab size
        const p = s * 0.3; // padding offset
        
        let path = `M ${p} ${p} `;
        
        // Top edge
        if (piece.tabs.top === 0) path += `L ${p + s} ${p} `;
        else {
            const dir = piece.tabs.top;
            path += `L ${p + s/2 - t/2} ${p} `;
            path += `A ${t/2} ${t/2} 0 0 ${dir > 0 ? 0 : 1} ${p + s/2 + t/2} ${p} `;
            path += `L ${p + s} ${p} `;
        }
        
        // Right edge
        if (piece.tabs.right === 0) path += `L ${p + s} ${p + h} `;
        else {
            const dir = piece.tabs.right;
            path += `L ${p + s} ${p + h/2 - t/2} `;
            path += `A ${t/2} ${t/2} 0 0 ${dir > 0 ? 0 : 1} ${p + s} ${p + h/2 + t/2} `;
            path += `L ${p + s} ${p + h} `;
        }
        
        // Bottom edge
        if (piece.tabs.bottom === 0) path += `L ${p} ${p + h} `;
        else {
            const dir = piece.tabs.bottom;
            path += `L ${p + s/2 + t/2} ${p + h} `;
            path += `A ${t/2} ${t/2} 0 0 ${dir > 0 ? 0 : 1} ${p + s/2 - t/2} ${p + h} `;
            path += `L ${p} ${p + h} `;
        }
        
        // Left edge
        if (piece.tabs.left === 0) path += `L ${p} ${p} `;
        else {
            const dir = piece.tabs.left;
            path += `L ${p} ${p + h/2 + t/2} `;
            path += `A ${t/2} ${t/2} 0 0 ${dir > 0 ? 0 : 1} ${p} ${p + h/2 - t/2} `;
            path += `L ${p} ${p} `;
        }
        
        return `path('${path} Z')`;
    }

    slicePiece(piece) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const s = piece.width;
        const h = piece.height;
        const padding = s * 0.3; // Padding for tabs
        
        canvas.width = s + padding * 2;
        canvas.height = h + padding * 2;
        
        // Source coordinates on original image
        const sw = this.image.width / this.gridSize;
        const sh = this.image.height / this.gridSize;
        const sx = piece.correctCol * sw;
        const sy = piece.correctRow * sh;
        
        ctx.drawImage(this.image, sx, sy, sw, sh, padding, padding, s, h);
        return canvas;
    }

    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }
}
