import { Router } from "express";
import { createOrder, fetchOrderById, fetchAllOrders, cancelOrder, updateOrderStatus } from "../../controllers/ordersController/index.js";
import { clerkAuthProtect, verifyToken} from "../../middlewares/authMiddleware.js";
import authorizeRole from "../../middlewares/roleMiddleware.js";


const router = Router();

router.post("/place-order", clerkAuthProtect, createOrder);
// Register this before /:order_id so "fetch-all-orders" is not treated as an order id.
router.get("/fetch-all-orders", verifyToken, authorizeRole("admin"), fetchAllOrders);
router.get("/:order_id", clerkAuthProtect, fetchOrderById);

// router.get("/orders/:order_id/track", clerkAuthProtect, trackOrder);
router.patch("/orders/:order_id/cancel", clerkAuthProtect, cancelOrder);
// router.put("/admin/orders/:order_id", verifyToken, authorizeRole("admin"), updateOrder); //	Get order details
router.put("/admin/orders/:order_id/status", verifyToken, authorizeRole("admin"), updateOrderStatus); //Update order status
// router.delete("/admin/orders/:order_id/cancel", verifyToken, authorizeRole("admin"), deleteOrder); //Delete order
// router.get("/admin/orders/:order_id/history", verifyToken, authorizeRole("admin"), getOrderHistory); //Get order history


//Order Tracking Routes
// router.post("/orders/:order_id/track", verifyToken, authorizeRole("admin"), trackOrderUpdate);

export default router;