import { Schema, models, model } from "mongoose";
export const User = models.User || model("User", new Schema({
  name: String, email: { type: String, unique: true }, passwordHash: String,
  role: { type: String, default: "student" }, coins: { type: Number, default: 0 }, hints: [String],
  owned: [String], title: String,
  energy: { type: Number, default: 100 }, battery: { type: Number, default: 100 }, meterAt: Date, genUntil: Date,
}, { timestamps: true }));
export const Submission = models.Submission || model("Submission", new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User" }, levelId: String, code: String,
  status: { type: String, default: "pending" }, feedback: String,
}, { timestamps: true }));
export const Reward = models.Reward || model("Reward", new Schema({
  title: String, description: String, cost: Number, active: { type: Boolean, default: true },
}, { timestamps: true }));
export const Redemption = models.Redemption || model("Redemption", new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User" }, rewardTitle: String, cost: Number,
  status: { type: String, default: "pending" },
}, { timestamps: true }));
export const Attempt = models.Attempt || model("Attempt", new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User" }, levelId: String,
  runs: { type: Number, default: 0 }, fails: { type: Number, default: 0 }, flags: { type: Number, default: 0 }, lastAt: Date,
}));
