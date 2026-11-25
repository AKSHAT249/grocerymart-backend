import { Router } from "express";
import { createUserAddress, getExistingUserAddress } from "../../controllers/userAddressesController/index.js";
import { clerkAuthProtect, verifyToken } from "../../middlewares/authMiddleware.js";
import authorizeRole from "../../middlewares/roleMiddleware.js";

const router = Router();

router.post("/", clerkAuthProtect, createUserAddress);
router.get("/", clerkAuthProtect, getExistingUserAddress);

export default router;