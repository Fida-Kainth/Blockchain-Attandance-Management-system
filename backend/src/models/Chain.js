import mongoose from "mongoose";

const chainSchema = new mongoose.Schema(
  {
    ownerType: {
      type: String,
      enum: ["department", "class", "student"],
      required: true,
    },
    ownerRef: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    blocks: { type: [mongoose.Schema.Types.Mixed], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Chain", chainSchema);


