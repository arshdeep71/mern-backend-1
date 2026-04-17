import {
  signup,
  login,
  saveNewUser,
  loginForm,
  logout,
} from "../controllers/authController.js";
import { updateProfile } from "../controllers/userController.js";
import { isAdmin, authenticate } from "../middleware/auth.js";
import supportModel from "../models/supportModel.js";
import express from "express";
const authRouter = express.Router();
authRouter.post("/login", login);
authRouter.get("/logout", logout);
authRouter.post("/signup", signup);
authRouter.get("/", loginForm);
authRouter.get("/dashboard", isAdmin, (req, res) => res.render("home"));

// Admin Support Chat Panel
authRouter.get("/support", isAdmin, async (req, res) => {
  const supports = await supportModel.find({ status: 'open' }).sort({ updatedAt: -1 });
  res.render("support", { supports });
});
authRouter.post("/add", isAdmin, saveNewUser);

// ── Self-profile update (React frontend API, JWT protected) ──
authRouter.put("/profile", authenticate, updateProfile);

export default authRouter;
