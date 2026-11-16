
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import Message from "../models/Message.js";

const allowedStatuses = ["new", "read", "replied", "archived"];

// Escape special regex characters
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Escape HTML to prevent HTML injection
const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

// Validate email address
const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Create email transporter
const createEmailTransporter = () => {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASS,
  } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error("Email service is not configured.");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 465,
    secure: SMTP_SECURE === "true",
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
};

// PUBLIC: Submit a contact message
export const createMessage = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and message are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    const newMessage = await Message.create({
      user: req.user?._id || null,
      name: name.trim(),
      email: normalizedEmail,
      phone: typeof phone === "string" ? phone.trim() : "",
      subject:
        typeof subject === "string" && subject.trim()
          ? subject.trim()
          : "General Inquiry",
      message: message.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Your message has been sent successfully.",
      data: newMessage,
    });
  } catch (error) {
    console.error("Create message error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send your message.",
    });
  }
};

// USER: Get messages belonging to the logged-in user
export const getMyMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      user: req.user._id,
    })
      .select(
        "name email phone subject message status replies createdAt updatedAt"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Get user messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your messages.",
    });
  }
};

// ADMIN: Get all messages
export const getAllMessages = async (req, res) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const status =
      typeof req.query.status === "string"
        ? req.query.status
        : "";

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message status filter.",
      });
    }

    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (search) {
      const searchTerm = escapeRegex(search);

      filter.$or = [
        { name: { $regex: searchTerm, $options: "i" } },
        { email: { $regex: searchTerm, $options: "i" } },
        { subject: { $regex: searchTerm, $options: "i" } },
        { message: { $regex: searchTerm, $options: "i" } },
      ];
    }

    const messages = await Message.find(filter).sort({
      createdAt: -1,
    });

    const [
      total,
      newMessages,
      readMessages,
      repliedMessages,
      archivedMessages,
    ] = await Promise.all([
      Message.countDocuments(),
      Message.countDocuments({ status: "new" }),
      Message.countDocuments({ status: "read" }),
      Message.countDocuments({ status: "replied" }),
      Message.countDocuments({ status: "archived" }),
    ]);

    return res.status(200).json({
      success: true,
      count: messages.length,
      stats: {
        total,
        new: newMessages,
        read: readMessages,
        replied: repliedMessages,
        archived: archivedMessages,
      },
      messages,
    });
  } catch (error) {
    console.error("Get messages error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch messages.",
    });
  }
};

// ADMIN: Get one message
export const getMessageById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
    }

    const message = await Message.findById(id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found.",
      });
    }

    if (message.status === "new") {
      message.status = "read";
      await message.save();
    }

    return res.status(200).json({
      success: true,
      message,
    });
  } catch (error) {
    console.error("Get message error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch message.",
    });
  }
};

// ADMIN: Send email reply and save reply history
export const replyToMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
    }

    if (typeof reply !== "string" || !reply.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a reply before sending.",
      });
    }

    const message = await Message.findById(id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found.",
      });
    }

    let transporter;

    try {
      transporter = createEmailTransporter();
    } catch (error) {
      console.error("Email configuration error:", error.message);

      return res.status(503).json({
        success: false,
        message:
          "Email service is not configured. Please configure SMTP settings.",
      });
    }

    const senderEmail =
      process.env.SMTP_FROM || process.env.SMTP_USER;

    const replyText = reply.trim();

    try {
      await transporter.sendMail({
        from: `"BONETECH" <${senderEmail}>`,
        to: message.email,
        replyTo: senderEmail,
        subject: `Re: ${message.subject || "Your BONETECH enquiry"}`,
        text: `Hello ${message.name},

${replyText}

Regards,
BONETECH
${senderEmail}`,
        html: `
          <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1e293b;max-width:600px;margin:auto">
            <h2 style="color:#2563eb">BONETECH</h2>
            <p>Hello ${escapeHtml(message.name)},</p>
            <p>${escapeHtml(replyText).replace(/\n/g, "<br>")}</p>
            <p>Regards,<br><strong>BONETECH</strong></p>
            <hr style="border:0;border-top:1px solid #e2e8f0;margin:24px 0">
            <small style="color:#64748b">Innovate • Develop • Transform</small>
          </div>
        `,
      });
    } catch (error) {
      console.error("Send reply email error:", error);

      return res.status(502).json({
        success: false,
        message:
          "The email could not be sent. Please check your email configuration and try again.",
      });
    }

    message.replies.push({
      message: replyText,
      sentAt: new Date(),
      sentBy: req.user?._id,
    });

    message.status = "replied";

    await message.save();

    return res.status(200).json({
      success: true,
      message: "Reply sent successfully.",
      data: message,
    });
  } catch (error) {
    console.error("Reply to message error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process your reply.",
    });
  }
};

// ADMIN: Update message status and notes
export const updateMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
    }

    if (
      status !== undefined &&
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid message status.",
      });
    }

    if (
      adminNotes !== undefined &&
      typeof adminNotes !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Admin notes must be valid text.",
      });
    }

    if (status === undefined && adminNotes === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide a status or admin notes to update.",
      });
    }

    const message = await Message.findById(id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found.",
      });
    }

    if (status !== undefined) {
      message.status = status;
    }

    if (adminNotes !== undefined) {
      message.adminNotes = adminNotes.trim();
    }

    await message.save();

    return res.status(200).json({
      success: true,
      message: "Message updated successfully.",
      data: message,
    });
  } catch (error) {
    console.error("Update message error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update message.",
    });
  }
};

// ADMIN: Delete message
export const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID.",
      });
    }

    const message = await Message.findByIdAndDelete(id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Message deleted successfully.",
    });
  } catch (error) {
    console.error("Delete message error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete message.",
    });
  }
};
