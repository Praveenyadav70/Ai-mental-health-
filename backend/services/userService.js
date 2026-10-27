/**
 * ============================================================================
 * MEDIRESQ - Health & Emergency Cloud Platform
 * Service: User Service (Authentication, Profiles, Role Management)
 * ============================================================================
 */

const { dbStore } = require('../data/seedData');
const User = require('../models/User');
const { firebaseRestSet } = require('../config/db');

class UserService {
  static getAllUsers() {
    return dbStore.users.map(u => {
      const { password, ...safe } = u;
      return safe;
    });
  }

  static getUserById(id) {
    const user = dbStore.users.find(u => u.id === id);
    if (!user) return null;
    const { password, ...safe } = user;
    return safe;
  }

  static getUserByEmail(email) {
    return dbStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  static getDoctors() {
    return dbStore.users.filter(u => u.role === 'doctor');
  }

  static getDrivers() {
    return dbStore.users.filter(u => u.role === 'driver');
  }

  static createUser(userData) {
    const newUser = new User(userData);
    dbStore.users.push(newUser);
    firebaseRestSet(`users/${newUser.id}`, newUser).catch(() => {});
    return newUser.toJSON();
  }

  static updateUser(id, updateData) {
    const index = dbStore.users.findIndex(u => u.id === id);
    if (index === -1) return null;
    dbStore.users[index] = { ...dbStore.users[index], ...updateData };
    firebaseRestSet(`users/${id}`, dbStore.users[index]).catch(() => {});
    const { password, ...safe } = dbStore.users[index];
    return safe;
  }
}

module.exports = UserService;
