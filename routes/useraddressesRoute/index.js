import { Router } from "express";
import { createUserAddress, getExistingUserAddress, setDefaultAddress, deleteAddress } from "../../controllers/userAddressesController/index.js";
import { clerkAuthProtect, verifyToken } from "../../middlewares/authMiddleware.js";
import authorizeRole from "../../middlewares/roleMiddleware.js";

const router = Router();

router.post("/", clerkAuthProtect, createUserAddress);
router.get("/", clerkAuthProtect, getExistingUserAddress);
router.put("/:id/default", clerkAuthProtect, setDefaultAddress);
router.delete("/:id", clerkAuthProtect, deleteAddress);

export default router;