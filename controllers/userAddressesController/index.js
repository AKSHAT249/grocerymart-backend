import pool from "../../connection/db.js";




const createUserAddress = async (req, res) => {
    try {
      const userId = req.userId;
  
      const {
        recipient_name,
        recipient_phone,
        recipient_tower_name,
        recipient_flat_number,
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
  
      // Save address
      const query = `
        INSERT INTO addresses (
          clerk_user_id,
          recipient_name,
          recipient_number,
          recipient_tower_name,
          recipient_flat_number
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *;
      `;
  
      const values = [
        userId,
        recipient_name.trim(),
        String(recipient_phone).trim(),
        recipient_tower_name.trim(),
        recipient_flat_number.trim(),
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
        console.log("getting existing user address");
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

export { createUserAddress, getExistingUserAddress };