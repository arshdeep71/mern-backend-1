import mongoose from "mongoose";

const orderSchema = mongoose.Schema({
  email: { type: String, required: true },
  cart: [{ type: Object }], // Ideally this should have a stricter sub-schema or structure definitions
  orderValue: { type: Number, required: true, min: 0 },
  address: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Shipped', 'Delivered', 'Cancelled'], default: "Pending" }
}, { timestamps: true });

const orderModel = mongoose.model("orders",orderSchema)

export default orderModel