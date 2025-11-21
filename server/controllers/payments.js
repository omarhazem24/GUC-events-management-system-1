import { Wallet } from "../models/wallet";
import { Transaction } from "../models/wallet";
import { Trip } from "../models/trips";
import { workShop } from "../models/workShop";
import { sendUserPaymentReciptEmail } from "../utility";
import Stripe from 'stripe';
import dotenv from "dotenv"

dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function payWithStripe(req, res, next){

    const { email, first_name, last_name, event_type, event_name, event_id, registration_price } = req.body;
    const line_items = {
        price_data: {
            currency: "usd",
            product_data: {name: event_name + " Registration"},
            unit_amount: registration_price * 100
        },
        quantity: 1
    }

    try{

        const session = stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: line_items,
            mode: "payment",
            success_url: "",
            cancel_url: ""
        });

    }catch(err){
        if(err.type == 'StripeCardError') {
            // A declined card error
            return res.status(400).json({ "message": err.message });
        }else{
            return res.status(400).json({ "message": "something went wrong, please try again later" });            
        }
    }

    const transaction = await Transaction.create({
            owner: email, amount: - registration_price, method: "Card", 
            transaction_type: "Event Registration Payment", event_type: event_type, event_name: event_name, event_id: event_id 
    });

    const wallet = await Wallet.find({owner: email});

    if(wallet){
        await Wallet.findByIdAndUpdate(wallet.id, { $push: { transaction_history: transaction } });
    }else{
        const new_wallet = await Wallet.create({ owner: email, transaction_history: [transaction] });
    }

    if(event_type === "Trip"){
        await Trip.findByIdAndUpdate(event_id, { $push: { confirmed_participants: { email: email, first_name: first_name, last_name } } });
    }else{
        await workShop.findByIdAndUpdate(event_id, { $push: { confirmed_participants: { email: email, first_name: first_name, last_name } } });
    }

    await sendUserPaymentReciptEmail(email, transaction);

    return res.status(200).json({ "message": "payment processed successfully, check your email for a receipt" });

}

export async function payWithWallet(req, res, next){

    const { email, first_name, last_name, event_type, event_name, event_id, registration_price } = req.body;

    const wallet = await Wallet.findOne({ owner:email });

    if(wallet.balance >= registration_price){
        const transaction = await Transaction.create({
            owner: email, amount: -registration_price, method: "Wallet", 
            transaction_type: "Event Registration Payment", event_type: event_type, event_name: event_name, event_id: event_id 
        });

        await Wallet.findByIdAndUpdate(wallet._id, {balance: wallet.balance - registration_price, $push: { transaction_history: transaction } });

        if(event_type === "Trip"){
            await Trip.findByIdAndUpdate(event_id, { $push: { confirmed_participants: { email: email, first_name: first_name, last_name } } });
        }else{
            await workShop.findByIdAndUpdate(event_id, { $push: { confirmed_participants: { email: email, first_name: first_name, last_name } } });
        }

        return res.status(200).json({ "message": "payment processed successfully, check your email for a receipt" });
    }

    await sendUserPaymentReciptEmail(email, transaction);

    return res.status(400).json({ "message ": "insufficient balance in wallet" });
}

export async function refundEventPayment(req, res, next){

    const { email, event_type, event_name, event_id, registration_price, start_date } = req.body;
    const refund_deadline = new Date(start_date);
    const now = Date.now();
    const millis_to_days = 86400000;
    if((refund_deadline - now/millis_to_days) >= 14){
        
        const transaction = await Transaction.create({
            owner: email, amount: registration_price, method: "Wallet", 
            transaction_type: "Event Registration Refund", event_type: event_type, event_name: event_name, event_id: event_id 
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