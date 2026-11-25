import pool from "../../connection/db.js";




const createUserAddress = async (req, res) => {
    try {
      const userId = req.userId;
  
      const {
        recipient_name,
        recipient_phone,
        recipient_tower_name,
        recipient_flat_number,
        is_default = false,
      } = req.body;
  
      // Check authentication
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Please login first.",
        });
      }
  
      // Check required fields
      if (!recipient_name?.trim() || !recipient_phone || !recipient_tower_name?.trim() || !recipient_flat_number?.trim()) {
        return res.status(400).json({
          success: false,
          message: "All fields are required.",
        });
      }
  
      // Validate phone number
      if (!/^[6-9]\d{9}$/.test(recipient_phone.trim())) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid 10-digit mobile number.",
        });
      }

      const makeDefault = is_default === true || is_default === "true";

      if (makeDefault) {
        await pool.query(
          "UPDATE addresses SET is_default = FALSE WHERE clerk_user_id = $1",
          [userId]
        );
      }
  
      // Save address
      const query = `
        INSERT INTO addresses (
          clerk_user_id,
          recipient_name,
          recipient_number,
          recipient_tower_name,
          recipient_flat_number,
          is_default
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *;
      `;
  
      const values = [
        userId,
        recipient_name.trim(),
        String(recipient_phone).trim(),
        recipient_tower_name.trim(),
        recipient_flat_number.trim(),
        makeDefault,
      ];
  
      const result = await pool.query(query, values);
  
      return res.status(201).json({
        success: true,
        message: "Address added successfully.",
        address: result.rows[0],
      });
  
    } catch (error) {
      console.error("Create address error:", error);
  
      return res.status(500).json({
        success: false,
        message: "Failed to save address.",
        error: error.message
      });
    }
  };
  



const getExistingUserAddress = async (req, res) => {
    const userId = req.userId;
    try{

        const query = `
            SELECT * FROM addresses WHERE clerk_user_id = $1
        `;
        const values = [userId];
        const result = await pool.query(query, values);
        return res.status(200).json({
            success: true,
            message: "Existing user address fetched successfully",
            data: result.rows
        });
    }catch(error){
        return res.status(500).json({
            success: false,
            message: "Failed to fetch existing user address",
            error: error.message
        });
    }
}


const setDefaultAddress = async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.userId;

      console.log("id", id);
      console.log("userId", userId);
  
      const query = `
        WITH reset_addresses AS (
          UPDATE addresses
          SET is_default = FALSE
          WHERE clerk_user_id = $1
        )
        UPDATE addresses
        SET is_default = TRUE,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2 AND clerk_user_id = $1
        RETURNING *;
      `;
  
      const values = [userId, id];
   
      const result = await pool.query(query, values);
  
      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Address not found.",
        });
      }
  
      return res.status(200).json({
        success: true,
        message: "Default address set successfully.",
        data: result.rows[0],
      });
  
    } catch (error) {
      console.error("Set default address error:", error);
  
      return res.status(500).json({
        success: false,
        message: "Failed to set default address.",
      });
    }
  };
  


const deleteAddress = async (req, res) => {
    try{
        const { id } = req.params;
        const userId = req.userId;
        const query = `
            DELETE FROM addresses WHERE id = $1 AND clerk_user_id = $2
        `;
        const values = [id, userId];
        const result = await pool.query(query, values);
        return res.status(200).json({
            success: true,
            message: "Address deleted successfully",
            data: result.rows[0]
        });
    }catch(error){
        return res.status(500).json({
            success: false,
            message: "Failed to delete address",
            error: error.message
        });
    }
}




export { createUserAddress, getExistingUserAddress, setDefaultAddress, deleteAddress };