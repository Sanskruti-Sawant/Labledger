import { test, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import request from "supertest";
import app, { Equipment } from "./app.js";
import { local } from "./db.js";
import { daysOverdue, indianDate, formatEvent, formatDueDate, nextMidnight } from "./dates.js";
import { inventoryFilters } from "./inventory.js";
let db, testDatabase;
const root = "/api/equipment",
  api = request(app);
before(async () => {
  db = await local(true);
  await mongoose.connect(db.getUri("test"));
  testDatabase = mongoose.connection.db;
  await Equipment.init();
});
beforeEach(async () => {
  assert.equal(Equipment.db.readyState, 1);
  assert.equal(Equipment.db.name, "test");
  assert.equal(Equipment.db.db, testDatabase);
  await Equipment.deleteMany({});
});
after(async () => {
  try {
    await mongoose.disconnect();
  } finally {
    await db?.stop();
  }
});

async function createDevice(name = "Board", assetTag = "ESP-001") {
  const { body } = await api.post(root).send({ name, assetTag }).expect(201);
  return { id: body._id, path: root + "/" + body._id, body };
}

test("late days start at Indian midnight across a month boundary", () => {
  const loan = { dueDate: "2028-02-29" };
  const before = new Date("2028-02-29T18:29:59.999Z");
  const midnight = new Date("2028-02-29T18:30:00Z");
  assert.deepEqual(nextMidnight(before), midnight);
  assert.equal(daysOverdue(loan, indianDate(before)), 0);
  assert.equal(daysOverdue(loan, indianDate(midnight)), 1);
  assert.equal(daysOverdue(loan, "2028-03-05"), 5);
  assert.equal(daysOverdue(loan, "2028-02-28"), 0);
  assert.equal(daysOverdue(null, "2028-03-05"), 0);
});

test("overdue is a subset of on loan and ignores returned loans", () => {
  const late = { currentLoan: { dueDate: "2027-01-01" } };
  const today = { currentLoan: { dueDate: "2027-01-02" } };
  const future = { currentLoan: { dueDate: "2027-01-03" } };
  const available = { currentLoan: null };
  const rows = [late, today, future, available];
  const filters = () => inventoryFilters(rows, "2027-01-02");
  const counts = () => filters().map(f => f.count);
  const matching = label => rows.filter(filters().find(f => f.label === label).matches);
  assert.deepEqual(counts(), [4, 1, 3, 1]);
  assert.deepEqual(matching("Overdue"), [late]);
  assert.deepEqual(matching("On loan"), [late, today, future]);
  late.loanHistory = [late.currentLoan];
  late.currentLoan = null;
  assert.deepEqual(counts(), [4, 2, 2, 0]);
  assert.deepEqual(matching("Available"), [late, available]);
  assert.deepEqual(matching("On loan"), [today, future]);
  assert.deepEqual(matching("Overdue"), []);
});

const checkout = (path, borrower, dueDate = "2099-02-12") =>
  api.post(path + "/checkout").send({ borrower, dueDate });

async function borrowDevice() {
  const { id, path } = await createDevice();
  const { body } = await checkout(path, "Lee").expect(200);
  assert.ok(body.currentLoan._id);
  return { id, path, body };
}

async function assertUnchanged({ path, body }) {
  assert.equal(await Equipment.countDocuments(), 1);
  assert.deepEqual((await api.get(path).expect(200)).body, body);
}

test("Registration, normalization and duplicate prevention", async () => {
  for (const x of [
    { name: " ", assetTag: "x" },
    { name: "Board", assetTag: " " },
  ])
    await api.post(root).send(x).expect(400);
  const r = await createDevice("Board", " esp-001 ");
  assert.equal(r.body.assetTag, "ESP-001");
  await api.post(root).send({ name: "Board", assetTag: "ESP-001" }).expect(409);
  assert.equal(await Equipment.countDocuments(), 1);
});
test("Missing, invalid and unknown search", async () => {
  await createDevice();
  await api.get(root + "/bad").expect(400);
  await api.get(root + "/" + new mongoose.Types.ObjectId()).expect(404);
  await api.get(root + "?search=unknown").expect(200, []);
});
test("Invalid loans leave device available", async () => {
  const { id, path } = await createDevice();
  await checkout(path, " ").expect(400);
  await checkout(path, "Student", "2001-01-01").expect(400);
  assert.equal((await Equipment.findById(id)).currentLoan, null);
});
test("Competing checkouts have exactly one winner", async () => {
  const { id, path } = await createDevice();
  const r = await Promise.all([checkout(path, "Lee"), checkout(path, "Kim")]);
  assert.deepEqual(r.map((x) => x.status).sort(), [200, 409]);
  assert.equal(
    (await Equipment.findById(id)).currentLoan.borrower,
    ["Lee", "Kim"][r.findIndex((x) => x.status === 200)],
  );
});
test("Repeated and stale returns preserve history and newer loan", async () => {
  const { path, body: { currentLoan: loan } } = await borrowDevice();
  const submit = () => api.post(path + "/return").send({ loanId: loan._id });
  await submit().expect(200);
  await submit().expect(409);
  await checkout(path, "New student").expect(200);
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
  const { path: url } = await createDevice("Meter", "IST-1");
  const borrow = (dueDate) => checkout(url, "Kim", dueDate);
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

test("Checkout of nonexistent equipment", async () => {
  const path = root + "/" + new mongoose.Types.ObjectId();
  await checkout(path, "Lee").expect(404);
  assert.equal(await Equipment.countDocuments(), 0);
});

test("Return with an invalid loan ID", async () => {
  const device = await borrowDevice();
  await api.post(device.path + "/return").send({ loanId: "bad" }).expect(400);
  await assertUnchanged(device);
});

test("Second checkout of borrowed equipment", async () => {
  const device = await borrowDevice();
  await checkout(device.path, "Kim").expect(409);
  await assertUnchanged(device);
});

test("Return of already available equipment", async () => {
  const device = await createDevice();
  const loanId = new mongoose.Types.ObjectId().toString();
  await api.post(device.path + "/return").send({ loanId }).expect(409);
  await assertUnchanged(device);
});
