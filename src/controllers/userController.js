const User = require("../models/User");
const { ApiError } = require("../utils/errors");
const validation = require("../utils/validation");

/**
 * Get all users (admin only)
 * GET /api/users
 */
exports.getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, isActive } = req.query;

    // Validate pagination
    if (!validation.isValidPagination(page, limit)) {
      throw new ApiError(400, "Invalid pagination parameters");
    }

    const offset = (page - 1) * limit;
    const where = { deletedAt: null };

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password', 'deletedAt'] },
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      },
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get user by ID
 * GET /api/users/:id
 */
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password', 'deletedAt'] }
    });

    if (!user || user.deletedAt) {
      throw new ApiError(404, "User not found");
    }

    res.status(200).json({
      success: true,
      data: user,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new user (admin only)
 * POST /api/users
 */
exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate input
    if (!name || !email || !password || !role) {
      throw new ApiError(400, "Missing required fields: name, email, password, role");
    }

    if (!validation.isValidName(name)) {
      throw new ApiError(400, "Invalid name format");
    }

    if (!validation.isValidEmail(email)) {
      throw new ApiError(400, "Invalid email format");
    }

    if (!validation.isValidPassword(password)) {
      throw new ApiError(400, "Password must be at least 6 characters long");
    }

    if (!validation.isValidRole(role)) {
      throw new ApiError(400, "Invalid role. Must be one of: viewer, analyst, admin");
    }

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser && !existingUser.deletedAt) {
      throw new ApiError(409, "Email already registered");
    }

    // Hash password
    const bcrypt = require("bcryptjs");
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role
    });

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive
      },
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update user (admin only)
 * PUT /api/users/:id
 */
exports.updateUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user || user.deletedAt) {
      throw new ApiError(404, "User not found");
    }

    const { name, email, role, isActive } = req.body;

    // Validate updates
    if (name !== undefined && !validation.isValidName(name)) {
      throw new ApiError(400, "Invalid name format");
    }

    if (email !== undefined && !validation.isValidEmail(email)) {
      throw new ApiError(400, "Invalid email format");
    }

    if (role !== undefined && !validation.isValidRole(role)) {
      throw new ApiError(400, "Invalid role");
    }

    // Check if new email is unique
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser && !existingUser.deletedAt) {
        throw new ApiError(409, "Email already in use");
      }
    }

    // Update user
    await user.update({
      ...(name && { name }),
      ...(email && { email }),
      ...(role && { role }),
      ...(isActive !== undefined && { isActive })
    });

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive
      },
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Soft delete user (admin only)
 * DELETE /api/users/:id
 */
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user || user.deletedAt) {
      throw new ApiError(404, "User not found");
    }

    // Soft delete
    await user.update({ deletedAt: new Date() });

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Change user password
 * PUT /api/users/:id/password
 */
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.params.id;

    // Verify that user is changing their own password or is admin
    if (req.user.id !== parseInt(userId) && req.user.role !== 'admin') {
      throw new ApiError(403, "You can only change your own password");
    }

    if (!currentPassword || !newPassword) {
      throw new ApiError(400, "Current password and new password are required");
    }

    if (!validation.isValidPassword(newPassword)) {
      throw new ApiError(400, "New password must be at least 6 characters long");
    }

    const user = await User.findByPk(userId);

    if (!user || user.deletedAt) {
      throw new ApiError(404, "User not found");
    }

    // Verify current password
    const bcrypt = require("bcryptjs");
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
      throw new ApiError(400, "Current password is incorrect");
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await user.update({ password: hashedPassword });

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};
