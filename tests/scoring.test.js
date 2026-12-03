const test=require("node:test"),assert=require("node:assert");
const {scoreOffline,clean,tokEq}=require("../scoring.js");
const mission=(model,keys,extra={})=>({model,keys,...extra});
const WHEEL=mission("Lift the wheel and put it on the machine!",[["lift"],["wheel"],["put"],["machine"]],{first:true,art:true,strict:true});
const OIL=mission("We must stop the oil spill!",[["must","have to","need to"],["oil spill","oil"]]);
const pass=r=>r.score>=65;

test("the model sentence always passes",()=>{
  assert.ok(pass(scoreOffline(WHEEL.model,WHEEL)));assert.ok(pass(scoreOffline(OIL.model,OIL)));
});
test("a bag of keywords is not enough (word-list cheat)",()=>{
  assert.ok(!pass(scoreOffline("lift wheel put",WHEEL)));
  assert.ok(!pass(scoreOffline("wheel lift put machine",WHEEL)));
  assert.ok(!pass(scoreOffline("oil spill",OIL)));
});
test("synonyms and small word slips still pass",()=>{
  assert.ok(pass(scoreOffline("We have to stop the oil spill",OIL)));
  assert.ok(pass(scoreOffline("Lift the wheel put it on the machine",WHEEL)));
});
test("typos are forgiven",()=>{
  assert.ok(tokEq("turn","trun"));
  const m=mission("Turn the key and use this useful invention",[["turn"],["key"],["use"],["useful","invention"]]);
  assert.ok(pass(scoreOffline("trun the key and use this useful invention",m)));
});
test("wheel on the head does not solve the machine mission",()=>{
  assert.ok(!pass(scoreOffline("lift the wheel and put it on your head",WHEEL)));
});
test("off-topic sentences fail",()=>{
  assert.ok(!pass(scoreOffline("I like to eat apples every day",OIL)));
});
test("clean() normalises apostrophes, hyphens and case",()=>{
  assert.deepStrictEqual(clean("Can’t Hip-Hop!"),["cant","hip","hop"]);
});
