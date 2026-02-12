import mongoose from "mongoose";

const purchaseClosureSchema = new mongoose.Schema(
  {
    purchaseRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PurchaseRequest",
      required: true,
      unique: true, 
    },

    actualAmount: {
      type: Number,
      required: true,
    },

    vendorName: String,
    billNumber: String,

    paymentDate: Date,

    billFiles: [
      {
        fileName: String,
        fileUrl: String,
      },
    ],

    notes: String,

    closedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    closedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.models.PurchaseClosure ||
  mongoose.model("PurchaseClosure", purchaseClosureSchema);
