'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class notifications extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  notifications.init({
    title: DataTypes.STRING,
    content: DataTypes.STRING,
    icon: DataTypes.STRING,
    image: DataTypes.STRING,
    url:DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'notifications',
    tableName: "notifications"

  });
  return notifications;
};