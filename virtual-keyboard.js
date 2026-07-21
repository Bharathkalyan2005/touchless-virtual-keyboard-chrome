/**
 * Virtual keyboard module
 * Renders a glassmorphism-style keyboard overlay and handles key hover detection
 */

class VirtualKeyboard {
  constructor(config = {}) {
    this.width = config.width || 500;
    this.height = config.height || 350;
    this.xOffset = config.xOffset || 20;
    this.yOffset = config.yOffset || 20;
    this.debounceTime = config.debounceTime || 200;
    
    this.keys = [];
    this.keyboardElement = null;
    this.hoveredKey = null;
    this.lastPressTime = 0;
    this.lastPressedKey = null;
    
    this.createKeyboard();
  }

  createKeyboard() {
    this.keyboardElement = document.createElement('div');
    this.keyboardElement.id = 'touchless-keyboard';
    Object.assign(this.keyboardElement.style, {
      position: 'fixed',
      right: `${this.xOffset}px`,
      top: `${this.yOffset}px`,
      width: `${this.width}px`,
      height: `${this.height}px`,
      backgroundColor: 'rgba(50, 50, 50, 0.8)',
      borderRadius: '12px',
      border: '2px solid rgba(100, 100, 100, 0.5)',
      backdropFilter: 'blur(10px)',
      zIndex: '999998',
      padding: '15px',
      display: 'flex',
      flexDirection: 'column',
      gap: '5px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.4)'
    });

    // Add title
    const title = document.createElement('div');
    title.textContent = 'VIRTUAL KEYBOARD';
    Object.assign(title.style, {
      color: '#fff',
      fontSize: '12px',
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: '10px',
      letterSpacing: '1px'
    });
    this.keyboardElement.appendChild(title);

    // Create QWERTY layout
    this.createKeys();
    
    document.body.appendChild(this.keyboardElement);
  }

  createKeys() {
    const keyWidth = 40;
    const keyHeight = 40;
    const keyGap = 4;

    const layouts = [
      '1234567890',
      'QWERTYUIOP',
      'ASDFGHJKL',
      'ZXCVBNM'
    ];

    const rowContainer = document.createElement('div');
    rowContainer.style.display = 'flex';
    rowContainer.style.justifyContent = 'center';
    rowContainer.style.gap = `${keyGap}px`;

    layouts.forEach((row, rowIndex) => {
      const rowDiv = document.createElement('div');
      rowDiv.style.display = 'flex';
      rowDiv.style.justifyContent = 'center';
      rowDiv.style.gap = `${keyGap}px`;
      rowDiv.style.marginBottom = `${keyGap}px`;

      const startX = rowIndex * 15; // Offset each row

      for (let i = 0; i < row.length; i++) {
        const key = this.createKey(row[i], keyWidth, keyHeight);
        rowDiv.appendChild(key.element);
        this.keys.push(key);
      }

      this.keyboardElement.appendChild(rowDiv);
    });

    // Bottom row: Space, Backspace, Enter
    const bottomRow = document.createElement('div');
    bottomRow.style.display = 'flex';
    bottomRow.style.justifyContent = 'center';
    bottomRow.style.gap = `${keyGap}px`;

    const spaceKey = this.createKey('Space', keyWidth * 4 + keyGap * 3, keyHeight, ' ');
    const backspaceKey = this.createKey('Bksp', keyWidth * 2 + keyGap, keyHeight, 'Backspace');
    const enterKey = this.createKey('Enter', keyWidth * 2 + keyGap, keyHeight, 'Enter');

    bottomRow.appendChild(spaceKey.element);
    bottomRow.appendChild(backspaceKey.element);
    bottomRow.appendChild(enterKey.element);

    this.keys.push(spaceKey, backspaceKey, enterKey);
    this.keyboardElement.appendChild(bottomRow);
  }

  createKey(label, width, height, keyCode = null) {
    const keyElement = document.createElement('div');
    Object.assign(keyElement.style, {
      width: `${width}px`,
      height: `${height}px`,
      backgroundColor: 'rgba(100, 100, 100, 0.8)',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      borderRadius: '6px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#fff',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.1s ease',
      userSelect: 'none'
    });

    keyElement.textContent = label;

    const key = {
      label,
      keyCode: keyCode || label,
      element: keyElement,
      isHovered: false,
      isActive: false
    };

    return key;
  }

  updateHover(fingerX, fingerY) {
    // Get keyboard position
    const rect = this.keyboardElement.getBoundingClientRect();
    
    // Convert screen coordinates to keyboard-relative coordinates
    const keyX = fingerX - rect.left;
    const keyY = fingerY - rect.top;

    // Clear previous hover
    this.keys.forEach(key => {
      key.isHovered = false;
      key.element.style.backgroundColor = 'rgba(100, 100, 100, 0.8)';
    });

    // Find hovered key
    this.hoveredKey = null;
    for (const key of this.keys) {
      const keyRect = key.element.getBoundingClientRect();
      const relativeX = fingerX - keyRect.left;
      const relativeY = fingerY - keyRect.top;

      if (relativeX >= 0 && relativeX <= keyRect.width &&
          relativeY >= 0 && relativeY <= keyRect.height) {
        key.isHovered = true;
        key.element.style.backgroundColor = 'rgba(150, 150, 150, 0.9)';
        this.hoveredKey = key;
        break;
      }
    }

    return this.hoveredKey;
  }

  pressKey(key) {
    const currentTime = Date.now();

    // Debounce
    if (key.keyCode === this.lastPressedKey && 
        currentTime - this.lastPressTime < this.debounceTime) {
      return false;
    }

    // Get focused element
    const activeElement = document.activeElement;

    if (activeElement && 
        (activeElement.tagName === 'INPUT' || 
         activeElement.tagName === 'TEXTAREA' || 
         activeElement.isContentEditable)) {
      
      // Visual feedback
      key.isActive = true;
      key.element.style.backgroundColor = 'rgba(200, 200, 200, 1)';
      setTimeout(() => {
        key.isActive = false;
        key.element.style.backgroundColor = key.isHovered ? 
          'rgba(150, 150, 150, 0.9)' : 'rgba(100, 100, 100, 0.8)';
      }, 100);

      // Insert character
      if (key.keyCode === 'Backspace') {
        if (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA') {
          const start = activeElement.selectionStart;
          const end = activeElement.selectionEnd;
          const value = activeElement.value;
          activeElement.value = value.slice(0, start - 1) + value.slice(end);
          activeElement.selectionStart = activeElement.selectionEnd = start - 1;
        } else if (activeElement.isContentEditable) {
          document.execCommand('delete', false, null);
        }
      } else if (key.keyCode === 'Enter') {
        if (activeElement.tagName === 'TEXTAREA') {
          const start = activeElement.selectionStart;
          const value = activeElement.value;
          activeElement.value = value.slice(0, start) + '\n' + value.slice(start);
          activeElement.selectionStart = activeElement.selectionEnd = start + 1;
        } else {
          // For input or contenteditable, trigger form submission or blur
          activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
          activeElement.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
        }
      } else if (key.keyCode.length === 1) {
        // Regular character
        if (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA') {
          const start = activeElement.selectionStart;
          const end = activeElement.selectionEnd;
          const value = activeElement.value;
          activeElement.value = value.slice(0, start) + key.keyCode + value.slice(end);
          activeElement.selectionStart = activeElement.selectionEnd = start + 1;
        } else if (activeElement.isContentEditable) {
          document.execCommand('insertText', false, key.keyCode);
        }
      }

      // Dispatch input event
      activeElement.dispatchEvent(new Event('input', { bubbles: true }));
      activeElement.dispatchEvent(new Event('change', { bubbles: true }));

      this.lastPressTime = currentTime;
      this.lastPressedKey = key.keyCode;
      
      console.log('Pressed: ' + key.keyCode);
      return true;
    }

    return false;
  }

  mapFingerToKeyboard(fingerX, fingerY) {
    const rect = this.keyboardElement.getBoundingClientRect();
    return {
      x: fingerX - rect.left,
      y: fingerY - rect.top
    };
  }

  destroy() {
    if (this.keyboardElement && this.keyboardElement.parentNode) {
      this.keyboardElement.parentNode.removeChild(this.keyboardElement);
    }
  }

  setConfig(config) {
    if (config.debounceTime) this.debounceTime = config.debounceTime;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = VirtualKeyboard;
}
