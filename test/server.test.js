const test=require('node:test');const assert=require('node:assert/strict');const {validate}=require('../server');
test('accepts a valid 16-hotel-booking-system record',()=>assert.equal(validate({"name":"Sample Room","occupancy":2,"nightlyRate":100}),null));
test('rejects missing required fields',()=>assert.match(validate({}),/Missing field/));
test('rejects unknown fields',()=>assert.match(validate({unexpected:true}),/Unknown field/));
test('rejects empty strings',()=>assert.match(validate({"name":''},true),/cannot be empty/));
