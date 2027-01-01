import { test } from "node:test"
import assert from "node:assert/strict"
import { isPdfHeader, resumeObjectPath, MAX_RESUME_BYTES } from "../lib/resume"

test("only a PDF header passes the initial file check", () => {
  assert.equal(isPdfHeader(new TextEncoder().encode("%PDF-1.7")), true)
  assert.equal(isPdfHeader(new TextEncoder().encode("<html>")), false)
  assert.equal(isPdfHeader(new Uint8Array()), false)
  assert.equal(MAX_RESUME_BYTES, 3145728)
})
test("immutable object names cannot select arbitrary storage paths", () => {
  const id = "12345678-0000-4000-8000-000000000001"
  assert.equal(resumeObjectPath(id), id + ".pdf")
  assert.throws(() => resumeObjectPath("../private.pdf"))
  assert.throws(() => resumeObjectPath("https://example.test/resume.pdf"))
})

import { isDiscipline, resumePath, visibleResumes } from "../lib/resume"

test("only published disciplines appear, technology first with the original URL", () => {
  assert.deepEqual(visibleResumes([], null), [])
  assert.deepEqual(visibleResumes(["music"], "/old.pdf"), ["technology", "music"])
  assert.deepEqual(visibleResumes(["athletics", "technology", "music"], "/resume.pdf").map(resumePath),
    ["/resume.pdf", "/music-resume.pdf", "/athletics-resume.pdf"])
  for (const invalid of ["constructor", "all", null, "", "../music"]) assert.equal(isDiscipline(invalid), false)
})
