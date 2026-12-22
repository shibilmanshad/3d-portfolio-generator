Gconst test = require("node:test");
const assert = require("node:assert/strict");
require("./portfolio.js");
const { example, normalize, generate, safeUrl, safeEmail } = globalThis.Portfolio;

test("example renders a complete standalone portfolio", () => {
  const html = generate(example);
  assert.match(html, /^<!doctype html>/);
  assert.match(html, /Alex Morgan/);
  assert.match(html, /Nova Interface/);
  assert.match(html, /class="cube"/);
  assert.match(html, /<\/html>$/);
  assert.doesNotMatch(html, /<script[^>]+src=/);
});

test("unsafe URL schemes are blocked", () => {
  for (const url of ["javascript:alert(1)", "data:text/html,x", "file:///tmp/a", "not a url"]) assert.equal(safeUrl(url), "");
  assert.equal(safeUrl("https://example.com"), "https://example.com/");
  assert.equal(safeUrl("github.com/octocat"), "https://github.com/octocat");
  assert.equal(safeEmail("not an email"), "");
  assert.equal(safeEmail("user@example.com"), "mailto:user@example.com");
});

test("user content is escaped and can't inject markup", () => {
  const html = generate({...example, name:"<script>alert(1)</script>", website:"javascript:alert(2)",projects:[{title:'"><img src=x onerror=alert(3)>',url:"javascript:alert(4)"}]});
  assert.ok(html.includes("&lt;script&gt;"));
  assert.ok(html.includes("&lt;img"));
  assert.ok(!html.includes("<img src=x"));
  assert.ok(!html.includes("javascript:alert"));
});

test("normalization rejects unexpected shapes and applies limits", () => {
  const value = normalize({name:"a".repeat(100),theme:"__proto__",motion:false,projects:new Array(25).fill({title:"hello"})});
  assert.equal(value.name.length,80);
  assert.equal(value.theme,"midnight");
  assert.equal(value.motion,false);
  assert.equal(value.projects.length,20);
  assert.deepEqual(normalize(null).projects,[]);
});

test("empty projects, skills and contact render without broken sections", () => {
  const html = generate({name:"Test",motion:false});
  assert.doesNotMatch(html, /id="work"|id="skills"|id="contact"/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /class="no-motion"/);
});

test("embedded motion script parses and registers pointer interactions", () => {
  const vm = require("node:vm");
  const html = generate(example);
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const handlers = {};
  const target = {style:{}};
  const scene = {
    querySelector: () => target,
    addEventListener: (name, fn) => { handlers[name] = fn; },
    getBoundingClientRect: () => ({left:0,top:0,width:200,height:200})
  };
  vm.runInNewContext(script, {
    matchMedia: query => ({matches:query.includes("pointer: fine")}),
    document: {querySelector: () => scene, querySelectorAll: () => []}
  });
  handlers.pointermove({clientX:150,clientY:50});
  assert.match(target.style.transform,/rotateX\(.+deg\) rotateY\(.+deg\)/);
  handlers.pointerleave();
  assert.equal(target.style.transform,"");
});

test("editor references existing source files", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const html = fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
  for (const name of ["styles.css","app.js","portfolio.js"]) {
    assert.ok(html.includes(name));
    assert.ok(fs.existsSync(path.join(__dirname,name)));
  }
});
