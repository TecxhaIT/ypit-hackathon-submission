'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AuthSession extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  AuthSession.init({
    ip: DataTypes.STRING,
    status: DataTypes.STRING,
    device: DataTypes.STRING,
    user_id: DataTypes.INTEGER,
    location: DataTypes.STRING,
    isRevoked: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'AuthSession',
  });
  return AuthSession;
};