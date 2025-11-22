import { Wallet } from "../models/wallet.js";
import { Transaction } from "../models/wallet.js";
import { Trip } from "../models/trips.js";
import { workShop } from "../models/workShop.js";
import { sendUserPaymentReciptEmail } from "../utility.js";
import Stripe from 'stripe';
import dotenv from "dotenv"
import { user } from "../models/user.js";

dotenv.config();

let stripe = null;
if(process.env.STRIPE_SECRET_KEY){
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
}else{
	console.warn("⚠️ Stripe disabled - STRIPE_SECRET_KEY not set");
}

export async function payWithStripe(req, res, next){

    const { email, event_type, event_name, event_id, registration_price } = req.body;
    const line_items = [{
        price_data: {
            currency: "usd",
            product_data: {name: event_name + " Registration"},
            unit_amount: registration_price * 100
        },
        quantity: 1
    }]

    try{

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: line_items,
            mode: "payment",
            success_url: "http://localhost:5173/payment-success",
            cancel_url: "http://localhost:5173/payment-cancel"
        });

        await Transaction.create({
            owner: email, amount: -registration_price, method: "Card", transaction_type: "Event Registration Payment", 
            event_type: event_type, event_name: event_name, event_id: event_id, session: session.id, pending: true 
        });


        return res.status(200).json({ "url": session.url });

    }catch(err){
        console.error(err);
        return res.status(500).json({ 
            message: "Failed to create checkout session" 
        });
    }

}

export async function payWithWallet(req, res, next){

    const { email, first_name, last_name, event_type, event_name, event_id, registration_price } = req.body;

    const wallet = await Wallet.findOne({ owner:email });

    if(wallet.balance >= registration_price){
        const transaction = await Transaction.create({
            owner: email, amount: -registration_price, method: "Wallet", transaction_type: "Event Registration Payment", 
            event_type: event_type, event_name: event_name, event_id: event_id, pending: false 
        });

        await Wallet.findByIdAndUpdate(wallet._id, {balance: wallet.balance - registration_price, $push: { transaction_history: transaction } });

        if(event_type === "Trip"){
            await Trip.findByIdAndUpdate(event_id, { $push: { confirmed_participants: { email: email, first_name: first_name, last_name } } });
        }else{
            await workShop.findByIdAndUpdate(event_id, { $push: { confirmed_participants: { email: email, first_name: first_name, last_name } } });
        }

        await sendUserPaymentReciptEmail(email, transaction);

        return res.status(200).json({ "message": "payment processed successfully, check your email for a receipt" });
    }

    return res.status(400).json({ "message ": "insufficient balance in wallet" });
}

export async function refundEventPayment(req, res, next){

    const { email, event_type, event_name, event_id, registration_price, start_date } = req.body;
    const refund_deadline = new Date(start_date);
    const now = new Date();
    const millis_to_days = 86400000;
    if((refund_deadline - now)/millis_to_days >= 14){

        const transaction = await Transaction.create({
            owner: email, amount: registration_price, method: "Wallet", transaction_type: "Event Registration Refund", 
            event_type: event_type, event_name: event_name, event_id: event_id, pending: false 
        });

        await Wallet.findOneAndUpdate({owner: email}, { $inc: { balance: registration_price }, $push: { transaction_history: transaction } });
        if(event_type === "Trip"){
            await Trip.findByIdAndUpdate(event_id, { $pull: { confirmed_participants: { email: email } } });
        }else{
            await workShop.findByIdAndUpdate(event_id, { $pull: { confirmed_participants: { email: email } } });
        }

        return res.status(200).json({ "message": "refund and unregistration successful"});
    }

    return res.status(409).json({ "message": "refund deadline has passed" });

}

// Webhook handler
export async function webhookHandler(req, res){
	const sig = req.headers['stripe-signature'];

	let event;

	try {
		event = stripe.webhooks.constructEvent(
			req.body,
			sig,
			process.env.STRIPE_WEBHOOK_SECRET
		);
	} catch (err) {
		console.error('Webhook signature failed:', err.message);
		return res.status(400).send(`Webhook Error: ${err.message}`);
	}

	// ✅ Real payment confirmation
	if (event.type === 'checkout.session.completed') {
		const session = event.data.object;

		console.log('✅ Payment confirmed:', session.id);

        const transaction = await Transaction.findOneAndUpdate({session: session.id}, { pending: false }, { new: true });

        const wallet = await Wallet.findOne({owner: transaction.owner});

        if(wallet){
            await Wallet.findByIdAndUpdate(wallet._id, { $push: { transaction_history: transaction } });
        }else{
            await Wallet.create({ owner: transaction.owner, transaction_history: [transaction] });
        }

        const found_user = await user.findOne({ email: transaction.owner });

        if(transaction.event_type === "Trip"){
            await Trip.findByIdAndUpdate(transaction.event_id, { $push: { confirmed_participants: { email: found_user.email, first_name: found_user.first_name, last_name: found_user.last_name } } });
        }else{
            await workShop.findByIdAndUpdate(transaction.event_id, { $push: { confirmed_participants: { email: found_user.email, first_name: found_user.first_name, last_name: found_user.last_name } } });
        }

        await sendUserPaymentReciptEmail(found_user.email, transaction);

        console.log("ALL DONE");

	}else{
        const session = event.data.object;
        await Transaction.findOneAndDelete({session: session.id});
    }

	res.json({ received: true });
};