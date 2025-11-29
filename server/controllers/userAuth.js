import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Bazaar } from "../models/bazaar.js";
import { conference } from "../models/conference.js";
import { GymSession } from "../models/gymSessions.js";
import { notification } from "../models/notifications.js";
import { PlatformApplication } from "../models/platformBooth.js";
import { Trip } from "../models/trips.js";
import { user } from "../models/user.js";
import { verifying_token } from "../models/verifyingToken.js";
import { Wallet } from "../models/wallet.js";
import { workShop } from "../models/workShop.js";
import {
  sendCancellationEmail,
  sendDeleteCommentEmail,
  sendEditEmail,
  sendVerificationEmail,
} from "../utility.js";

const JWT_SECRET = process.env.JWT_SECRET;

export async function meow(req, res, next) {
  return res.status(200).json({ message: "ALAHU AKBAR" });
}

export async function boom(req, res, next) {
  return res.status(200).json({ message: "Boom" });
}

export async function verifyEmail(req, res, next) {
  try {
    const found = await verifying_token.findOne({ token: req.params.token });
    const result = await user.findOneAndUpdate(
      { email: found.email },
      { verified: true }
    );
    await verifying_token.findOneAndDelete({ email: found.email });
    return res.status(200).json({ message: "Account verified successfully!" });
  } catch (err) {
    return res
      .status(200)
      .json({ error: "Verification failed please contact an admin" });
  }
}

export async function cancellationEmail(req, res, next) {
  try {
    const { email } = req.body;
    const result = await sendCancellationEmail(email);
    if (result.success) {
      return res
        .status(200)
        .json({ message: "Cancellation email sent successfully" });
    } else {
      return res
        .status(400)
        .json({ message: "Failed to send cancellation email" });
    }
  } catch (err) {
    next(err);
  }
}

export async function updateEmail(req, res, next) {
  try {
    const { email } = req.body;
    const result = await sendEditEmail(email);
    if (result.success) {
      return res
        .status(200)
        .json({ message: "Update email sent successfully" });
    } else {
      return res.status(400).json({ message: "Failed to send update email" });
    }
  } catch (err) {
    next(err);
  }
}

export async function fetch(req, res, next) {
  try {
    const record = await user.findById(req.params.id);
    console.log(req.params);
    if (!record) {
      res.status(404).json({ message: "No Record Found With That ID." });
    } else {
      res.status(200).json({ message: JSON.stringify(record) });
    }
  } catch (err) {
    next(err);
  }
}

export async function fetchByToken(req, res, next) {
  try {
    const record = await user.findOne({ token: req.params.token });
    console.log(req.params);
    if (!record) {
      res.status(404).json({ message: "No Record Found With That Token." });
    } else {
      res.status(200).json({ user: record });
    }
  } catch (err) {
    next(err);
  }
}

export async function register(req, res, next) {
  try {
    const {
      email,
      password,
      first_name,
      last_name,
      reg_id,
      role,
      company_name,
    } = req.body;

    if (!email.endsWith("guc.edu.eg") && role !== "Vendor") {
      return res.status(403).json({
        message:
          "if you are not a vendor you must register with your GUC email",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await user.create({
      email: email,
      password: hashedPassword,
      reg_id: reg_id,
      first_name: first_name,
      last_name: last_name,
      role: email.endsWith("@student.guc.edu.eg") ? "Student" : role,
      company_name: company_name,
    });
  } catch (db_err) {
    if (db_err.code === 11000) {
      return res
        .status(409)
        .json({ message: "email address already registered" });
    }
    next(db_err);
    return;
  }

  try {
    const { email } = req.body;
    if (!email.endsWith("@guc.edu.eg")) {
      const result = await sendVerificationEmail(email);
      if (result.success) {
        return res.status(200).json({
          message: "registered successfully, verification email sent",
        });
      } else {
        return res.status(400).json(result);
      }
    } else {
      return res.status(200).json({
        message: "registered successfully, await verification email from admin",
      });
    }
  } catch (mail_err) {
    next(mail_err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Find the user by email
    const existingUser = await user.findOne({ email });
    if (!existingUser) {
      return res.status(400).json({ message: "Invalid email/password" });
    }

    if (existingUser.state === "Blocked") {
      return res.status(400).json({ message: "This account is blocked" });
    }

    if (existingUser.verified === "false") {
      return res.status(400).json({ message: "unverified account" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, existingUser.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email/password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: existingUser._id,
        email: existingUser.email,
        role: existingUser.role,
        first_name: existingUser.first_name,
        last_name: existingUser.last_name,
        company_name: existingUser.company_name,
        reg_id: existingUser.reg_id,
      },
      JWT_SECRET,
      { expiresIn: "1d" } // token valid for 1 day
    );

    await user.findOneAndUpdate({ email: email }, { token: token });

    // Send token in response
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: existingUser._id,
        email: existingUser.email,
        role: existingUser.role,
        first_name: existingUser.first_name,
        last_name: existingUser.last_name,
        reg_id: existingUser.reg_id,
        company_name: existingUser.company_name,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    // Just send a success response (client will remove token)
    await user.findOneAndUpdate({ email: req.body.email }, { token: "" });
    res.status(200).json({ message: "Logout successful" });
  } catch (err) {
    next(err);
  }
}

export async function getAllEvents(req, res, next) {
  try {
    const events = {
      bazaars: await Bazaar.find({}),
      //"gym_sessions": await GymSession.find({}),
      platform_booths: await PlatformApplication.find({
        status: "approved",
      }),
      trips: await Trip.find(
        {},
        "-__v -participants.email -participants.password -participants.__v " +
          "-participants.verified -participants.state -participants.token -participants.company_name"
      ),
      workshops: await workShop.find(
        { status: "Published" },
        "-professors.password -__v -attendees.email " +
          "-attendees.password -attendees.__v " +
          "-attendees.verified -attendees.state " +
          "-attendees.token -attendees.company_name"
      ),
      conferences: await conference.find({}),
    };
    return res.status(200).json(events);
  } catch (err) {
    return res.status(500).json(err);
  }
}

export async function joinOrLeaveTrip(req, res, next) {
  const { trip_id, action, user_id } = req.body;
  try {
    if (action === "add") {
      const user_to_add = await user.findById({ _id: user_id });

      // Check if user's role is allowed for this trip
      const trip = await Trip.findById(trip_id);
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }

      if (trip.allowedRoles && trip.allowedRoles.length > 0) {
        if (!trip.allowedRoles.includes(user_to_add.role)) {
          return res.status(403).json({
            error: `This trip is restricted to: ${trip.allowedRoles.join(
              ", "
            )}`,
          });
        }
      }

      await Trip.findByIdAndUpdate(
        { _id: trip_id },
        { $addToSet: { participants: user_to_add } }
      );
      res.status(200).json({ message: "registered for trip successfully" });

      // schedule reminders: 1 day and 1 hour before trip.startTime
      try {
        if (trip && trip.startTime) {
          const start = new Date(trip.startTime);
          const now = new Date();
          const reminderTimes = [
            new Date(start.getTime() - 24 * 60 * 60 * 1000),
            new Date(start.getTime() - 60 * 60 * 1000),
          ];
          const { ScheduledNotification } = await import(
            "../models/scheduledNotification.js"
          );
          for (const deliverAt of reminderTimes) {
            if (deliverAt > now) {
              await ScheduledNotification.create({
                email: user_to_add.email,
                title: `Reminder: ${trip.name}`,
                message: `Reminder: ${
                  trip.name
                } starts at ${start.toLocaleString()}`,
                eventId: String(trip._id),
                deliverAt,
              });
            } else if (start > now) {
              // if reminder time passed but event still in future, send immediate notification
              await notification.findOneAndUpdate(
                { email: user_to_add.email },
                {
                  $push: {
                    notifications: {
                      title: `Reminder: ${trip.name}`,
                      message: `Reminder: ${
                        trip.name
                      } starts at ${start.toLocaleString()}`,
                      read: false,
                      createdAt: new Date(),
                    },
                  },
                },
                { upsert: true, new: true }
              );
            }
          }
        }
      } catch (schedErr) {
        console.error("Failed to schedule trip reminders:", schedErr);
      }
    } else {
      await Trip.findByIdAndUpdate(
        { _id: trip_id },
        { $pull: { participants: { _id: user_id } } }
      );
      res.status(200).json({ message: "unregistered for trip successfully" });
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function joinOrLeaveWorkshop(req, res, next) {
  const { workshop_id, action, user_id } = req.body;
  try {
    if (action === "add") {
      const user_to_add = await user.findById({ _id: user_id });

      // Check if user's role is allowed for this workshop
      const ws = await workShop.findById(workshop_id);
      if (!ws) {
        return res.status(404).json({ error: "Workshop not found" });
      }

      if (ws.allowedRoles && ws.allowedRoles.length > 0) {
        if (!ws.allowedRoles.includes(user_to_add.role)) {
          return res.status(403).json({
            error: `This workshop is restricted to: ${ws.allowedRoles.join(
              ", "
            )}`,
          });
        }
      }

      await workShop.findByIdAndUpdate(
        { _id: workshop_id },
        { $addToSet: { attendees: user_to_add } }
      );
      res.status(200).json({ message: "registered for workshop successfully" });

      // schedule reminders for workshop.startDate (if present)
      try {
        const start =
          ws && (ws.startDate || ws.start_time)
            ? new Date(ws.startDate || ws.start_time)
            : null;
        if (start) {
          const now = new Date();
          const reminderTimes = [
            new Date(start.getTime() - 24 * 60 * 60 * 1000),
            new Date(start.getTime() - 60 * 60 * 1000),
          ];
          const { ScheduledNotification } = await import(
            "../models/scheduledNotification.js"
          );
          for (const deliverAt of reminderTimes) {
            if (deliverAt > now) {
              await ScheduledNotification.create({
                email: user_to_add.email,
                title: `Reminder: ${ws.name}`,
                message: `Reminder: ${
                  ws.name
                } starts at ${start.toLocaleString()}`,
                eventId: String(ws._id),
                deliverAt,
              });
            } else if (start > now) {
              await notification.findOneAndUpdate(
                { email: user_to_add.email },
                {
                  $push: {
                    notifications: {
                      title: `Reminder: ${ws.name}`,
                      message: `Reminder: ${
                        ws.name
                      } starts at ${start.toLocaleString()}`,
                      read: false,
                      createdAt: new Date(),
                    },
                  },
                },
                { upsert: true, new: true }
              );
            }
          }
        }
      } catch (schedErr) {
        console.error("Failed to schedule workshop reminders:", schedErr);
      }
    } else {
      await workShop.findByIdAndUpdate(
        { _id: workshop_id },
        { $pull: { attendees: { _id: user_id } } }
      );
      res
        .status(200)
        .json({ message: "unregistered for workshop successfully" });
    }
    next();
  } catch (err) {
    next(err);
  }
}
export async function joinOrLeaveGymSession(req, res, next) {
  const { gym_session_id, action, user_id } = req.body;
  try {
    if (action === "add") {
      const user_to_add = await user.findById({ _id: user_id });

      // Check if user's role is allowed for this gym session
      const session = await GymSession.findById(gym_session_id);
      if (!session) {
        return res.status(404).json({ error: "Gym session not found" });
      }

      if (session.allowedRoles && session.allowedRoles.length > 0) {
        if (!session.allowedRoles.includes(user_to_add.role)) {
          return res.status(403).json({
            error: `This gym session is restricted to: ${session.allowedRoles.join(
              ", "
            )}`,
          });
        }
      }

      await GymSession.findByIdAndUpdate(
        { _id: gym_session_id },
        { $addToSet: { participants: user_to_add } }
      );
      res
        .status(200)
        .json({ message: "Registered to gym session successfully" });

      // schedule reminders for gym session dateTime
      try {
        const g = await GymSession.findById(gym_session_id).lean();
        const start = g && g.dateTime ? new Date(g.dateTime) : null;
        if (start) {
          const now = new Date();
          const reminderTimes = [
            new Date(start.getTime() - 24 * 60 * 60 * 1000),
            new Date(start.getTime() - 60 * 60 * 1000),
          ];
          const { ScheduledNotification } = await import(
            "../models/scheduledNotification.js"
          );
          for (const deliverAt of reminderTimes) {
            if (deliverAt > now) {
              await ScheduledNotification.create({
                email: user_to_add.email,
                title: `Reminder: ${g.location || "Gym Session"}`,
                message: `Reminder: ${
                  g.location || "Gym Session"
                } starts at ${start.toLocaleString()}`,
                eventId: String(g._id),
                deliverAt,
              });
            } else if (start > now) {
              await notification.findOneAndUpdate(
                { email: user_to_add.email },
                {
                  $push: {
                    notifications: {
                      title: `Reminder: ${g.location || "Gym Session"}`,
                      message: `Reminder: ${
                        g.location || "Gym Session"
                      } starts at ${start.toLocaleString()}`,
                      read: false,
                      createdAt: new Date(),
                    },
                  },
                },
                { upsert: true, new: true }
              );
            }
          }
        }
      } catch (schedErr) {
        console.error("Failed to schedule gym reminders:", schedErr);
      }
    } else {
      await GymSession.findByIdAndUpdate(
        { _id: gym_session_id },
        { $pull: { participants: { _id: user_id } } }
      );
      res
        .status(200)
        .json({ message: "Unregistered from gym session successfully" });
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function viewMyRegisteredEvents(req, res, next) {
  try {
    const matches = {
      trips: await Trip.find(
        { "participants._id": req.body.user_id },
        "-__v -participants.email " +
          "-participants.password -participants.__v " +
          "-participants.verified -participants.state " +
          "-participants.token -participants.company_name"
      ),
      workshops: await workShop.find(
        { "attendees._id": req.body.user_id },
        "-__v -attendees.email " +
          "-attendees.password -attendees.__v " +
          "-attendees.verified -attendees.state -professors.state " +
          "-attendees.token -attendees.company_name -professors.password -professors.reg_id -professors.role " +
          "-professors.token -professors.verified -professors.__v -professors._id"
      ),
    };
    res.status(200).json(matches);
    next();
  } catch (err) {
    next(err);
  }
}

export async function getUserNotifications(req, res, next) {
  try {
    const doc = await notification.findOne({ email: req.body.email });
    const items =
      doc && Array.isArray(doc.notifications)
        ? doc.notifications
            .slice()
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        : [];
    res.status(200).json(items);
  } catch (err) {
    next(err);
  }
}

export async function createNotification(req, res, next) {
  try {
    const {
      emails = [],
      roles = [],
      title,
      message,
      sendToAll = false,
      requesterEmail,
    } = req.body;

    if (!title || !message) {
      return res.status(400).json({ error: "Missing title or message" });
    }

    // Require requesterEmail for authorization
    if (!requesterEmail) {
      return res
        .status(400)
        .json({ error: "Missing requesterEmail for authorization" });
    }

    const requester = await user.findOne({ email: requesterEmail }).lean();
    if (!requester)
      return res.status(403).json({ error: "Requester not found" });

    // Only allow Admins to create notifications
    if (requester.role !== "Admin") {
      return res
        .status(403)
        .json({ error: "Not authorized to create notifications" });
    }

    // Determine recipient emails
    let recipientEmails = new Set();

    if (sendToAll) {
      const allUsers = await user.find({}, "email").lean();
      allUsers.forEach((u) => u.email && recipientEmails.add(u.email));
    }

    if (Array.isArray(emails) && emails.length > 0) {
      emails.forEach((e) => e && recipientEmails.add(e));
    }

    if (Array.isArray(roles) && roles.length > 0) {
      const usersByRole = await user
        .find({ role: { $in: roles } }, "email")
        .lean();
      usersByRole.forEach((u) => u.email && recipientEmails.add(u.email));
    }

    // If no recipients resolved, return error
    if (recipientEmails.size === 0) {
      return res.status(400).json({ error: "No recipients specified" });
    }

    const notifObj = {
      title,
      message,
      read: false,
      createdAt: new Date(),
    };

    // Push notification for each recipient
    const ops = [];
    for (const email of recipientEmails) {
      ops.push(
        notification.findOneAndUpdate(
          { email },
          { $push: { notifications: notifObj } },
          { upsert: true, new: true }
        )
      );
    }

    await Promise.all(ops);

    return res.status(200).json({ message: "Notifications created" });
  } catch (err) {
    console.error("createNotification failed:", err);
    next(err);
  }
}

export async function blockUser(req, res, next) {
  try {
    const records = await user.findByIdAndUpdate(
      { _id: req.body.id },
      {
        state: "Blocked",
      }
    );
  } catch (err) {
    next(err);
  }
}

export async function archiveEvent(req, res, next) {
  const { id, type } = req.body;
  switch (type) {
    case "bazaar":
      await Bazaar.findByIdAndUpdate(id, { archived: true });
      break;
    case "conference":
      await conference.findByIdAndUpdate(id, { archived: true });
      break;
    case "trip":
      await Trip.findByIdAndUpdate(id, { archived: true });
      break;
    case "workshop":
      await workShop.findByIdAndUpdate(id, { archived: true });
      break;
    case "gym session":
      await GymSession.findByIdAndUpdate(id, { archived: true });
      break;
    case "platform booth":
      await PlatformApplication.findByIdAndUpdate(id, { archived: true });
      break;
  }
}

export async function applyLoyaltyProgram(req, res, next) {
  try {
    const { user_id, loyalty_program } = req.body;
    const userRecord = await user.findById(user_id);
    if (!userRecord) {
      return res.status(404).json({ message: "User not found" });
    }
    // mark the submitted loyalty program as pending approval
    const lp = {
      ...loyalty_program,
      status: "Pending",
      submittedAt: new Date(),
    };
    userRecord.loyalty_program.push(lp);
    await userRecord.save();
    // Notify Admins and Events Office users about the pending request
    try {
      const recipients = await user.find({
        role: { $in: ["Admin", "Events Office"] },
      });
      const title = `Loyalty Program Pending: ${
        lp.promo_code || "Loyalty Program"
      }`;
      const vendorName =
        userRecord.company_name ||
        `${userRecord.first_name || ""} ${userRecord.last_name || ""}`.trim() ||
        userRecord.email;
      const message = `${vendorName} has submitted a new promo code request (${lp.promo_code}) offering ${lp.discount_rate}% off. Review and approve to make it active.`;
      for (const r of recipients) {
        await notification.findOneAndUpdate(
          { email: r.email },
          {
            $push: {
              notifications: {
                title,
                message,
                read: false,
                createdAt: new Date(),
              },
            },
          },
          { upsert: true, new: true }
        );
      }
    } catch (notifErr) {
      console.error("Failed to create admin notifications:", notifErr);
    }

    return res
      .status(200)
      .json({ message: "Loyalty program submitted and is pending approval" });
  } catch (error) {
    next(error);
  }
}

export async function approveLoyaltyProgram(req, res, next) {
  try {
    const { user_id, promo_code } = req.body;
    const userRecord = await user.findById(user_id);
    if (!userRecord) return res.status(404).json({ message: "User not found" });

    const idx = (userRecord.loyalty_program || []).findIndex(
      (lp) => lp.promo_code === promo_code || lp._id?.toString() === promo_code
    );
    if (idx === -1)
      return res
        .status(404)
        .json({ message: "Loyalty program entry not found" });

    // mark approved
    userRecord.loyalty_program[idx].status = "Approved";
    userRecord.loyalty_program[idx].approvedAt = new Date();
    await userRecord.save();

    // Notify all students, staff, TAs and professors about the new promo now that it's approved
    try {
      const recipients = await user.find({
        role: { $in: ["Student", "TA", "Professor", "Staff"] },
      });
      const lp = userRecord.loyalty_program[idx];
      const title = `New Promo: ${lp.promo_code || "Loyalty Program"}`;
      const vendorName =
        userRecord.company_name ||
        `${userRecord.first_name || ""} ${userRecord.last_name || ""}`.trim() ||
        userRecord.email;
      const message = `${vendorName} has added a new promo code (${
        lp.promo_code
      }) offering ${lp.discount_rate}% off. Terms: ${
        lp.terms_conditions || "N/A"
      }`;
      for (const r of recipients) {
        await notification.findOneAndUpdate(
          { email: r.email },
          {
            $push: {
              notifications: {
                title,
                message,
                read: false,
                createdAt: new Date(),
              },
            },
          },
          { upsert: true, new: true }
        );
      }
    } catch (notifErr) {
      console.error("Failed to create notifications after approval:", notifErr);
    }

    return res
      .status(200)
      .json({ message: "Loyalty program approved and notifications sent" });
  } catch (err) {
    next(err);
  }
}

export async function rejectLoyaltyProgram(req, res, next) {
  try {
    const { user_id, promo_code, reason } = req.body;
    const userRecord = await user.findById(user_id);
    if (!userRecord) return res.status(404).json({ message: "User not found" });

    const idx = (userRecord.loyalty_program || []).findIndex(
      (lp) => lp.promo_code === promo_code || lp._id?.toString() === promo_code
    );
    if (idx === -1)
      return res
        .status(404)
        .json({ message: "Loyalty program entry not found" });

    // mark rejected
    userRecord.loyalty_program[idx].status = "Rejected";
    userRecord.loyalty_program[idx].rejectedAt = new Date();
    userRecord.loyalty_program[idx].rejectionReason = reason || "";
    await userRecord.save();

    // Notify vendor who submitted the promo about rejection
    try {
      const lp = userRecord.loyalty_program[idx];
      const title = `Loyalty Promo Rejected: ${
        lp.promo_code || "Loyalty Program"
      }`;
      const vendorEmail = userRecord.email;
      const message = `Your promo (${lp.promo_code}) has been rejected. ${
        reason || "Please contact admin for details."
      }`;
      await notification.findOneAndUpdate(
        { email: vendorEmail },
        {
          $push: {
            notifications: {
              title,
              message,
              read: false,
              createdAt: new Date(),
            },
          },
        },
        { upsert: true, new: true }
      );
    } catch (notifErr) {
      console.error("Failed to notify vendor about rejection:", notifErr);
    }

    return res.status(200).json({ message: "Loyalty program rejected" });
  } catch (err) {
    next(err);
  }
}

export async function cancelLoyaltyProgramApplication(req, res, next) {
  try {
    const { user_id } = req.body;
    const userRecord = await user.findById(user_id);
    if (!userRecord) {
      return res.status(404).json({ message: "User not found" });
    }
    userRecord.loyalty_program = [];
    await userRecord.save();
    return res
      .status(200)
      .json({ message: "Loyalty program application cancelled successfully" });
  } catch (error) {
    next(error);
  }
}

export async function rateEvent(req, res, next) {
  const { email, content, event_type, event_id } = req.body;
  // console.log("email: ", email);
  // console.log("id: ", event_id);
  // console.log("type: ", event_type);
  switch (event_type) {
    case "Bazaar": {
      const bazaar = await Bazaar.findById(event_id);
      if (bazaar) {
        await Bazaar.updateOne(
          { _id: event_id },
          {
            $push: {
              ratings: {
                email,
                content,
                event_type,
                event_id,
                created_by: email, // <-- add this
              },
            },
          }
        );
      } else {
        await Bazaar.create({
          _id: event_id,
          ratings: [
            {
              email,
              content,
              event_type,
              event_id,
              created_by: email, // <-- add this
            },
          ],
        });
      }
      break;
    }

    case "Conference": {
      const conf = await conference.findById(event_id);
      if (conf) {
        await conference.updateOne(
          { _id: event_id },
          {
            $push: {
              ratings: {
                email,
                content,
                event_type,
                event_id,
                created_by: email, // <-- add this
              },
            },
          }
        );
      } else {
        await conference.create({
          _id: event_id,
          ratings: [
            {
              email,
              content,
              event_type,
              event_id,
              created_by: email, // <-- add this
            },
          ],
        });
      }
      break;
    }

    case "Trip": {
      const trip = await Trip.findById(event_id);
      if (trip) {
        await Trip.updateOne(
          { _id: event_id },
          {
            $push: {
              ratings: {
                email,
                content,
                event_type,
                event_id,
                created_by: email, // <-- add this
              },
            },
          }
        );
      } else {
        await Trip.create({
          _id: event_id,
          ratings: [
            {
              email,
              content,
              event_type,
              event_id,
              created_by: email, // <-- add this
            },
          ],
        });
      }
      break;
    }

    case "Workshop": {
      const workshop = await workShop.findById(event_id);
      if (workshop) {
        await workShop.updateOne(
          { _id: event_id },
          {
            $push: {
              ratings: {
                email,
                content,
                event_type,
                event_id,
                created_by: email, // <-- add this
              },
            },
          }
        );
      } else {
        await workShop.create({
          _id: event_id,
          ratings: [
            {
              email,
              content,
              event_type,
              event_id,
              created_by: email, // <-- add this
            },
          ],
        });
      }
      break;
    }

    case "Gym Session": {
      const session = await GymSession.findById(event_id);
      if (session) {
        await GymSession.updateOne(
          { _id: event_id },
          {
            $push: {
              ratings: {
                email,
                content,
                event_type,
                event_id,
                created_by: email, // <-- add this
              },
            },
          }
        );
      } else {
        await GymSession.create({
          _id: event_id,
          ratings: [
            {
              email,
              content,
              event_type,
              event_id,
              created_by: email, // <-- add this
            },
          ],
        });
      }
      break;
    }

    case "Platform Booth": {
      const booth = await PlatformApplication.findById(event_id);
      if (booth) {
        await PlatformApplication.updateOne(
          { _id: event_id },
          {
            $push: {
              ratings: {
                email,
                content,
                event_type,
                event_id,
                created_by: email, // <-- add this
              },
            },
          }
        );
      } else {
        await PlatformApplication.create({
          _id: event_id,
          ratings: [
            {
              email,
              content,
              event_type,
              event_id,
              created_by: email, // <-- add this
            },
          ],
        });
      }
      break;
    }
  }
}

export async function addToFavList(req, res, next) {
  try {
    const { email, event_type, event_id } = req.body;

    if (!email || !event_type || !event_id) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Find the user
    const userRecord = await user.findOne({ email });
    if (!userRecord) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if this item already exists in fav_list
    const alreadyFav = userRecord.fav_list.some(
      (item) => item.event_type === event_type && item.event_id === event_id
    );

    if (alreadyFav) {
      return res.status(200).json({ message: "Already in favorites" });
    }

    // Add to fav_list
    await user.updateOne(
      { email },
      {
        $push: {
          fav_list: {
            event_type,
            event_id,
          },
        },
      }
    );

    return res
      .status(200)
      .json({ success: true, message: "Added to favorites" });
  } catch (err) {
    console.error("Error adding to favorites:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function getFavEvents(req, res, next) {
  try {
    const userEmail = req.body.email;
    // 1. Get user
    const userRecord = await user.findOne({ email: userEmail }).lean();
    if (
      !userRecord ||
      !userRecord.fav_list ||
      userRecord.fav_list.length === 0
    ) {
      return [];
    }

    const favItems = userRecord.fav_list;

    // 2. Fetch events for each fav item
    const fetchEvent = async ({ event_type, event_id }) => {
      switch (event_type) {
        case "Bazaar":
          return Bazaar.findById(event_id).lean();
        case "Trip":
          return Trip.findById(event_id).lean();
        case "Workshop":
          return workShop.findById(event_id).lean();
        case "Conference":
          return conference.findById(event_id).lean();
        case "Gym Session":
          return GymSession.findById(event_id).lean();
        case "Platform Booth":
          return PlatformApplication.findById(event_id).lean();
        default:
          return null;
      }
    };

    const events = await Promise.all(favItems.map(fetchEvent));

    // 3. Add event_type to each event and filter out nulls
    const allFavEvents = events
      .filter((e) => e !== null)
      .map((e, i) => ({ ...e, event_type: favItems[i].event_type }));

    return res.status(200).json(allFavEvents);
  } catch (err) {
    console.error("getFavEvents error:", err);
    next(err);
  }
}
export async function postComment(req, res, next) {
  try {
    const { email, content, event_type, event_id } = req.body;

    const comment = {
      created_by: email,
      content,
      event_type,
      event_id,
    };

    let Model;

    switch (event_type) {
      case "Bazaar":
        Model = Bazaar;
        break;
      case "Workshop":
        Model = workShop;
        break;
      case "Trip":
        Model = Trip;
        break;
      case "Conference":
        Model = conference;
        break;
      case "Gym Session":
        Model = GymSession;
        break;
      case "Platform Booth":
        Model = PlatformApplication;
        break;
      default:
        return res.status(400).json({ error: "Invalid event_type" });
    }

    // Update and return the *new comment*
    const updated = await Model.findByIdAndUpdate(
      event_id,
      { $push: { comments: comment } },
      { new: true, projection: { comments: { $slice: -1 } } } // <- return only the new comment
    );

    const createdComment = updated.comments[updated.comments.length - 1];

    return res.json(createdComment); // ✅ Send comment back to frontend
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error posting comment" });
  }
}

export async function viewWallet(req, res, status) {
  const { email } = req.body;
  const wallet = await Wallet.findOne({ owner: email });
  if (!wallet) {
    const new_wallet = await Wallet.create({ owner: email });
    return res.status(200).json({ wallet: new_wallet });
  }
  return res.status(200).json({ wallet: wallet });
}
export async function deleteComment(req, res, next) {
  try {
    const { event_id, type, comment_id, email } = req.body;

    // Pick the correct model
    let Model;
    switch (type) {
      case "Bazaar":
        Model = Bazaar;
        break;
      case "Conference":
        Model = conference;
        break;
      case "Trip":
        Model = Trip;
        break;
      case "Workshop":
        Model = workShop;
        break;
      case "Gym Session":
        Model = GymSession;
        break;
      case "Platform Booth":
        Model = PlatformApplication;
        break;
      default:
        return res.status(400).json({ message: "Invalid event type" });
    }

    // Fetch the event
    const event = await Model.findById(event_id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Check if the comment exists
    const commentExists = event.comments?.some(
      (c) => c._id.toString() === comment_id
    );

    if (!commentExists) {
      return res.status(404).json({ message: "Comment not found in event" });
    }

    // Remove the comment
    await Model.findByIdAndUpdate(
      event_id,
      { $pull: { comments: { _id: comment_id } } },
      { new: true }
    );

    await sendDeleteCommentEmail(email);

    return res.status(200).json({ message: "Comment removed successfully" });
  } catch (err) {
    next(err);
  }
}

export async function setRestriction(req, res, next) {
  try {
    const { event_type, id, roles } = req.body;

    if (!event_type || !id || !roles) {
      return res.status(400).json({ message: "Missing parameters" });
    }

    switch (event_type) {
      case "Bazaar": {
        const bazaar = await Bazaar.findById(id);

        if (bazaar) {
          await Bazaar.updateOne(
            { _id: id },
            { $set: { allowedRoles: roles } }
          );
        } else {
          await Bazaar.create({
            _id: id,
            allowedRoles: roles,
          });
        }
        break;
      }

      case "Conference": {
        const conf = await conference.findById(id);

        if (conf) {
          await conference.updateOne(
            { _id: id },
            { $set: { allowedRoles: roles } }
          );
        } else {
          await conference.create({
            _id: id,
            allowedRoles: roles,
          });
        }
        break;
      }

      case "Trip": {
        const trip = await Trip.findById(id);

        if (trip) {
          await Trip.updateOne({ _id: id }, { $set: { allowedRoles: roles } });
        } else {
          await Trip.create({
            _id: id,
            allowedRoles: roles,
          });
        }
        break;
      }

      case "Workshop": {
        const workshop = await workShop.findById(id);

        if (workshop) {
          await workShop.updateOne(
            { _id: id },
            { $set: { allowedRoles: roles } }
          );
        } else {
          await workShop.create({
            _id: id,
            allowedRoles: roles,
          });
        }
        break;
      }

      case "Gym Session": {
        const session = await GymSession.findById(id);

        if (session) {
          await GymSession.updateOne(
            { _id: id },
            { $set: { allowedRoles: roles } }
          );
        } else {
          await GymSession.create({
            _id: id,
            allowedRoles: roles,
          });
        }
        break;
      }

      case "Platform Booth": {
        const booth = await PlatformApplication.findById(id);

        if (booth) {
          await PlatformApplication.updateOne(
            { _id: id },
            { $set: { allowedRoles: roles } }
          );
        } else {
          await PlatformApplication.create({
            _id: id,
            allowedRoles: roles,
          });
        }
        break;
      }

      default: {
        return res.status(400).json({ message: "Invalid event_type" });
      }
    }

    res.status(200).json({
      message: "Restriction updated successfully",
      roles,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", err });
  }
}
