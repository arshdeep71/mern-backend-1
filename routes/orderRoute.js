import { placeOrder, showOrders, displayOrders, showEditForm, editOrder, approveOrder, rejectOrder } from "../controllers/orderController.js";
import { isAdmin, authenticate } from "../middleware/auth.js";
import express from "express";

const orderRouter = express.Router();

orderRouter.post("/place-order", authenticate, placeOrder);
orderRouter.get("/show-orders/:email", authenticate, showOrders);
orderRouter.get("/show-orders", isAdmin, displayOrders);
orderRouter.get("/edit/:id", isAdmin, showEditForm);
orderRouter.post("/edit/:id", isAdmin, editOrder);
orderRouter.get("/approve/:id", isAdmin, approveOrder);
orderRouter.get("/reject/:id", isAdmin, rejectOrder);

export default orderRouter;