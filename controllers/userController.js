import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
const SECRET = process.env.JWT_SECRET || "hello123";
const signup = async (req, res) => {
  const { name, email, password, phone, address } = req.body;
  const hashPassword = await bcrypt.hash(password, 10);
  const result = await userModel.create({
    name,
    email,
    password: hashPassword,
    phone,
    address,
    role: "user" // Force user role regardless of what is passed
  });
  const safeUser = { id: result._id, name: result.name, email: result.email, role: result.role, phone: result.phone, address: result.address };
  res.status(201).json(safeUser);
};

const loginForm = (req, res) => {
  res.render("users/login-form");
};

const login = async (req, res) => {
  const { email, password } = req.body;
  const found = await userModel.findOne({ email }).select("+password");
  if (found) {
    const chkPassword = await bcrypt.compare(password, found.password);
    if (chkPassword) {
      const user = {
        id: found._id,
        name: found.name,
        email: found.email,
        role: found.role,
      };
      const token = jwt.sign(user, SECRET, { expiresIn: "30d" });
      res.cookie("token", token, {
        httpOnly: true,
        secure: true, // Always true for production HTTPS
        sameSite: "none", // Required for cross-site Render -> Vercel cookies
        maxAge: 30 * 24 * 60 * 60 * 1000 // 30 Days in milliseconds
      });
      res.json({ ...user, token }); // Leaving token in payload for fallback just in case
    } else {
      res.status(401).json({ message: "Invalid Password" });
    }
  } else {
    res.status(401).json({ message: "User not found" });
  }
};
// const login = async (req, res) => {
//   const { email, password } = req.body;
//   const found = await userModel.findOne({ email });
//   if (found) {
//     const chkPassword = await bcrypt.compare(password, found.password);
//     if (chkPassword) {
//       const obj = {
//         name: found.name,
//         email: found.email,
//         role: found.role,
//       };
//       const token = jwt.sign(obj, SECRET, { expiresIn: "1h" });
//       res.status(200).json({ message: "Success", token });
//     } else {
//       res.status(401).json({ message: "Invalid Password" });
//     }
//   } else {
//     res.status(401).json({ message: "User not found" });
//   }
// };
const logout = async (req, res) => {
  req.session.destroy((err) => {
    res.clearCookie("connect.sid");
    res.redirect("/");
  });
};
const deleteUser = async (req, res) => {
  const id = req.params.id;
  const result = await userModel.findByIdAndDelete(id);
  res.redirect("/users");
  // res.json(result);
};
const showUsers = async (req, res) => {
  const users = await userModel.find();
  // res.json(result);
  res.render("users/index", { users });
};

const saveNewUser = async (req, res) => {
  const body = req.body;
  const hashPassword = await bcrypt.hash(body.password, 10);
  body.password = hashPassword;
  const result = await userModel.create(body);
  res.redirect("/users");
};

const addUser = async (req, res) => {
  res.render("users/add");
};

const editUser = async (req, res) => {
  const id = req.params.id;
  const user = await userModel.findOne({ _id: id });
  res.render("users/edit", { user });
};

const saveUser = async (req, res) => {
  const { name, email, password, role } = req.body;
  const id = req.params.id;
  const user = { name, email, role };
  if (password.trim() !== "") {
    const hashPassword = await bcrypt.hash(password, 10);
    user.password = hashPassword;
  }
  await userModel.findByIdAndUpdate(id, user);
  res.redirect("/users/");
};

const getUserDetails = async (req, res) => {
  const id = req.params.id;
  try {
    const user = await userModel.findById(id);
    res.render("users/details", { user });
  } catch (err) {
    res.redirect("/users");
  }
};

// ── Profile self-update (JWT protected API) ──
const updateProfile = async (req, res) => {
  try {
    // req.user is set by the `authenticate` middleware from the JWT token
    const userId = req.user.id;
    const { name, email, password, phone, address } = req.body;

    const update = {};
    if (name)    update.name    = name.trim();
    if (email)   update.email   = email.trim().toLowerCase();
    if (phone)   update.phone   = phone.trim();
    if (address) update.address = address.trim();

    if (password && password.trim() !== "") {
      update.password = await bcrypt.hash(password, 10);
    }

    const updated = await userModel.findByIdAndUpdate(
      userId,
      update,
      { new: true, runValidators: true }
    );

    if (!updated) return res.status(404).json({ message: "User not found" });

    // Return safe user object (no password)
    res.json({
      id:      updated._id,
      name:    updated.name,
      email:   updated.email,
      phone:   updated.phone   || "",
      address: updated.address || "",
      role:    updated.role,
    });
  } catch (err) {
    console.error("Profile update error:", err);
    res.status(500).json({ message: "Profile update failed", error: err.message });
  }
};

// ── Fetch current profile (JWT protected API) ──
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await userModel.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({
      id:      user._id,
      name:    user.name,
      email:   user.email,
      phone:   user.phone   || "",
      address: user.address || "",
      role:    user.role,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch profile" });
  }
};

export {
  signup,
  login,
  deleteUser,
  saveNewUser,
  addUser,
  showUsers,
  editUser,
  saveUser,
  getUserDetails,
  loginForm,
  logout,
  updateProfile,
  getProfile,
};
