const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const handlers = {};
const ctx = {
    window: { addEventListener: (name, fn) => { handlers[name] = fn; } },
    document: { addEventListener() {} },
    keys: { up: false, jump: false },
    state: { running: true, cameraMode: 0, slowMo: true },
    isDraggingPhoto: true,
    togglePhotoStudio() { ctx.state.photoMode = !ctx.state.photoMode; }
};
const start = html.indexOf("const heldDrivingKeys");
vm.runInNewContext(html.slice(start, html.indexOf('function bindTouchButton', start)), ctx);
function press(code, opts = {}) {
    handlers.keydown({code, target: {}, preventDefault() {}, ...opts});
}
press('KeyC');
press('KeyC', {repeat: true});
press('KeyC', {ctrlKey: true});
assert.equal(ctx.state.cameraMode, 1);
press('KeyW');
assert(ctx.keys.up);
handlers.blur();
assert(!ctx.keys.up && !ctx.state.slowMo && !ctx.isDraggingPhoto);
press('KeyP');
press('ArrowUp');
press('Space');
assert(!ctx.keys.up && !ctx.keys.jump);
press('Escape');
assert(!ctx.state.photoMode);
press('Space', {target: {closest: () => true}});
assert(!ctx.keys.jump);
press('Space');
assert(ctx.keys.jump);
handlers.keyup({code:'Space'});
assert(!ctx.keys.jump);

for (const [a, b, action] of [['KeyW', 'ArrowUp', 'up'], ['KeyA', 'ArrowLeft', 'left'], ['ShiftLeft', 'ShiftRight', 'boost']]) {
    press(a);
    press(b);
    handlers.keyup({code: b});
    assert.equal(ctx.keys[action], true);
    handlers.keyup({code: a});
    assert.equal(ctx.keys[action], false);
    press(a);
    handlers.blur();
    handlers.keyup({code: b});
    assert.equal(ctx.keys[action], false);
}
