import mongoose from "mongoose";

const purchaseRequestSchema = new mongoose.Schema(
  {
    requesterName: String,
    team: String,
    requestDate: Date,

    purchaseType: {
      type: String,
      enum: ["Marketing", "Tool", "Laptop", "Other"],
    },
    description: String,
    purpose: String,

    urgency: {
      type: String,
      enum: ["High", "Moderate", "Low"],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Finance filled
    approvedBudget: String,
    timeline: String,
    quantity: String,
    approvedBy: String,

    //  Finance Review Status
    financeStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    //  Admin Final Decision
    adminStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    // Rejection reason (finance)
    reason: {
      type: String,
      default: "",
    },

    // Admin approval Description
    adminNote: {
      type: String,
      default: "",
    },
    // track for purchase request
    lifecycleStatus: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },
  },
  { timestamps: true },
);

export default mongoose.models.PurchaseRequest ||
  mongoose.model("PurchaseRequest", purchaseRequestSchema);
