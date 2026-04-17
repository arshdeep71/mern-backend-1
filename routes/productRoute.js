import {
  showProducts,
  deleteProduct,
  addProduct,
  saveNewProduct,
  editProduct,
  saveProduct,
  displayProducts
} from "../controllers/productController.js";
import { isAdmin } from "../middleware/auth.js";
import express from "express";
const productRouter = express.Router();
productRouter.get("/", displayProducts);
productRouter.get("/show", isAdmin, showProducts);
productRouter.get("/add", isAdmin, addProduct);
productRouter.post("/add", isAdmin, saveNewProduct);
productRouter.get("/:id/delete", isAdmin, deleteProduct);
productRouter.get("/:id/edit", isAdmin, editProduct);
productRouter.post("/:id/edit", isAdmin, saveProduct);
export default productRouter;
