/**
 * Input validation utilities
 * Provides validation functions for common data types and patterns
 */

const validation = {
  /**
   * Validate email format
   */
  isValidEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Validate password strength (minimum 6 characters)
   */
  isValidPassword: (password) => {
    return password && password.length >= 6;
  },

  /**
   * Validate name (non-empty string)
   */
  isValidName: (name) => {
    return name && typeof name === 'string' && name.trim().length > 0;
  },

  /**
   * Validate amount (must be positive number)
   */
  isValidAmount: (amount) => {
    return !isNaN(amount) && Number(amount) > 0;
  },

  /**
   * Validate transaction type
   */
  isValidType: (type) => {
    return ['income', 'expense'].includes(type);
  },

  /**
   * Validate category (non-empty string)
   */
  isValidCategory: (category) => {
    return category && typeof category === 'string' && category.trim().length > 0;
  },

  /**
   * Validate date format
   */
  isValidDate: (date) => {
    if (!date) return false;
    const parsedDate = new Date(date);
    return !isNaN(parsedDate.getTime());
  },

  /**
   * Validate pagination parameters
   */
  isValidPagination: (page, limit) => {
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    return pageNum > 0 && limitNum > 0 && limitNum <= 100;
  },

  /**
   * Validate user role
   */
  isValidRole: (role) => {
    return ['viewer', 'analyst', 'admin'].includes(role);
  }
};

module.exports = validation;
