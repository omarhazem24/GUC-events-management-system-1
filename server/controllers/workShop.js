import mongoose from "mongoose";
import { notification } from "../models/notifications.js";
import { user } from "../models/user.js";
import { workShop } from "../models/workShop.js";
import { createCanvas, loadImage } from 'canvas';
import { sendCertificateEmail } from "../utility.js";
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function createWorkShop(req, res, next) {
  try {
    const professors = req.body.professors;

    if (!professors || professors.length === 0) {
      return res
        .status(400)
        .json({ message: "At least one professor is required." });
    }

    const emails = professors.map((p) => p.email);
    const validProfessors = await user.find({
      email: { $in: emails },
      role: "Professor",
    });

    if (validProfessors.length !== professors.length) {
      return res.status(403).json({
        message: "Workshop creation rejected: all creators must be Professors.",
      });
    }

    const obj = await workShop.create({
      ...req.body,
      status: "Pending",
    });

    const eventOffices = await user.find({
      role: "Events Office",
    });

    console.log(eventOffices);

    for (const office of eventOffices) {
      await notification.findOneAndUpdate(
        { email: office.email },
        {
          $push: {
            notifications: {
              title: "WorkShop Created",
              message: `Professor ${obj.createdBy} has created a new workshop (${obj.name}).`,
              read: false,
              createdAt: new Date(),
            },
          },
        },
        { upsert: true, new: true }
      );
    }

    res.status(201).json({
      message:
        "Workshop created successfully and is pending Events Office approval.",
      workShop: obj,
    });
  } catch (err) {
    next(err);
  }
}

export async function getWorkShop(req, res, next) {
  try {
    const obj = await workShop.findById(req.params.id);
    if (!obj) return res.status(404).json({ message: "Workshop not found" });
    res.status(200).json({ workShop: obj });
  } catch (err) {
    next(err);
  }
}

export async function deleteWorkshop(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid workshop ID" });
    }

    const obj = await workShop.findByIdAndDelete(id);

    if (!obj) {
      return res.status(404).json({ error: "No such workshop found" });
    }

    res.status(200).json({
      message: "Workshop deleted successfully",
      deletedWorkshop: obj,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateWorkShop(req, res, next) {
  try {
    const { id } = req.params;
    const obj = await workShop.findOneAndUpdate({ _id: id }, req.body, {
      new: true,
    });
    if (!obj) return res.status(404).json({ message: "Workshop not found" });
    res.status(200).json({ workShop: obj });
  } catch (err) {
    next(err);
  }
}

export async function getAllProfessors(req, res, next) {
  try {
    const records = await user.find({ role: "Professor" });
    return res.status(200).json({ professors: records });
  } catch (err) {
    next(err);
  }
}

export async function getProfessorWorkShops(req, res, next) {
  try {
    const records = await workShop.find({ createdBy: req.body.email });
    console.log(records);
    res.status(201).json({ workShop: records });
  } catch (err) {
    next(err);
  }
}

export async function getAllWorkshops(req, res, next) {
  try {
    const records = await workShop.find();
    // console.log(records);
    res.status(200).json({ workShops: records });
  } catch (err) {
    next(err);
  }
}

export async function acceptWorkshop(req, res, next) {
  try {
    const records = await workShop.findByIdAndUpdate(req.params.id, {
      status: "Published",
    });

    await notification.findOneAndUpdate(
      { email: records.createdBy },
      {
        $push: {
          notifications: {
            title: "WorkShop Accepted",
            message: `The WorkShop you have created (${records.name}) has been accepted`,
            read: false,
            createdAt: new Date(),
          },
        },
      },
      { upsert: true, new: true }
    );

    // Notify all students/staff/TAs/professors/events office about published workshop
    try {
      const recipients = await user.find({ role: { $in: ["Student", "Staff", "TA", "Professor", "Events Office"] } }).lean();
      const title = `New Workshop: ${records.name || 'Workshop'}`;
      const message = `A new workshop (${records.name || 'Workshop'}) is now published. Check it out.`;
      for (const r of recipients) {
        await notification.findOneAndUpdate(
          { email: r.email },
          { $push: { notifications: { title, message, read: false, createdAt: new Date() } } },
          { upsert: true, new: true }
        );
      }
    } catch (notifErr) {
      console.error('Failed to send published workshop notifications:', notifErr);
    }

    // console.log(records);
    res.status(200).json({ workShops: records });
  } catch (err) {
    next(err);
  }
}

export async function rejectWorkshop(req, res, next) {
  try {
    const records = await workShop.findByIdAndUpdate(req.params.id, {
      status: "Rejected",
    });

    await notification.findOneAndUpdate(
      { email: records.createdBy },
      {
        $push: {
          notifications: {
            title: "WorkShop Rejected",
            message: `The WorkShop you have created (${records.name}) has been Rejected`,
            read: false,
            createdAt: new Date(),
          },
        },
      },
      { upsert: true, new: true }
    );
    // console.log(records);
    res.status(200).json({ workShops: records });
  } catch (err) {
    next(err);
  }
}

export async function requestWorkshopEdits(req, res, next) {
  try {
    const updateData = {
      status: "Needs Edits",
      editRequest: req.body.editRequest,
    };
    
    // If allowedRoles is provided, update it
    if (req.body.allowedRoles) {
      updateData.allowedRoles = req.body.allowedRoles;
    }
    
    const records = await workShop.findByIdAndUpdate(req.params.id, updateData, { new: true });
    
    // Notify the creator about the edit request
    await notification.findOneAndUpdate(
      { email: records.createdBy },
      {
        $push: {
          notifications: {
            title: "Workshop Needs Edits",
            message: `The workshop you created (${records.name}) requires edits. Reason: ${req.body.editRequest || 'Please review'}`,
            read: false,
            createdAt: new Date(),
          },
        },
      },
      { upsert: true, new: true }
    );
    
    res.status(200).json({ workShops: records });
  } catch (err) {
    next(err);
  }
}

export async function sendCompletionCertificates(req, res, next){
  const { name, participants, created_by } = req.body;

  // Now build a safe absolute path
  const imagePath = path.join(__dirname, '../assets/Certificate Template.png');

  const template = await loadImage(imagePath);

  for (const participant of participants) {
			// Create image in memory
			const canvas = createCanvas(template.width, template.height);
			const ctx = canvas.getContext('2d');

			ctx.drawImage(template, 0, 0);

      ctx.font = '100px Arial';
			ctx.fillStyle = '#000';

      ctx.fillText(name, 600, 525);

			ctx.font = '90px Arial';
			ctx.fillStyle = '#000';

			ctx.fillText(participant.first_name + " " + participant.last_name, 950, 700);

			ctx.font = '80px Arial';
			ctx.fillStyle = '#000';

      ctx.fillText(created_by, 975, 1200);

			// Convert image to buffer (in memory)
			const buffer = canvas.toBuffer('image/png');

      sendCertificateEmail(participant.email, buffer);
  }

  return res.status(200).json({ message: "Successfully sent certificates to attendees" });

}
