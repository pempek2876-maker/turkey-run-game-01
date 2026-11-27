// Keyboard + mouse input, reduced to one bitmask a frame. Jump is Space,
// ArrowUp or W (or a click/tap on the canvas); slide is ArrowDown or S.
// Enter confirms on the title and end screens, P pauses, M mutes.
export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;

export function createInput(canvas) {
  let queued = 0;
  let sliding = false;
  let pointerX = -1;
  let pointerY = -1;

  function press(action) {
    queued |= action;
  }

  function onKey(event) {
    if (event.repeat) return;
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        event.preventDefault();
        press(ACTION_JUMP | ACTION_CONFIRM);
        break;
      case 'ArrowDown':
      case 'KeyS':
        event.preventDefault();
        press(ACTION_SLIDE);
        sliding = true;
        break;
      case 'Enter':
        press(ACTION_CONFIRM);
        break;
      case 'KeyP':
      case 'Escape':
        press(ACTION_PAUSE);
        break;
      case 'KeyM':
        press(ACTION_MUTE);
        break;
      default:
        break;
    }
  }

  function onKeyUp(event) {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') sliding = false;
  }

  function onPointer(event) {
    const rect = canvas.getBoundingClientRect();
    pointerX = event.clientX - rect.left;
    pointerY = event.clientY - rect.top;
    press(ACTION_JUMP | ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointer);

  return {
    // Actions pressed since the last call; clears the queue.
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    // True while the slide key is held down.
    isSliding() {
      return sliding;
    },
    // Last pointer position inside the canvas, for clickable buttons.
    pointer() {
      return { x: pointerX, y: pointerY };
    },
  };
}
