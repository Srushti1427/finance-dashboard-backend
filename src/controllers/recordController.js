const Record = require("../models/Record");
const User = require("../models/User");
const { fn, col, Op } = require("sequelize");
const validation = require("../utils/validation");
const { ApiError } = require("../utils/errors");

/**
 * Create a new financial record
 * POST /api/records
 */
exports.createRecord = async (req, res, next) => {
  try {
    const { amount, type, category, date, note } = req.body;

    // Validate input
    if (!amount || !type || !category) {
      throw new ApiError(400, "Missing required fields: amount, type, category");
    }

    if (!validation.isValidAmount(amount)) {
      throw new ApiError(400, "Amount must be a positive number");
    }

    if (!validation.isValidType(type)) {
      throw new ApiError(400, "Type must be either 'income' or 'expense'");
    }

    if (!validation.isValidCategory(category)) {
      throw new ApiError(400, "Category must be a non-empty string");
    }

    if (date && !validation.isValidDate(date)) {
      throw new ApiError(400, "Invalid date format");
    }

    // Create record
    const record = await Record.create({
      amount,
      type,
      category,
      date: date || new Date(),
      note: note || null,
      createdBy: req.user.id
    });

    const populatedRecord = await Record.findByPk(record.id, {
      include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }]
    });

    res.status(201).json({
      success: true,
      message: "Record created successfully",
      data: populatedRecord,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get all records with filtering and pagination
 * GET /api/records
 */
exports.getRecords = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, type, category, startDate, endDate, search } = req.query;

    // Validate pagination
    if (!validation.isValidPagination(page, limit)) {
      throw new ApiError(400, "Invalid pagination parameters (page and limit required, limit max 100)");
    }

    const offset = (page - 1) * limit;
    const where = { deletedAt: null };

    // Build filter conditions based on role
    if (req.user.role === 'viewer') {
      // Viewers can only see their own records
      where.createdBy = req.user.id;
    } else if (req.user.role === 'analyst') {
      // Analysts can see all records
      // No additional restriction
    }

    // Apply optional filters
    if (type && validation.isValidType(type)) {
      where.type = type;
    }

    if (category) {
      where.category = category;
    }

    // Date range filter
    const dateFilter = {};
    if (startDate) {
      if (!validation.isValidDate(startDate)) {
        throw new ApiError(400, "Invalid startDate format");
      }
      dateFilter[Op.gte] = new Date(startDate);
    }

    if (endDate) {
      if (!validation.isValidDate(endDate)) {
        throw new ApiError(400, "Invalid endDate format");
      }
      dateFilter[Op.lte] = new Date(endDate);
    }

    if (Object.keys(dateFilter).length > 0) {
      where.date = dateFilter;
    }

    if (search) {
      where.category = {
        [Op.iLike]: `%${search}%`
      };
    }

    const { count, rows } = await Record.findAndCountAll({
      where,
      include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['date', 'DESC']],
      distinct: true
    });

    res.status(200).json({
      success: true,
      message: "Records retrieved successfully",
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
 * Get a specific record by ID
 * GET /api/records/:id
 */
exports.getRecordById = async (req, res, next) => {
  try {
    const record = await Record.findByPk(req.params.id, {
      include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }]
    });

    if (!record || record.deletedAt) {
      throw new ApiError(404, "Record not found");
    }

    // Check access control
    if (req.user.role === 'viewer' && record.createdBy !== req.user.id) {
      throw new ApiError(403, "You do not have permission to view this record");
    }

    res.status(200).json({
      success: true,
      data: record,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update a financial record
 * PUT /api/records/:id
 */
exports.updateRecord = async (req, res, next) => {
  try {
    const record = await Record.findByPk(req.params.id);

    if (!record || record.deletedAt) {
      throw new ApiError(404, "Record not found");
    }

    // Check access control - only owner or admin can update
    if (req.user.role === 'viewer' && record.createdBy !== req.user.id) {
      throw new ApiError(403, "You do not have permission to update this record");
    }

    const { amount, type, category, date, note } = req.body;

    // Validate updates
    if (amount !== undefined && !validation.isValidAmount(amount)) {
      throw new ApiError(400, "Amount must be a positive number");
    }

    if (type !== undefined && !validation.isValidType(type)) {
      throw new ApiError(400, "Type must be either 'income' or 'expense'");
    }

    if (category !== undefined && !validation.isValidCategory(category)) {
      throw new ApiError(400, "Category must be a non-empty string");
    }

    if (date !== undefined && !validation.isValidDate(date)) {
      throw new ApiError(400, "Invalid date format");
    }

    // Update record
    await record.update({
      ...(amount !== undefined && { amount }),
      ...(type !== undefined && { type }),
      ...(category !== undefined && { category }),
      ...(date !== undefined && { date }),
      ...(note !== undefined && { note })
    });

    const updatedRecord = await Record.findByPk(record.id, {
      include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }]
    });

    res.status(200).json({
      success: true,
      message: "Record updated successfully",
      data: updatedRecord,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Soft delete a record
 * DELETE /api/records/:id
 */
exports.deleteRecord = async (req, res, next) => {
  try {
    const record = await Record.findByPk(req.params.id);

    if (!record || record.deletedAt) {
      throw new ApiError(404, "Record not found");
    }

    // Check access control
    if (req.user.role === 'viewer' && record.createdBy !== req.user.id) {
      throw new ApiError(403, "You do not have permission to delete this record");
    }

    // Soft delete
    await record.update({ deletedAt: new Date() });

    res.status(200).json({
      success: true,
      message: "Record deleted successfully",
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get dashboard summary for current user
 * GET /api/records/summary/dashboard
 */
exports.getDashboardSummary = async (req, res, next) => {
  try {
    const where = { deletedAt: null };

    // Viewers see only their data
    if (req.user.role === 'viewer') {
      where.createdBy = req.user.id;
    }

    // Calculate totals
    const income = await Record.sum("amount", {
      where: { ...where, type: "income" }
    });

    const expense = await Record.sum("amount", {
      where: { ...where, type: "expense" }
    });

    const netBalance = (income || 0) - (expense || 0);

    // Get category breakdown
    const categoryBreakdown = await Record.findAll({
      attributes: [
        "category",
        "type",
        [fn("SUM", col("amount")), "total"],
        [fn("COUNT", col("id")), "count"]
      ],
      where,
      group: ["category", "type"],
      raw: true,
      order: [[fn("SUM", col("amount")), "DESC"]]
    });

    // Get recent transactions
    const recentTransactions = await Record.findAll({
      where,
      include: [{ model: User, as: 'creator', attributes: ['id', 'name'] }],
      order: [['date', 'DESC']],
      limit: 10
    });

    // Get monthly trends
    const monthlyTrends = await Record.findAll({
      attributes: [
        [fn("DATE_TRUNC", col("date")), "month"],
        "type",
        [fn("SUM", col("amount")), "total"]
      ],
      where,
      group: [fn("DATE_TRUNC", col("date")), "type"],
      raw: true,
      order: [[fn("DATE_TRUNC", col("date")), "DESC"]],
      limit: 12
    });

    res.status(200).json({
      success: true,
      message: "Dashboard summary retrieved successfully",
      data: {
        totalIncome: parseFloat(income) || 0,
        totalExpense: parseFloat(expense) || 0,
        netBalance: parseFloat(netBalance) || 0,
        categoryBreakdown,
        recentTransactions,
        monthlyTrends
      },
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get comprehensive summary by date range
 * GET /api/records/summary/range
 */
exports.getSummaryByDateRange = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const where = { deletedAt: null };

    // Viewers see only their data
    if (req.user.role === 'viewer') {
      where.createdBy = req.user.id;
    }

    // Validate dates
    if (!startDate || !endDate) {
      throw new ApiError(400, "startDate and endDate are required");
    }

    if (!validation.isValidDate(startDate) || !validation.isValidDate(endDate)) {
      throw new ApiError(400, "Invalid date format");
    }

    where.date = {
      [Op.between]: [new Date(startDate), new Date(endDate)]
    };

    const income = await Record.sum("amount", {
      where: { ...where, type: "income" }
    });

    const expense = await Record.sum("amount", {
      where: { ...where, type: "expense" }
    });

    const count = await Record.count({ where });

    const categoryBreakdown = await Record.findAll({
      attributes: [
        "category",
        [fn("SUM", col("amount")), "total"]
      ],
      where: { ...where },
      group: ["category"]
    });

    res.status(200).json({
      success: true,
      message: "Summary retrieved successfully",
      data: {
        period: { startDate, endDate },
        totalIncome: parseFloat(income) || 0,
        totalExpense: parseFloat(expense) || 0,
        netBalance: (parseFloat(income) || 0) - (parseFloat(expense) || 0),
        recordCount: count,
        categoryBreakdown
      },
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    next(err);
  }
};