'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class LeadActivity extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      LeadActivity.belongsTo(models.Lead, { foreignKey: 'lead_id', as: 'lead' });
    }
  }
  LeadActivity.init({
    lead_id: DataTypes.UUID,
    activity_type: DataTypes.ENUM(
      'note',
      'call',
      'email',
      'whatsapp',
      'meeting',
      'demo_scheduled',
      'demo_completed',
      'follow_up',
      'status_change'      
    ),
    description: DataTypes.TEXT,
    created_by: DataTypes.UUID,
    channel: DataTypes.ENUM(
      'manual',
      'system',
      'email',
      'whatsapp',
      'phone',
      'automation'      
    ),
    priority: DataTypes.ENUM(
      'low',
      'medium',
      'high',
      'urgent'      
    ),
    outcome: DataTypes.ENUM(
      'no_response',
      'interested',
      'not_interested',
      'scheduled_demo',
      'converted',
      'follow_up_needed'      
    ),
    metadata:DataTypes.JSON
  }, {
    sequelize,
    modelName: 'LeadActivity',
  });
  return LeadActivity;
};