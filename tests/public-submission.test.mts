import { test } from "node:test"
import assert from "node:assert/strict"
import { testimonialInput, waitlistInput, submissionBody } from "../lib/public-submission"
const id = "12345678-0000-4000-8000-000000000001"
const valid = { companyId: id, client_name: "Visitor", client_email: " USER@example.test ", content: "A useful and detailed experience.", rating: 5 }
test("testimonials normalize input and reject privileged fields", () => {
  assert.equal(testimonialInput.parse(valid).client_email, "user@example.test")
  for (const body of [{...valid, status:"approved"}, {...valid, is_visible:true}, {...valid,rating:6}, {...valid,content:"short"}, {...valid,companyId:"wrong"}]) assert.equal(testimonialInput.safeParse(body).success,false)
})
test("waitlist rejects arbitrary fields and invalid email", () => {
  assert.equal(waitlistInput.parse({productId:id,email:" USER@example.test "}).email, "user@example.test")
  assert.equal(waitlistInput.safeParse({productId:id,email:"bad"}).success,false)
  assert.equal(waitlistInput.safeParse({productId:id,email:"a@example.test",notified_at:"now"}).success,false)
})
test("oversized and non-JSON public submissions are rejected", async () => {
  await assert.rejects(submissionBody(new Request("http://localhost",{method:"POST",body:"x",headers:{"content-type":"text/plain"}})))
  await assert.rejects(submissionBody(new Request("http://localhost",{method:"POST",body:JSON.stringify({x:"x".repeat(13000)}),headers:{"content-type":"application/json"}})))
})
