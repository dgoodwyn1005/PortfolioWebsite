import { test } from "node:test"
import assert from "node:assert/strict"
import { publicResumeUrl } from "../lib/content/career"

test("resume links accept public HTTPS and same-origin paths", () => {
  assert.equal(publicResumeUrl("/resume.pdf"), "/resume.pdf")
  assert.equal(publicResumeUrl("https://example.test/resume.pdf"), "https://example.test/resume.pdf")
  assert.equal(publicResumeUrl(null), null)
  assert.equal(publicResumeUrl(""), null)
  assert.equal(publicResumeUrl("javascript:alert(1)"), null)
  assert.equal(publicResumeUrl("//example.test/resume.pdf"), null)
  assert.equal(publicResumeUrl("http://example.test/resume.pdf"), null)
})
