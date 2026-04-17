import orderModel from "../models/orderModel.js";
import { io } from "../index.js";

const placeOrder = async (req, res) => {
  const { email, cart, orderValue, address } = req.body;
  const order = await orderModel.create({
    email,
    cart, // Note: In production, items should be verified against DB prices
    orderValue,
    address,
    status: "Pending" // Force status to prevent spoofing
  });
  io.emit("order_updated", { orderId: order._id, status: order.status, order });
  res.json(order);
};

const showOrders = async (req, res) => {
  const email = req.params.email;
  
  // Security Check: Only allow users to see their own orders
  if (req.user.email !== email && req.user.role !== 'admin') {
    return res.status(403).json({ message: "Forbidden: You can only view your own orders" });
  }

  const orders = await orderModel.find({ email });
  res.json(orders);
};

const displayOrders = async (req, res) => {
  const orders = await orderModel.find();
  res.render("orders/index", { orders });
};

const showEditForm = async (req, res) => {
  const id = req.params.id;
  const order = await orderModel.findOne({ _id: id });
  res.render("orders/edit", { order });
};

const editOrder = async (req, res) => {
  const id = req.params.id;
  const order = await orderModel.findByIdAndUpdate(id, req.body, { new: true });
  io.emit("order_updated", { orderId: order._id, status: order.status, order });
  res.redirect("/orders/show-orders");
};

const approveOrder = async (req, res) => {
  const id = req.params.id;
  const order = await orderModel.findByIdAndUpdate(id, { status: "Approved" }, { new: true });
  io.emit("order_updated", { orderId: order._id, status: order.status, order });
  res.redirect("/orders/show-orders");
};

const rejectOrder = async (req, res) => {
  const id = req.params.id;
  const order = await orderModel.findByIdAndUpdate(id, { status: "Rejected" }, { new: true });
  io.emit("order_updated", { orderId: order._id, status: order.status, order });
  res.redirect("/orders/show-orders");
};

export { placeOrder, showOrders, displayOrders, showEditForm, editOrder, approveOrder, rejectOrder };
