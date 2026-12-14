import { test } from "node:test"
import assert from "node:assert/strict"
import { parseLeadView, parseLeadStatus, parseLeadCompany, followupFilter } from "../lib/admin/lead-views"

test("admin lead views accept only known filter values", () => {
  assert.equal(parseLeadView("open"), "open")
  assert.equal(parseLeadView("followup"), "followup")
  assert.equal(parseLeadView(["delivery"]), "all")
  assert.equal(parseLeadStatus("qualified"), "qualified")
  assert.equal(parseLeadStatus("invalid"), "all")
  assert.equal(parseLeadCompany("wynora"), "wynora")
  assert.equal(parseLeadCompany("unknown"), "all")
})
test("follow-up cutoff includes never-updated records", () => {
  assert.equal(followupFilter(Date.parse("2026-12-14T12:00:00Z")), "updated_at.lt.2026-12-07T12:00:00.000Z,and(updated_at.is.null,created_at.lt.2026-12-07T12:00:00.000Z)")
})
