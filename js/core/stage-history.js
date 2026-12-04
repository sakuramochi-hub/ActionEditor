import { cloneStageDocument } from './stage-document.js';

/** Full-document undo/redo history. No editor or DOM dependencies. */
export class StageHistory {
  constructor(limit = 60) {
    this.limit = Math.max(1, Math.floor(limit));
    this.past = [];
    this.future = [];
  }

  commit(stage) {
    const snapshot = cloneStageDocument(stage);
    const previous = this.past.at(-1);
    if (previous && JSON.stringify(previous) === JSON.stringify(snapshot)) return false;
    this.past.push(snapshot);
    if (this.past.length > this.limit) this.past.shift();
    this.future.length = 0;
    return true;
  }

  undo(currentStage) {
    if (!this.past.length) return null;
    this.future.push(cloneStageDocument(currentStage));
    return this.past.pop();
  }

  redo(currentStage) {
    if (!this.future.length) return null;
    this.past.push(cloneStageDocument(currentStage));
    if (this.past.length > this.limit) this.past.shift();
    return this.future.pop();
  }

  clear() {
    this.past.length = 0;
    this.future.length = 0;
  }

  get canUndo() { return this.past.length > 0; }
  get canRedo() { return this.future.length > 0; }
}
