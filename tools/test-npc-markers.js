'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const file of ['luaConfig.js', 'homSchema.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), sandbox, { filename: file });
}
const L = sandbox.window.AzzyLuaConfig;
const schema = sandbox.window.AzzyHomSchema;
const marker = schema.find(e => e.name === 'SafeMapNPCs');
const toggle = schema.find(e => e.name === 'SuppressSelfBuffsInSafeMaps');
assert.equal(marker.default, '');
assert.equal(toggle.default, false);
assert.ok(sandbox.window.AzzyHomHgOnly.includes(marker.name));
assert.ok(sandbox.window.AzzyHomHgOnly.includes(toggle.name));
for (const text of ['', '123', '123@0:200, 456', '123 456@100:200', '123,,456']) {
  assert.equal(L.validNpcMarkers(text), true, text);
}
for (const text of ['0', '-1', '1.5', '123@', '123@1:-2', '123@1:2:3',
  '2147483648', 'print(1)', '123"', '\u00a0123']) {
  assert.equal(L.validNpcMarkers(text), false, text);
}
const original = "SafeMapNPCs = '123@100:200' -- keep this comment\r\nAggroHP = 60\r\n";
const values = L.load(original, schema);
assert.equal(values.SafeMapNPCs, '123@100:200');
assert.equal(L.save(original, schema, values), original, 'unchanged config is byte-identical');
values.SafeMapNPCs = '456, 789@0:1';
values.SuppressSelfBuffsInSafeMaps = true;
const edited = L.save(original, schema, values);
assert.match(edited, /SafeMapNPCs = "456, 789@0:1" -- keep this comment\r\n/);
assert.match(edited, /SuppressSelfBuffsInSafeMaps\s*=\s*1/);
assert.equal(L.load(edited, schema).SafeMapNPCs, values.SafeMapNPCs);
assert.equal(L.load(edited, schema).SuppressSelfBuffsInSafeMaps, true);
assert.equal(L.load(edited, schema).AggroHP, 60);
const overrides = L.saveOverrides('', schema, { SafeMapNPCs: '123', SuppressSelfBuffsInSafeMaps: true }, '');
assert.equal(L.loadPresent(overrides, schema).SafeMapNPCs, '123');
assert.equal(L.loadPresent(overrides, schema).SuppressSelfBuffsInSafeMaps, true);
assert.throws(() => L.save(original, schema, { SafeMapNPCs: '123"; print(1)' }));
assert.equal(L.sameValue(marker, '123', '456'), false);
console.log('NPC marker schema, validation and config round-trips: PASS');
