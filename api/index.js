const express = require("express");
const app = express();
const { ObjectId } = require('mongodb');
const axios = require('axios');
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

require('../Order');

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const uri = 'mongodb+srv://jinanebenlyazid:nosql@cluster0.vovjbdi.mongodb.net/ordersdb';

mongoose.connect(uri)
.then(() => console.log('Connected to MongoDB (orders)'))
.catch(err => console.error('Could not connect to MongoDB', err));

app.get('/', (req, res) => res.send("Welcome to orders service !!!"));

const Order = mongoose.model('Order');

// Add new order
app.post("/order", async (req, res) => {
    try {
        const order = new Order({
            CustomerID: req.body.CustomerID,
            BookID: req.body.BookID,
            initialDate: req.body.initialDate,
            deliveryDate: req.body.deliveryDate
        });

        await order.save();
        res.status(201).json({ message: "Order created", order });

    } catch (err) {
        console.log(err);
        res.status(400).json({ error: err.message });
    }
});

// List orders
app.get('/orders', async (req, res) => {
    try {
        const orders = await Order.find();
        res.json({ orders });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

// Order details (aggregated)
app.get("/order/:id", async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });

        const customerResponse = await axios.get(`http://localhost:5555/customers/${order.CustomerID}`);
        const bookResponse = await axios.get(`http://localhost:4545/books/${order.BookID}`);

        res.json({
            order: {
                customerName: customerResponse.data.customer.name,
                bookTitle: bookResponse.data.book.title,
                initialDate: order.initialDate,
                deliveryDate: order.deliveryDate
            }
        });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});
module.exports=app;
// app.listen(7000, () => console.log("Orders service running on port 7000"));