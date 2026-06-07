'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class NotificationV2 extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  NotificationV2.init({
    type: DataTypes.STRING,
    title: DataTypes.STRING,
    content: DataTypes.JSON,
    target_type:DataTypes.STRING,
    target_role: DataTypes.STRING,
    target_owner: DataTypes.INTEGER,
    target_branch: DataTypes.INTEGER,
    target_school: DataTypes.INTEGER,
    target_class: DataTypes.INTEGER,
    target_section: DataTypes.INTEGER,
    target_user: DataTypes.INTEGER,
    metadata: DataTypes.JSON
  }, {
    sequelize,
    modelName: 'NotificationV2',
  });
  return NotificationV2;
};