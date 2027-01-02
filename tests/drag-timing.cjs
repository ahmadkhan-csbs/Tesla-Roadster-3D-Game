// Exercise the real speed and timing update without a renderer or wall clock.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const elements = new Map(), scores = [], speech = [];
function getElementById(id) {
    if (!elements.has(id)) elements.set(id, {});
    return elements.get(id);
}
const ctx = {
    state: { running: true, gameMode: 'drag', variant: 'rocket', maxPSI: 4500 },
    keys: {}, document: { getElementById }, setTimeout() {},
    audio: { speakGrok: text => speech.push(text) },
    addStuntScore: text => scores.push(text)
};
const start = html.indexOf('let dragCountdown');
const physics = html.indexOf('function updatePhysics(');
const end = html.indexOf('if (state.speedMPH > state.maxSpeedRecorded)', physics);
assert(start > 0 && physics > start && end > physics);
vm.runInNewContext(html.slice(start, html.indexOf('function switchGameMode', start)) +
    html.slice(physics, end) + '}', ctx);
const tick = () => ctx.updatePhysics(0.05, 0);
const display = id => getElementById(id).textContent;

ctx.startDragStripCountdown();
tick();
assert.equal(ctx.state.dragTimer, 0);
ctx.state.dragState = 'green';
for (let i = 0; i < 20; i++) tick(); // Wait one second before accelerating.
ctx.keys.up = true;
for (let i = 0; i < 11; i++) tick();
assert.equal(ctx.state.recorded060, null);
tick();
assert.equal(ctx.state.recorded060, ctx.state.dragTimer);
assert.equal(display('drag-live-060'), '1.60s');
assert.equal(display('hud-060'), '1.60s');
assert.match(scores[0], /1\.60s/);
assert.match(speech.at(-1), /1\.60/);
for (let i = 0; i < 200; i++) tick();
assert.equal(ctx.state.dragState, 'finished');
assert.equal(scores.length, 2);
assert.equal(display('drag-live-060'), '1.60s');
assert.equal(display('drag-live-quarter'), ctx.state.recordedQuarter.toFixed(2) + 's');
ctx.startDragStripCountdown();
assert.equal(display('hud-060'), '—');
ctx.keys.boost = true;
ctx.state.dragState = 'green';
for (let i = 0; i < 5; i++) tick();
assert.equal(display('hud-060'), '0.25s');
assert.equal(scores.length, 3);
console.log('PASS delayed start, first crossing, quarter mile, reset and boost');

// A return to the garage or a game over must not carry timing into a new run.
const launch = html.indexOf('function startGame()');
assert(launch > 0);
const modal = {classList: {add() {}, remove() {}}};
Object.assign(ctx, {
    startModal: modal, gameoverModal: modal, carTiltGroup: {rotation: {set() {}}},
    switchGameMode() {}, spawnSonicShockwave() {}, releaseControls() {},
});
ctx.audio.init = ctx.audio.playBurstEffect = () => {};
vm.runInContext(html.slice(launch, html.indexOf('function triggerGameOver()', launch)), ctx);
Object.assign(ctx.state, {gameMode: 'stunt', speedMPH: 225, maxSpeedRecorded: 320});
ctx.startGame();
assert.equal(ctx.state.maxSpeedRecorded, 0);
assert.equal(ctx.state.speedMPH, 0);
assert.equal(display('hud-060'), '—');
console.log('PASS fresh launch clears previous top speed and split');
