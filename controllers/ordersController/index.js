

import pool from "../../connection/db.js";

const createOrder = async (req, res) => {
    try {

        const { address_id, cartItems } = req.body;
        const clerk_user_id = req.userId;

        if (!address_id) {
            return res.status(400).json({
                success: false,
                message: "Address ID is required."
            });
        }

        if (!Array.isArray(cartItems) || cartItems.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cart cannot be empty."
            });
        }

        for (const item of cartItems) {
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

        const addressResult = await pool.query(
            `SELECT id, recipient_name, recipient_number, recipient_tower_name, recipient_flat_number
             FROM addresses
             WHERE id = $1 AND clerk_user_id = $2`,
            [address_id, clerk_user_id]
        );

        if (addressResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Address not found."
            });
        }

        const counterResult = await pool.query(`
            INSERT INTO daily_order_counters (order_date, last_number)
            VALUES (
                (NOW() AT TIME ZONE 'Asia/Kolkata')::DATE,
                1
            )
            ON CONFLICT (order_date)
            DO UPDATE
            SET last_number = daily_order_counters.last_number + 1
            RETURNING
                'ORD-' ||
                TO_CHAR(order_date, 'YYYYMMDD') ||
                '-' ||
                LPAD(last_number::TEXT, 4, '0') AS order_number;
        `);

        const total_amount = cartItems.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        const result = await pool.query(
            `INSERT INTO orders
            (clerk_user_id, address_id, cart_items, total_amount, order_number)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                clerk_user_id,
                address_id,
                JSON.stringify(cartItems),
                total_amount,
                counterResult.rows[0].order_number
            ]
        );


        const orderId = result?.rows[0]?.id;

        await pool.query(
            `INSERT INTO order_status_history (
                order_id,
                status,
                remarks,
                changed_by
            )
            VALUES ($1, 'pending', $2, 'system')`,
            [orderId, "Order placed successfully"]
        );

        return res.status(201).json({
            success: true,
            message: "Order created successfully.",
            order: {
                ...result.rows[0],
                address: addressResult.rows[0]
            }
        });

    } catch (error) {
        console.error("Create order error:", error);

        if (error.code === "22P02") {
            return res.status(400).json({
                success: false,
                message: "Invalid address ID."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create order.",
            error: error.message
        });
    }
};


const updateOrderStatus = async (req, res) => {
    try{
        const { order_id, status, remarks } = req.body;

        console.log(order_id, status, remarks);

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully.",
            order: result.rows[0]
        });
    }catch(error){
            console.error("Update order status error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update order status."
        });
    }
}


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
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) {
        return res.status(400).json({
            success: false,
            message: "Start date and end date are required."
        });
    }
    if (startDate > endDate) {
        return res.status(400).json({
            success: false,
            message: "Start date cannot be greater than end date."
        });
    }

    try {
        const result = await pool.query(
            `WITH filtered_orders AS (
                SELECT id, address_id, cart_items, total_amount, created_at, status, order_number
                FROM orders
                WHERE DATE(created_at) BETWEEN $1 AND $2
             )
             SELECT o.id, o.address_id, o.cart_items, o.total_amount, o.created_at,
                    o.status, o.order_number, a.recipient_name, a.recipient_number, a.recipient_flat_number
             FROM filtered_orders AS o
             JOIN addresses AS a ON a.id = o.address_id`,
            [startDate, endDate]
        );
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



export { createOrder, fetchOrderById, fetchAllOrders, updateOrderStatus, cancelOrder };

