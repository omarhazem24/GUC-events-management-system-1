import React, { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";
import {
	fetchByToken,
	applyLoyaltyProgram,
	cancelLoyaltyProgramApplication,
} from "../api";

export default function ApplyLoyalty() {
	const { user: tokenUser, token } = useAuth();
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(false);
	const [actionLoading, setActionLoading] = useState(false);
	const [error, setError] = useState(null);
	const [message, setMessage] = useState("");
	const [emptyFields, setEmptyFields] = useState([]);

	const [discountRate, setDiscountRate] = useState("");
	const [promoCode, setPromoCode] = useState("");
	const [terms, setTerms] = useState("");

	useEffect(() => {
		async function load() {
			if (!token) return;
			setLoading(true);
			try {
				const res = await fetchByToken(token);
				const usr = res.data?.user || null;
				setUser(usr);
			} catch (err) {
				console.error(err);
				setError("Failed to load user data");
			} finally {
				setLoading(false);
			}
		}
		load();
	}, [token]);

	const hasApplied = Array.isArray(user?.loyalty_program) && user.loyalty_program.length > 0;

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		setMessage("");
		const missing = [];
		if (!discountRate && discountRate !== 0) missing.push("discountRate");
		if (!promoCode) missing.push("promoCode");
		if (!terms) missing.push("terms");
		if (missing.length) {
			setEmptyFields(missing);
			setError("Please fill in all required fields");
			return;
		}
		if (Number(discountRate) < 1 || Number(discountRate) > 100) {
			setError("Discount rate must be between 1 and 100");
			setEmptyFields(["discountRate"]);
			return;
		}
		if (!user) {
			setError("You must be logged in to apply.");
			return;
		}
		if (hasApplied) {
			setError("You have already applied. Cancel first to re-apply.");
			return;
		}

		setActionLoading(true);
		try {
			const payload = {
				user_id: user._id,
				loyalty_program: {
					discount_rate: Number(discountRate),
					promo_code: promoCode,
					terms_conditions: terms,
				},
			};
			const res = await applyLoyaltyProgram(payload);
			setMessage(res.data?.message || "Applied successfully");
			// refresh user
			const refreshed = await fetchByToken(token);
			setUser(refreshed.data?.user || user);
			setDiscountRate("");
			setPromoCode("");
			setTerms("");
			setEmptyFields([]);
		} catch (err) {
			console.error(err);
			setError(err?.response?.data?.message || "Failed to apply to loyalty program");
		} finally {
			setActionLoading(false);
		}
	};

	const handleCancel = async () => {
		if (!user) {
			setError("You must be logged in to cancel.");
			return;
		}
		setError(null);
		setMessage("");
		setActionLoading(true);
		try {
			const res = await cancelLoyaltyProgramApplication({ user_id: user._id });
			setMessage(res.data?.message || "Cancelled successfully");
			const refreshed = await fetchByToken(token);
			setUser(refreshed.data?.user || { ...user, loyalty_program: [] });
		} catch (err) {
			console.error(err);
			setError(err?.response?.data?.message || "Failed to cancel application");
		} finally {
			setActionLoading(false);
		}
	};

	return (
		<form className="create" onSubmit={handleSubmit} style={{ marginTop: 28 }}>
			<h3>Apply to GUC Loyalty Program</h3>

			{loading && <p>Loading...</p>}
			{error && <div className="error">{error}</div>}
			{message && <div className="success">{message}</div>}

			{hasApplied ? (
				<div>
					<p>You have already applied to the loyalty program.</p>
					{user.loyalty_program.map((lp, idx) => (
						<div key={idx} style={{ padding: 8, border: '1px solid #eee', borderRadius: 6, marginBottom: 8 }}>
							<div><strong>Promo:</strong> {lp.promo_code}</div>
							<div><strong>Discount:</strong> {lp.discount_rate}%</div>
							<div><strong>Terms:</strong> {lp.terms_conditions}</div>
							{lp.status && (
								<div style={{ marginTop: 6 }}><strong>Status:</strong> {lp.status}</div>
							)}
						</div>
					))}
					<button type="button" onClick={handleCancel} disabled={actionLoading}>{actionLoading ? 'Cancelling...' : 'Cancel Application'}</button>
				</div>
			) : (
				<>
					<label>Discount rate (%)</label>
					<input
						type="number"
						onChange={(e) => setDiscountRate(e.target.value)}
						value={discountRate}
						className={emptyFields.includes('discountRate') ? 'error' : ''}
					/>

					<label>Promo code</label>
					<input
						type="text"
						onChange={(e) => setPromoCode(e.target.value)}
						value={promoCode}
						className={emptyFields.includes('promoCode') ? 'error' : ''}
					/>

					<label>Terms and conditions</label>
					<textarea
						onChange={(e) => setTerms(e.target.value)}
						value={terms}
						rows={4}
						className={emptyFields.includes('terms') ? 'error' : ''}
					/>

					<button disabled={actionLoading}>{actionLoading ? 'Applying...' : 'Apply'}</button>
				</>
			)}
		</form>
	);
}

