const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// In-memory user storage (for demo purposes)
// In production, use a proper database like MongoDB, PostgreSQL, etc.
class UserManager {
  constructor() {
    this.users = new Map();
    this.nextUserId = 1;
  }

  // Create a new user
  async createUser(email, username, password) {
    try {
      // Check if user already exists
      if (this.findUserByEmail(email)) {
        throw new Error('User with this email already exists');
      }

      if (this.findUserByUsername(username)) {
        throw new Error('Username already taken');
      }

      // Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // Create user object
      const user = {
        id: this.nextUserId++,
        email: email.toLowerCase().trim(),
        username: username.trim(),
        password: hashedPassword,
        createdAt: new Date().toISOString(),
        lastLogin: null
      };

      // Store user
      this.users.set(user.id, user);

      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      throw error;
    }
  }

  // Authenticate user
  async authenticateUser(email, password) {
    try {
      const user = this.findUserByEmail(email);
      
      if (!user) {
        throw new Error('Invalid credentials');
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password);
      
      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }

      // Update last login
      user.lastLogin = new Date().toISOString();

      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      throw error;
    }
  }

  // Generate JWT token
  generateToken(user) {
    const payload = {
      userId: user.id,
      email: user.email,
      username: user.username
    };

    return jwt.sign(
      payload, 
      process.env.JWT_SECRET || 'fallback_secret',
      { 
        expiresIn: process.env.JWT_EXPIRES_IN || '24h',
        issuer: 'nvidia-chatbot-api',
        audience: 'nvidia-chatbot-frontend'
      }
    );
  }

  // Find user by email
  findUserByEmail(email) {
    const normalizedEmail = email.toLowerCase().trim();
    return Array.from(this.users.values()).find(user => user.email === normalizedEmail);
  }

  // Find user by username
  findUserByUsername(username) {
    const normalizedUsername = username.trim();
    return Array.from(this.users.values()).find(user => user.username === normalizedUsername);
  }

  // Find user by ID
  findUserById(id) {
    return this.users.get(id);
  }

  // Get all users (for testing/admin purposes)
  getAllUsers() {
    return Array.from(this.users.values()).map(user => {
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }

  // Delete user (for testing purposes)
  deleteUser(id) {
    return this.users.delete(id);
  }

  // Clear all users (for testing purposes)
  clearAllUsers() {
    this.users.clear();
    this.nextUserId = 1;
  }

  // Get user count
  getUserCount() {
    return this.users.size;
  }
}

// Create singleton instance
const userManager = new UserManager();

module.exports = userManager;
