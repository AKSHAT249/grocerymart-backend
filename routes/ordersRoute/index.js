import { Router } from "express";
import { createOrder, fetchOrderById } from "../../controllers/ordersController/index.js";
import { clerkAuthProtect} from "../../middlewares/authMiddleware.js";

const router = Router();

router.post("/place-order", clerkAuthProtect, createOrder);
router.get("/fetch-order/:order_id", clerkAuthProtect, fetchOrderById);
// router.get("/all", fetchAllOrders);

export default router;