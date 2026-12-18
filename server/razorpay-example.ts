/**
 * Reference Server-Side Razorpay Integration (Node.js / Express)
 *
 * Keep RAZORPAY_KEY_SECRET strictly on the server.
 * Install on your backend: `npm install express razorpay crypto`
 */

/*
import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const app = express();
app.use(express.json());

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

// 1. Create Razorpay Order (calculate total server-side from your DB/catalog!)
app.post('/api/orders/create', async (req, res) => {
  try {
    const { items } = req.body;
    // IMPORTANT: Look up authoritative product prices on the server, never trust client totals.
    const serverCalculatedAmountInINR = 999; // Replace with real DB lookup
    const amountPaise = serverCalculatedAmountInINR * 100;

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `pp_rcpt_${Date.now()}`,
    });

    res.json({
      razorpayOrderId: order.id,
      amountPaise: order.amount,
      currency: order.currency,
      publicKeyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    res.status(500).json({ error: 'Unable to create Razorpay order' });
  }
});

// 2. Verify Razorpay Payment Signature (HMAC-SHA256)
app.post('/api/orders/verify', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    return res.status(400).json({ error: 'Invalid payment signature' });
  }

  // Signature is authentic -> mark order as paid in DB and send confirmation
  return res.json({
    verified: true,
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
  });
});
*/
export {};
