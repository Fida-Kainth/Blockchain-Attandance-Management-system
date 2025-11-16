import mongoose from "mongoose";

const attendanceRecordSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true,
    },
    date: { type: Date, required: true },
    status: { type: String, enum: ["present", "absent"], required: true },
  },
  { _id: false }
);

const blockSchema = new mongoose.Schema(
  {
    index: { type: Number, required: true },
    timestamp: { type: Date, required: true },
    previousHash: { type: String, required: true },
    hash: { type: String, required: true },
    nonce: { type: Number, required: true },
    records: [attendanceRecordSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Block", blockSchema);


