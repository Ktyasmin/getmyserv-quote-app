import test from "node:test"; import assert from "node:assert";
import { validateRequest, validateQuote } from "../server/validation";
const good={title:"Deep cleaning",category:"Cleaning",budgetAed:350,city:"Dubai",name:"Sara",email:"sara@example.com",phone:"+971500000001"};
test("valid request passes",()=>{assert.deepEqual(validateRequest(good).errors,{})});
test("empty form gives clear errors",()=>{const e=validateRequest({}).errors;assert.ok(e.title&&e.category&&e.budgetAed&&e.email)});
test("bad email and zero budget rejected",()=>{const e=validateRequest({...good,email:"no",budgetAed:0}).errors;assert.ok(e.email&&e.budgetAed)});
test("quote validation",()=>{assert.deepEqual(validateQuote({providerName:"CleanPro",priceAed:300}).errors,{});assert.ok(validateQuote({providerName:"",priceAed:-1}).errors.priceAed)});
