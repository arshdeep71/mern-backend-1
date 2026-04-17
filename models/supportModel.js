import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  sender: { type: String, enum: ['user', 'admin', 'bot'], required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const supportSchema = new mongoose.Schema({
  userEmail: { type: String, required: true },
  userName: { type: String, required: true },
  topic: { type: String, required: true },
  status: { type: String, enum: ['open', 'resolved'], default: 'open' },
  messages: [messageSchema]
}, { timestamps: true });

const supportModel = mongoose.model("supports", supportSchema);
export default supportModel;
