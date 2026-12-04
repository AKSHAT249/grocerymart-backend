

import pool from "../../connection/db.js";

const createOrder = async (req, res) => {
    try {

        const { address_id, cartItems, cart } = req.body;
        const items = Array.isArray(cartItems) ? cartItems : cart;

        const clerk_user_id = req.userId;

        // Validate address
        if (!address_id) {
            return res.status(400).json({
                success: false,
                message: "Address ID is required."
            });
        }

        // Validate cart
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cart cannot be empty."
            });
        }

        // Validate cart items
        for (const item of items) {
            if (
                !item.id ||
                !item.name ||
                typeof item.price !== "number" ||
                !Number.isFinite(item.price) ||
                item.price < 0 ||
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid cart item."
                });
            }
        }

        // Calculate total
        const total_amount = items.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        // Create order
        const result = await pool.query(
            `INSERT INTO orders 
            (clerk_user_id, address_id, cart_items, total_amount)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [
                clerk_user_id,
                address_id,
                JSON.stringify(items),
                total_amount
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Order created successfully.",
            order: result.rows[0]
        });

    } catch (error) {
        console.error("Create order error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create order."
        });
    }
};

const fetchOrderById = async (req, res) => {
    try {
        const { order_id } = req.params;
        const clerk_user_id = req.userId;

        const result = await pool.query(
            `SELECT * FROM orders WHERE id = $1 AND clerk_user_id = $2`,
            [order_id, clerk_user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order fetched successfully.",
            order: result.rows[0]
        });
    } catch (error) {
        console.error("Fetch order by ID error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch order by ID."
        });
    }

}

const fetchAllOrders = async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM orders");
        return res.status(200).json({
            success: true,
            message: "All orders fetched successfully.",
            orders: result.rows
        });
    }
    catch (error) {
        console.error("Fetch all orders error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch all orders."
        });
    }
}


const cancelOrder = async (req, res) => {
    const { order_id } = req.params;
    const clerk_user_id = req.userId;
    try{

        const result = await pool.query(
            `UPDATE orders SET status = 'cancelled' WHERE id = $1 AND clerk_user_id = $2`,
            [order_id, clerk_user_id]
        );

        return res.status(200).json({
            success: true,
            order: result.rows[0],
            message: "Order cancelled successfully."
        });
    }catch(error){
        console.error("Cancel order error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to cancel order."
        });
    }
}



export { createOrder, fetchOrderById, fetchAllOrders, cancelOrder };

