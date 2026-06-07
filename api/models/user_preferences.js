'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class user_preferences extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.users,{foreignKey:'user_id'})
    }
  }
  user_preferences.init({
    user_id: DataTypes.INTEGER,
    preference: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'user_preferences',
    tableName: 'user_preferences'
  });
  return user_preferences;
};