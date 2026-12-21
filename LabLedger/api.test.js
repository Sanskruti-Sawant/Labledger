import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import app, { Equipment } from "./app.js";
import { local } from "./db.js";
import { indianDate, formatEvent, formatDueDate, nextMidnight } from "./dates.js";
let db, path;
const root = "/api/equipment",
  api = request(app);
before(async () => {
  db = await local(true);
  await mongoose.connect(db.getUri("test"));
  await Equipment.init();
});
after(async () => {
  await mongoose.disconnect();
  await db.stop();
});
test("Registration, normalization and duplicate prevention", async () => {
  for (const x of [
    { name: " ", assetTag: "x" },
    { name: "Board", assetTag: " " },
  ])
    await api.post(root).send(x).expect(400);
  const r = await api
    .post(root)
    .send({ name: "Board", assetTag: " esp-001 " })
    .expect(201);
  path = root + "/" + r.body._id;
  assert.equal(r.body.assetTag, "ESP-001");
  await api.post(root).send({ name: "Board", assetTag: "ESP-001" }).expect(409);
  assert.equal(await Equipment.countDocuments(), 1);
});
test("Missing, invalid and unknown search", async () => {
  await api.get(root + "/bad").expect(400);
  await api.get(root + "/" + new mongoose.Types.ObjectId()).expect(404);
  await api.get(root + "?search=unknown").expect(200, []);
});
const checkout = (borrower, dueDate = "2099-02-12") =>
  api.post(path + "/checkout").send({ borrower, dueDate });
test("Invalid loans leave device available", async () => {
  await checkout(" ").expect(400);
  await checkout("Student", "2001-01-01").expect(400);
  assert.equal((await Equipment.findOne()).currentLoan, null);
});
test("Competing checkouts have exactly one winner", async () => {
  const r = await Promise.all([checkout("Lee"), checkout("Kim")]);
  assert.deepEqual(r.map((x) => x.status).sort(), [200, 409]);
  assert.equal(
    (await Equipment.findOne()).currentLoan.borrower,
    ["Lee", "Kim"][r.findIndex((x) => x.status === 200)],
  );
});
test("Repeated and stale returns preserve history and newer loan", async () => {
  const loan = (await api.get(path)).body.currentLoan;
  const submit = () => api.post(path + "/return").send({ loanId: loan._id });
  await submit().expect(200);
  await submit().expect(409);
  await checkout("New student").expect(200);
  await submit().expect(409);
  const d = (await api.get(path)).body;
  assert.equal(d.currentLoan.borrower, "New student");
  assert.equal(d.loanHistory.length, 1);
  const { returnedAt, ...original } = d.loanHistory[0];
  assert.ok(returnedAt);
  assert.deepEqual(original, loan);
});

test("Indian calendar boundaries and loan labels", () => {
  for (const [instant, expected] of [
    ["2024-02-28T18:29:59.999Z", "2024-02-28"],
    ["2024-02-28T18:30:00Z", "2024-02-29"],
    ["2024-02-29T20:30:00Z", "2024-03-01"],
    ["2024-02-29T23:59:00Z", "2024-03-01"],
    ["2024-03-01T00:00:00Z", "2024-03-01"],
    ["2024-12-31T18:30:00Z", "2025-01-01"],
  ]) assert.equal(indianDate(new Date(instant)), expected, instant);
  const before = new Date("2024-12-31T18:29:59.999Z");
  assert.equal(nextMidnight(before) - before, 1);
  assert.equal(indianDate(nextMidnight(before)), "2025-01-01");
  assert.equal(formatEvent("2024-12-31T18:30:00Z"), "Jan 1, 2025, 12:00 AM IST");
  assert.equal(formatDueDate("2024-12-31"), "Dec 31, 2024");
});

test("checkout uses Indian today and preserves due dates on return", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2024-02-29T20:30:00Z") });
  const device = await api.post(root).send({ name: "Meter", assetTag: "IST-1" }).expect(201);
  const url = root + "/" + device.body._id;
  const borrow = (dueDate) =>
    api.post(url + "/checkout").send({ borrower: "Kim", dueDate });
  for (const invalid of ["2024-02-29", "2024-3-2", "2024-04-31"])
    await borrow(invalid).expect(400);
  for (const dueDate of ["2024-03-01", "2024-03-02"]) {
    const { body: { currentLoan } } = await borrow(dueDate).expect(200);
    assert.equal(currentLoan.dueDate, dueDate);
    await api.post(url + "/return").send({ loanId: currentLoan._id }).expect(200);
    const { body } = await api.get(url).expect(200);
    const returned = body.loanHistory.find((loan) => loan._id === currentLoan._id);
    assert.equal(returned.dueDate, dueDate);
  }
});
