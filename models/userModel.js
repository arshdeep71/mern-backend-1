import mongoose from "mongoose";
const userSchema = mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, match: /^\S+@\S+\.\S+$/ },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: "user" },
  mobile: { type: String },
  phone: { type: String },
  address: { type: String },
});
const userModel = mongoose.model("users", userSchema);
export default userModel;
