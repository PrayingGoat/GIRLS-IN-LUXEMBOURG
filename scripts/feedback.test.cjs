const test=require('node:test');const assert=require('node:assert/strict');const {validateFeedback}=require('../lib/feedback.cjs');
test('feedback keeps the 2027 events wish and limits its length',()=>{
 const ok=validateFeedback({rating:5,events:'  A weekend in Trier  '});assert.deepEqual(ok.errors,{});assert.equal(ok.data.events,'A weekend in Trier');
 assert.equal(validateFeedback({rating:5}).data.events,'');
 assert.ok(validateFeedback({rating:5,events:'x'.repeat(3001)}).errors.events);
});
