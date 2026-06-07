'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class notification_map extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.notifications,{foreignKey:'notification_id'})
    }
  }
  notification_map.init({
    user_type: DataTypes.STRING,
    user_id: DataTypes.INTEGER,
    notification_id: DataTypes.INTEGER,
    isRead: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'notification_map',
    tableName: "notification_maps"

  });
  return notification_map;
};