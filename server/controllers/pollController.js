import { Poll } from "../models/poll.js";
import { PlatformApplication } from "../models/platformBooth.js";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

function getUserFromToken(req) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

// Get all polls
export async function getAllPolls(req, res, next) {
  try {
    const polls = await Poll.find().sort({ created_at: -1 }).lean();
    res.status(200).json({ polls });
  } catch (err) {
    next(err);
  }
}

// Get a single poll
export async function getPoll(req, res, next) {
  try {
    const poll = await Poll.findById(req.params.id).lean();
    if (!poll) return res.status(404).json({ message: "Poll not found" });
    res.status(200).json({ poll });
  } catch (err) {
    next(err);
  }
}

// Get active polls (for voting)
export async function getActivePolls(req, res, next) {
  try {
    const now = new Date();
    const polls = await Poll.find({
      status: "active",
      start_date: { $lte: now },
      end_date: { $gte: now }
    }).sort({ created_at: -1 }).lean();
    res.status(200).json({ polls });
  } catch (err) {
    next(err);
  }
}

// Get pending platform booth applications for creating polls (Events Office)
export async function getPendingBoothApplications(req, res, next) {
  try {
    const user = getUserFromToken(req);
    if (!user || (user.role !== "Events Office" && user.role !== "Admin")) {
      return res.status(403).json({ message: "Only Events Office can access this" });
    }
    
    const applications = await PlatformApplication.find({
      status: "pending"
    }).sort({ submitted_at: -1 }).lean();
    
    res.status(200).json({ applications });
  } catch (err) {
    next(err);
  }
}

// Create poll (Events Office only)
export async function createPoll(req, res, next) {
  try {
    const { title, description, start_date, end_date, vendor_ids } = req.body;
    const user = getUserFromToken(req);
    if (!user) {
      return res.status(401).json({ message: "Authentication required" });
    }
    if (user.role !== "Events Office" && user.role !== "Admin") {
      return res.status(403).json({ message: "Only Events Office can create polls" });
    }
    const created_by = user.id || user._id;

    if (!title || !start_date || !end_date || !Array.isArray(vendor_ids) || vendor_ids.length < 2) {
      return res.status(400).json({ 
        message: "Title, start_date, end_date, and at least 2 vendor_ids are required" 
      });
    }

    // Fetch vendor applications to get details
    const applications = await PlatformApplication.find({
      _id: { $in: vendor_ids },
      status: "pending"
    }).lean();

    if (applications.length !== vendor_ids.length) {
      return res.status(400).json({ 
        message: "Some vendor applications not found or not pending" 
      });
    }

    // Check if vendors have overlapping dates
    const firstApp = applications[0];
    const startDate = new Date(firstApp.start_date);
    const endDate = new Date(firstApp.end_date);

    for (const app of applications) {
      const appStart = new Date(app.start_date);
      const appEnd = new Date(app.end_date);
      
      // Check if dates overlap
      if (!(appStart <= endDate && appEnd >= startDate)) {
        return res.status(400).json({ 
          message: "Vendors must have overlapping booth durations" 
        });
      }
    }

    // Create vendors array for poll
    const vendors = applications.map(app => ({
      vendor_id: app.vendor_id,
      company_name: app.company_name,
      booth_size: app.booth_size,
      application_id: app._id,
      votes: 0
    }));

    const poll = await Poll.create({
      title,
      description,
      start_date: new Date(start_date),
      end_date: new Date(end_date),
      created_by,
      vendors
    });

    res.status(201).json({
      message: "Poll created successfully",
      poll
    });
  } catch (err) {
    next(err);
  }
}

// Vote on a poll
export async function voteOnPoll(req, res, next) {
  try {
    const { poll_id, vendor_id } = req.body;
    const user = getUserFromToken(req);
    if (!user) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    // Check if user role is allowed to vote
    const allowedRoles = ["Student", "Staff", "TA", "Professor"];
    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({ message: "Your role cannot vote on polls" });
    }
    
    const user_id = user.id || user._id;

    if (!poll_id || !vendor_id || !user_id) {
      return res.status(400).json({ 
        message: "poll_id, vendor_id, and user authentication are required" 
      });
    }

    const poll = await Poll.findById(poll_id);
    if (!poll) return res.status(404).json({ message: "Poll not found" });

    // Check if poll is active
    const now = new Date();
    if (poll.status !== "active" || now < poll.start_date || now > poll.end_date) {
      return res.status(400).json({ message: "Poll is not active" });
    }

    // Check if user has already voted
    const hasVoted = poll.voters.some(v => String(v.user_id) === String(user_id));
    if (hasVoted) {
      return res.status(400).json({ message: "You have already voted on this poll" });
    }

    // Check if vendor is in the poll
    const vendor = poll.vendors.find(v => String(v.vendor_id) === String(vendor_id));
    if (!vendor) {
      return res.status(400).json({ message: "Vendor not found in this poll" });
    }

    // Add vote
    vendor.votes = (vendor.votes || 0) + 1;
    poll.voters.push({
      user_id,
      voted_for: vendor_id,
      voted_at: new Date()
    });

    await poll.save();

    res.status(200).json({
      message: "Vote recorded successfully",
      poll
    });
  } catch (err) {
    next(err);
  }
}

// Close poll (Events Office)
export async function closePoll(req, res, next) {
  try {
    const poll = await Poll.findByIdAndUpdate(
      req.params.id,
      { status: "closed" },
      { new: true }
    );
    if (!poll) return res.status(404).json({ message: "Poll not found" });
    res.status(200).json({ message: "Poll closed successfully", poll });
  } catch (err) {
    next(err);
  }
}

