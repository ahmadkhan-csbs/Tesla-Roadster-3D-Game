// Run with node tests/countdown.cjs. No rendering context or network required.
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
const start = html.indexOf("let dragCountdown");
const end = html.indexOf("function switchGameMode", start);
assert(start >= 0 && end > start);
const pending = [], sounds = [];
const ctx = {
    state: { running: true, gameMode: "drag" },
    document: { getElementById: () => ({}) },
    audio: { speakGrok() {}, playBurstEffect: sound => sounds.push(sound) },
    spawnSonicShockwave() {},
    setTimeout: (fn, ms) => pending.push({fn, ms})
};
vm.runInNewContext(html.slice(start, end), ctx);
function stage() {
    ctx.startDragStripCountdown();
    return pending.splice(0).sort((a, b) => a.ms - b.ms);
}
const old = stage(), current = stage();
old.forEach(task => task.fn());
assert.equal(ctx.state.dragState, "staging");
assert.equal(sounds.length, 0);
current.forEach(task => task.fn());
assert.equal(ctx.state.dragState, "green");
assert.deepEqual(sounds, ["treeBeep", "treeBeep", "treeBeep", "treeGo"]);
const stopped = stage();
ctx.state.running = false;
stopped.forEach(task => task.fn());
assert.equal(sounds.length, 4);
