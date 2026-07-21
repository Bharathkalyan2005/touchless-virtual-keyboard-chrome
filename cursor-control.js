/**
 * Cursor control module with smoothing
 * Maps left hand position to page cursor coordinates with exponential moving average smoothing
 */

class CursorController {
  constructor(config = {}) {
    this.smoothingFactor = config.smoothingFactor || 0.3;
    this.controlZoneMargin = config.controlZoneMargin || 0.1;
    this.deadzone = config.deadzone || 0.02;
    this.speedMultiplier = config.speedMultiplier || 1.5;
    
    this.smoothedX = window.innerWidth / 2;
    this.smoothedY = window.innerHeight / 2;
    
    this.isDragging = false;
    this.pinchStartTime = null;
    this.pinchStartPos = null;
    this.lastClickTime = 0;
    this.debounceTime = config.debounceTime || 150;
    
    this.cursorElement = null;
    this.createCursor();
  }

  createCursor() {
    this.cursorElement = document.createElement('div');
    this.cursorElement.id = 'touchless-cursor';
    Object.assign(this.cursorElement.style, {
      position: 'fixed',
      width: '20px',
      height: '20px',
      borderRadius: '50%',
      backgroundColor: '#00ff00',
      border: '2px solid white',
      pointerEvents: 'none',
      zIndex: '999999',
      transition: 'transform 0.05s ease-out',
      boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
    });
    document.body.appendChild(this.cursorElement);
  }

  update(hand, isPinching) {
    if (!hand) {
      this.hideCursor();
      return null;
    }

    this.showCursor();

    const palmCenter = hand.palmCenter;
    let x = palmCenter[0];
    let y = palmCenter[1];

    // Apply control zone margin
    const margin = this.controlZoneMargin;
    const effectiveWidth = 1.0 - 2 * margin;
    const effectiveHeight = 1.0 - 2 * margin;

    x = (x - margin) / effectiveWidth;
    y = (y - margin) / effectiveHeight;

    // Clamp to [0, 1]
    x = Math.max(0, Math.min(1, x));
    y = Math.max(0, Math.min(1, y));

    // Apply deadzone around center
    const centerX = 0.5;
    const centerY = 0.5;
    const dx = x - centerX;
    const dy = y - centerY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < this.deadzone) {
      x = centerX;
      y = centerY;
    } else {
      const scale = (dist - this.deadzone) / (1.0 - this.deadzone);
      x = centerX + (dx / dist) * scale;
      y = centerY + (dy / dist) * scale;
    }

    // Apply speed multiplier
    x = x * this.speedMultiplier;
    y = y * this.speedMultiplier;

    // Clamp again
    x = Math.max(0, Math.min(1, x));
    y = Math.max(0, Math.min(1, y));

    // Convert to screen coordinates
    const targetX = x * window.innerWidth;
    const targetY = y * window.innerHeight;

    // Apply exponential moving average smoothing
    this.smoothedX = (1 - this.smoothingFactor) * this.smoothedX + this.smoothingFactor * targetX;
    this.smoothedY = (1 - this.smoothingFactor) * this.smoothedY + this.smoothingFactor * targetY;

    // Update cursor position
    this.cursorElement.style.left = `${this.smoothedX - 10}px`;
    this.cursorElement.style.top = `${this.smoothedY - 10}px`;

    // Handle pinch gestures
    this.handlePinch(isPinching, targetX, targetY);

    return { x: this.smoothedX, y: this.smoothedY };
  }

  handlePinch(isPinching, currentX, currentY) {
    const currentTime = Date.now();

    if (isPinching) {
      if (this.pinchStartTime === null) {
        this.pinchStartTime = currentTime;
        this.pinchStartPos = { x: currentX, y: currentY };
      } else {
        const timeHeld = currentTime - this.pinchStartTime;
        if (!this.isDragging && timeHeld > 100) {
          const dx = currentX - this.pinchStartPos.x;
          const dy = currentY - this.pinchStartPos.y;
          const movement = Math.sqrt(dx * dx + dy * dy);

          if (movement > 20) {
            this.isDragging = true;
            this.simulateMouseDown();
          }
        } else if (!this.isDragging && timeHeld > 100) {
          if (currentTime - this.lastClickTime > this.debounceTime) {
            this.simulateClick();
            this.lastClickTime = currentTime;
          }
        }
      }
    } else {
      if (this.isDragging) {
        this.simulateMouseUp();
        this.isDragging = false;
      }
      this.pinchStartTime = null;
      this.pinchStartPos = null;
    }

    // Update cursor color based on state
    if (this.isDragging) {
      this.cursorElement.style.backgroundColor = '#ff0000';
    } else if (isPinching) {
      this.cursorElement.style.backgroundColor = '#ff6600';
    } else {
      this.cursorElement.style.backgroundColor = '#00ff00';
    }
  }

  simulateClick() {
    const element = document.elementFromPoint(this.smoothedX, this.smoothedY);
    if (element) {
      element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      element.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
      element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      
      // Focus if it's an input element
      if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' || element.isContentEditable) {
        element.focus();
      }
    }
  }

  simulateMouseDown() {
    const element = document.elementFromPoint(this.smoothedX, this.smoothedY);
    if (element) {
      element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    }
  }

  simulateMouseUp() {
    const element = document.elementFromPoint(this.smoothedX, this.smoothedY);
    if (element) {
      element.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
    }
  }

  showCursor() {
    this.cursorElement.style.display = 'block';
  }

  hideCursor() {
    this.cursorElement.style.display = 'none';
  }

  destroy() {
    if (this.cursorElement && this.cursorElement.parentNode) {
      this.cursorElement.parentNode.removeChild(this.cursorElement);
    }
  }

  setConfig(config) {
    if (config.smoothingFactor) this.smoothingFactor = config.smoothingFactor;
    if (config.controlZoneMargin) this.controlZoneMargin = config.controlZoneMargin;
    if (config.deadzone) this.deadzone = config.deadzone;
    if (config.speedMultiplier) this.speedMultiplier = config.speedMultiplier;
    if (config.debounceTime) this.debounceTime = config.debounceTime;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CursorController;
}
