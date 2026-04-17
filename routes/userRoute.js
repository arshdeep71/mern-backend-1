import {
  signup,
  login,
  saveNewUser,
  addUser,
  editUser,
  saveUser,
  showUsers,
  deleteUser,
  getUserDetails,
  loginForm,
  logout,
  getProfile,
} from "../controllers/userController.js";
import { isAdmin, authenticate } from "../middleware/auth.js";
import express from "express";
const userRouter = express.Router();
userRouter.get("/me", authenticate, getProfile);
userRouter.post("/login", login);
userRouter.get("/logout", logout);
userRouter.post("/signup", signup);
userRouter.get("/", isAdmin, showUsers);
userRouter.get("/login-form", loginForm);
userRouter.get("/add", isAdmin, addUser);
userRouter.post("/add", isAdmin, saveNewUser);
userRouter.get("/:id/details", isAdmin, getUserDetails);
userRouter.get("/:id/delete", isAdmin, deleteUser);
userRouter.get("/:id/edit", isAdmin, editUser);
userRouter.post("/:id/edit", isAdmin, saveUser);
export default userRouter;
