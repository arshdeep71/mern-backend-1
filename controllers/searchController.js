import productModel from "../models/productModel.js";
import userModel from "../models/userModel.js";
import orderModel from "../models/orderModel.js";

const globalSearch = async (req, res) => {
    const { q } = req.query;
    if (!q) return res.redirect("/admin/dashboard");

    const regex = new RegExp(q, 'i');
    
    try {
        const products = await productModel.find({ 
            $or: [{ name: regex }, { desc: regex }] 
        });
        
        const users = await userModel.find({ 
            $or: [{ name: regex }, { email: regex }, { mobile: regex }] 
        });

        const orders = await orderModel.find({
            $or: [{ email: regex }, { address: regex }]
        });

        res.render("search-results", { 
            query: q, 
            products, 
            users, 
            orders 
        });
    } catch (err) {
        console.error(err);
        res.redirect("/admin/dashboard");
    }
};

export { globalSearch };
