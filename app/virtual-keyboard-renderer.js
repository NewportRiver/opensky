// Virtual Keyboard Renderer - handles key press events

const { ipcRenderer } = require('electron');

class VirtualKeyboardRenderer {
  constructor() {
    this.setupEventListeners();
  }

  /**
   * Set up event listeners for all keys
   */
  setupEventListeners() {
    document.querySelectorAll('.key[data-key]').forEach(key => {
      key.addEventListener('click', () => {
        const keyValue = key.dataset.key;
        this.handleKeyPress(keyValue);
      });
    });

    // Close button
    document.querySelector('.close-btn').addEventListener('click', () => {
      window.keyboardAPI.hide();
    });
  }

  /**
   * Handle a key press
   */
  handleKeyPress(keyValue) {
    console.log(`[VirtualKeyboardRenderer] Key pressed: ${keyValue}`);

    // Send to main process for processing
    window.keyboardAPI.pressKey(keyValue);

    // Visual feedback
    const keyElement = document.querySelector(`.key[data-key="${keyValue}"]`);
    if (keyElement) {
      keyElement.style.background = 'rgba(100, 100, 100, 0.9)';
      setTimeout(() => {
        keyElement.style.background = '';
      }, 200);
    }
  }

  /**
   * Update keyboard layout (future enhancement)
   */
  setLayout(layoutName) {
    console.log(`[VirtualKeyboardRenderer] Layout changed to: ${layoutName}`);
    // Could implement different layouts here (QWERTY, Dvorak, etc.)
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const keyboard = new VirtualKeyboardRenderer();
  console.log('[VirtualKeyboardRenderer] Initialized');
});