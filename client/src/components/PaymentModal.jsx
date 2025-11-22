import { useEffect, useState } from "react";
import "../css/Feedback.css"
import { viewWallet, payWithCard, payWithWallet } from "../api";
import { useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import dotenv from "dotenv";

dotenv.config;

let stripePromise = null;
if(import.meta.env.VITE_STRIPE_PUBLISHED_KEY){
  stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHED_KEY);
}else{
  console.warn("⚠️ Stripe disabled - STRIPE_SECRET_KEY not set");
}

export default function PaymentModal({ event, onClose, user }) {
  const [balance, setBalance] = useState(0);
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
  if (!event || !user) return;

  getWallet();

  }, [event, user]);

  async function getWallet() {
    const response = await viewWallet({ email: user.email });
    setTransactions(response.data.wallet.transaction_history);
    setBalance(response.data.wallet.balance);
  }

  async function payWalletSequence(){
    const response = await payWithWallet({
      email: user.email, first_name: user.first_name, last_name: user.last_name, 
      event_type: event.event_type, event_name: event.name, event_id: event._id, registration_price: event.price
    })

    if(response.status == 200){ navigate("/payment-success"); return }

    navigate("/payment-failure"); 

  }

  async function payCardSequence(){

    const payload = {
      email: user.email, event_type: event.event_type, event_name: event.name, event_id: event._id, registration_price: event.price
    };

    const response = await payWithCard(payload);

    const session = await response.data;

    // const stripe = await stripePromise;

    // await stripe.redirectToCheckout({
    //   sessionId: response.data.id
    // })

    window.location.href = session.url;

  }

  const overlayStyle = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  };

  const modalStyle = {
    background: "var(--panel)",
    border: `1px solid var(--border)`,
    width: "min(900px, 90vw)",
    height: "min(85vh, 700px)",
    borderRadius: "20px",
    display: "flex",
    flexDirection: "column",
    padding: "20px",
    boxShadow: "var(--shadow)",
  };

  const headerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
  };

  const closeButtonStyle = {
    background: "none",
    border: "none",
    color: "var(--text)",
    fontSize: "22px",
    cursor: "pointer",
  };

  const toggleContainer = {
    display: "flex",
    gap: "10px",
    justifyContent: "center",
    marginBottom: "16px",
  };

  const contentStyle = {
    flex: 1,
    overflowY: "auto",
    paddingRight: "6px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    background: "none",
  };

  const ratingBubble = {
    background: "var(--card)",
    border: `1px solid var(--border)`,
    padding: "16px",
    borderRadius: "14px",
    boxShadow: "var(--shadow)",
  };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        {/* Header */}
        <div style={headerStyle}>
          <h2 style={{ margin: 0 }}>Wallet</h2>
          <button onClick={onClose} style={closeButtonStyle}>
            ✕
          </button>
        </div>

        <div style={contentStyle}>
          <h3>Wallet Balance: {balance} USD</h3>
          <p>Required Payment for Event: {event.price} USD</p>
        </div>

        <div style={toggleContainer}>
          <button
            className={"trips-btn primary"}
            onClick={() => payWalletSequence()}
            disabled = { event.price > balance }
          >
            Pay With Wallet Balance
          </button>
          <button
            className={"trips-btn primary" }
            onClick={() => payCardSequence()}
          >
            Pay With Bank Card
          </button>
        </div>

      </div>
    </div>
  );
}