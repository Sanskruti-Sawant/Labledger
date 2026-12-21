import express from "express";
import { indianDate } from "./dates.js";
import mongoose from "mongoose";
const loan = new mongoose.Schema({
  borrower: String,
  checkedOutAt: Date,
  dueDate: String,
  returnedAt: Date,
});
export const Equipment = mongoose.model(
  "Equipment",
  new mongoose.Schema(
    {
      name: { type: String, required: true },
      assetTag: {
        type: String,
        unique: true,
        uppercase: true,
        trim: true,
        required: true,
      },
      category: String,
      currentLoan: { type: loan, default: null },
      loanHistory: [loan],
    },
    { timestamps: true, collection: "equipment" },
  ),
);
const app = express();
export default app;
app.use(express.json());
const clean = (x) => (typeof x === "string" ? x.trim() : "");
const fail = (res, status, message, errors = {}) =>
  res.status(status).json({ message, errors });
const root = "/api/equipment";
app.get(root, async ({ query }, res) => {
  const q = clean(query.search).toLowerCase();
  const rows = await Equipment.find().sort({ _id: -1 }).lean();
  res.json(
    rows.filter(
      (d) =>
        [d.name, d.assetTag, d.category].join(" ").toLowerCase().includes(q) &&
        (!query.status ||
          query.status === "all" ||
          query.status === (d.currentLoan ? "on-loan" : "available")),
    ),
  );
});
app.post(root, async ({ body }, res) => {
  const name = clean(body?.name),
    assetTag = clean(body?.assetTag).toUpperCase(),
    category = clean(body?.category);
  const errors = {};
  if (!name || name.length > 100)
    errors.name = "Enter a name up to 100 characters.";
  if (!assetTag || assetTag.length > 40)
    errors.assetTag = "Enter an asset tag up to 40 characters.";
  if (category.length > 60) errors.category = "Use up to 60 characters.";
  if (Object.keys(errors).length)
    return fail(res, 400, "Check the highlighted fields.", errors);
  res.status(201).json(await Equipment.create({ name, assetTag, category }));
});
app.param("id", (req, res, next, id) =>
  mongoose.isObjectIdOrHexString(id)
    ? next()
    : fail(res, 400, "Invalid equipment ID."),
);
const item = root + "/:id";
async function respond(id, res, updated, conflict) {
  if (updated) return res.json(updated);
  const latest = await Equipment.findById(id);
  if (!latest) return fail(res, 404, "Equipment not found.");
  if (conflict) return res.status(409).json({ message: conflict, latest });
  res.json(latest);
}
app.get(item, (req, res) => respond(req.params.id, res));
app.post(item + "/checkout", async ({ params: { id }, body }, res) => {
  const borrower = clean(body?.borrower),
    dueDate = clean(body?.dueDate),
    errors = {};
  if (!borrower || borrower.length > 100)
    errors.borrower = "Enter a borrower name up to 100 characters.";
  if (
    !/^\d{4}-\d\d-\d\d$/.test(dueDate) ||
    !Number.isFinite(Date.parse(dueDate)) ||
    new Date(dueDate).toISOString().slice(0, 10) !== dueDate ||
    dueDate < indianDate()
  )
    errors.dueDate = "Choose today or a future date.";
  if (Object.keys(errors).length)
    return fail(res, 400, "Check the highlighted fields.", errors);
  return respond(
    id,
    res,
    await Equipment.findOneAndUpdate(
      { _id: id, currentLoan: null },
      {
        $set: { currentLoan: { borrower, dueDate, checkedOutAt: new Date() } },
      },
      { returnDocument: "after" },
    ),
    "This device has already been checked out.",
  );
});
app.post(item + "/return", async ({ params: { id }, body }, res) => {
  const loanId = body?.loanId;
  if (!mongoose.isObjectIdOrHexString(loanId))
    return fail(res, 400, "Invalid loan ID.");
  const d = await Equipment.findOneAndUpdate(
    { _id: id, "currentLoan._id": loanId },
    [
      {
        $set: {
          loanHistory: {
            $concatArrays: [
              "$loanHistory",
              [{ $mergeObjects: ["$currentLoan", { returnedAt: "$$NOW" }] }],
            ],
          },
          currentLoan: null,
        },
      },
    ],
    { returnDocument: "after", updatePipeline: true },
  );
  return respond(
    id,
    res,
    d,
    "This loan has already ended. The latest record is shown.",
  );
});
app.use("/api", (req, res) => fail(res, 404, "Unknown API route."));
app.use(express.static("dist"));
app.get(/.*/, (req, res) =>
  res.sendFile("dist/index.html", { root: process.cwd() }),
);
app.use((err, req, res, next) => {
  if (err.code === 11000)
    return fail(res, 409, "Duplicate tag.", {
      assetTag: "This asset tag is already registered.",
    });
  if (err.status === 400) return fail(res, 400, "Invalid request.");
  console.error(err);
  fail(res, 500, "Unable to access inventory. Please try again.");
});
