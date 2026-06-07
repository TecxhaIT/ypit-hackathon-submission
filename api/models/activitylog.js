'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class activityLog extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.users,{foreignKey:'user_id'})
      this.belongsTo(models.SchoolOwner,{foreignKey:'owner_id'})
    }
  }
  activityLog.init({
    user_id: DataTypes.INTEGER, // The person who did the action
    owner_id: DataTypes.INTEGER, // The "Tenant" ID (Who owns this school data?)
    branch_id:DataTypes.INTEGER,
    is_system:DataTypes.BOOLEAN,
    action: DataTypes.STRING, // 'GRADE_UPDATE', 'FEE_PAYMENT' ,'LOGIN_SUCCESS'
    entity: DataTypes.STRING, // 'Student', 'User', 'Invoice'
    entity_id: DataTypes.INTEGER, // The ID of the affected student/invoice
    description: DataTypes.JSON,
    metadata: DataTypes.JSON, // Store browser, old/new values here
    ip_address: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'activityLog',
    updatedAt:false
  });
  return activityLog;
};