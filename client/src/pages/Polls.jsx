import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getActivePolls, voteOnPoll } from "../api";
import useAuth from "../hooks/useAuth";
import "../css/Bazaars.css";
import "../css/Trips.css"


export default function Polls() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [voting, setVoting] = useState({});

  useEffect(() => {
    if (!user) return;
    
    const fetchPolls = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getActivePolls();
        setPolls(res.data?.polls || []);
      } catch (err) {
        console.error("Failed to load polls:", err);
        setError("Failed to load polls.");
      } finally {
        setLoading(false);
      }
    };

    fetchPolls();
    
    // Refresh polls every 30 seconds
    const interval = setInterval(fetchPolls, 30000);
    return () => clearInterval(interval);
  }, [user]);

  const hasVoted = (poll) => {
    if (!user || !poll.voters) return false;
    const userId = user.id || user._id;
    return poll.voters.some(v => String(v.user_id) === String(userId));
  };

  const getUserVote = (poll) => {
    if (!user || !poll.voters) return null;
    const userId = user.id || user._id;
    const vote = poll.voters.find(v => String(v.user_id) === String(userId));
    return vote ? vote.voted_for : null;
  };

  const handleVote = async (pollId, vendorId) => {
    if (!user) {
      alert("Please login to vote");
      return;
    }

    const allowedRoles = ["Student", "Staff", "TA", "Professor"];
    if (!allowedRoles.includes(user.role)) {
      alert("Your role cannot vote on polls");
      return;
    }

    setVoting(prev => ({ ...prev, [pollId]: true }));
    
    try {
      const res = await voteOnPoll({ poll_id: pollId, vendor_id: vendorId });
      
      // Update local state
      setPolls(prev => prev.map(poll => {
        if (String(poll._id) === String(pollId)) {
          return res.data.poll || poll;
        }
        return poll;
      }));
    } catch (err) {
      console.error("Failed to vote:", err);
      alert(err.response?.data?.message || "Failed to submit vote");
    } finally {
      setVoting(prev => ({ ...prev, [pollId]: false }));
    }
  };

  const getTotalVotes = (poll) => {
    return poll.vendors.reduce((sum, v) => sum + (v.votes || 0), 0);
  };

  if (loading) {
    return (
      <div className="bzr-shell">
        <div className="bzr-alert">Loading polls...</div>
      </div>
    );
  }

  const allowedRoles = ["Student", "Staff", "TA", "Professor"];
  const canVote = user && allowedRoles.includes(user.role);

  return (
    <div className="bzr-shell">
      <div className="bzr-header">
        <div className="bzr-title">
          <h1>Vendor Polls</h1>
          <p>Vote for vendors to set up booths in the platform</p>
        </div>
        <div className="bzr-actions">
          <button className="bzr-btn ghost" onClick={() => navigate(-1)}>
            Back
          </button>
        </div>
      </div>

      {error && <div className="bzr-alert danger">{error}</div>}

      {!canVote && user && (
        <div className="bzr-alert">
          Your role ({user.role}) cannot vote on polls. Only Student, Staff, TA, and Professor can vote.
        </div>
      )}

      {polls.length === 0 ? (
        <div className="bzr-empty">
          <h3>No active polls</h3>
          <p>There are currently no polls available for voting.</p>
        </div>
      ) : (
        <div className="bzr-grid" style={{ marginTop: 18 }}>
          {polls.map((poll) => {
            const voted = hasVoted(poll);
            const userVotedFor = getUserVote(poll);
            const totalVotes = getTotalVotes(poll);

            return (
              <div key={poll._id} className="bzr-card">
                <div className="bzr-card-head">
                  <h2>{poll.title}</h2>
                  <span className="bzr-badge">{poll.status}</span>
                </div>
                
                {poll.description && (
                  <div className="bzr-desc">{poll.description}</div>
                )}

                <ul className="bzr-meta">
                  <li>
                    <span>Poll Period</span>
                    <strong>
                      {new Date(poll.start_date).toLocaleDateString()} - {new Date(poll.end_date).toLocaleDateString()}
                    </strong>
                  </li>
                  <li>
                    <span>Total Votes</span>
                    <strong>{totalVotes}</strong>
                  </li>
                </ul>

                <div className="create" style={{ marginTop: 16 }}>
                  <strong>Vendors:</strong>
                  <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
                    {poll.vendors.map((vendor) => {
                      const voteCount = vendor.votes || 0;
                      const percentage = totalVotes > 0 ? (voteCount / totalVotes * 100).toFixed(1) : 0;
                      const isUserVote = voted && userVotedFor === vendor.vendor_id;

                      return (
                        <div
                          key={vendor.vendor_id}
                          style={{
                            padding: 12,
                            border: isUserVote ? "2px solid #4CAF50" : "1px solid rgba(91, 140, 255, 0.4);",
                            borderRadius: 8,
                            background: isUserVote ? "#69c868ff" : "#0f1729"
                          }}
                        > 
                          <div className='bzr-card-poll' style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                            <div>
                              <strong>{vendor.company_name}</strong>
                              <small style={{ display: "block", opacity: 0.7 }}>
                                Booth Size: {vendor.booth_size}
                              </small>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <strong>{voteCount} votes</strong>
                              <small style={{ display: "block", opacity: 0.7 }}>
                                {percentage}%
                              </small>
                              {isUserVote && (
                                <span style={{ fontSize: 12, color: "#4CAF50", fontWeight: "bold" }}>
                                  ✓ Your vote
                                </span>
                              )}
                            </div>
                          </div>
                          
                          {totalVotes > 0 && (
                            <div style={{
                              width: "100%",
                              height: 8,
                              background: "#e0e0e0",
                              borderRadius: 4,
                              overflow: "hidden",
                              marginTop: 8
                            }}>
                              <div style={{
                                width: `${percentage}%`,
                                height: "100%",
                                background: isUserVote ? "#4CAF50" : "#2196F3",
                                transition: "width 0.3s"
                              }} />
                            </div>
                          )}

                          {canVote && !voted && (
                            <button
                              className="bzr-btn primary"
                              style={{ marginTop: 8, width: "100%" }}
                              onClick={() => handleVote(poll._id, vendor.vendor_id)}
                              disabled={voting[poll._id]}
                            >
                              {voting[poll._id] ? "Voting..." : "Vote"}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

