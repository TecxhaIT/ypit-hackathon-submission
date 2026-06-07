'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class DemoRequest extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      DemoRequest.belongsTo(models.Lead, { foreignKey: 'lead_id', as: 'lead' });
    }
  }
  DemoRequest.init({
    lead_id: DataTypes.UUID,
    school_type: DataTypes.ENUM(
      'primary',
      'secondary',
      'combined',
      'university',
      'training_center',
      'other'      
    ),
    estimated_students: DataTypes.INTEGER,
    estimated_staff: DataTypes.INTEGER,
    current_system: DataTypes.STRING,
    preferred_demo_date: DataTypes.DATE,
    preferred_contact_method: DataTypes.ENUM(
      'email',
      'phone',
      'whatsapp'      
    ),
    interested_features: DataTypes.JSON,
    budget_range: DataTypes.STRING,
    urgency_level: DataTypes.ENUM(
      'low',
      'medium',
      'high'      
    ),
    notes: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'DemoRequest',
  });
  return DemoRequest;
};