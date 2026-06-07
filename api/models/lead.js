'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Lead extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      Lead.hasMany(models.LeadActivity, { foreignKey: 'lead_id', as: 'activities' });
      Lead.hasOne(models.DemoRequest, { foreignKey: 'lead_id', as: 'demoRequest' });
    }
  }
  Lead.init({
    full_name: DataTypes.STRING,
    email: DataTypes.STRING,
    phone: DataTypes.STRING,
    organization_name: DataTypes.STRING,
    website: DataTypes.STRING,
    country: DataTypes.STRING,
    state: DataTypes.STRING,
    city: DataTypes.STRING,
    source: DataTypes.ENUM(
      'website',
      'landing_page',
      'referral',
      'ads',
      'social_media',
      'other'        
    ),
    lead_type: DataTypes.ENUM(
      'contact',
      'demo',
      'support',
      'partnership'      
    ),
    message: DataTypes.TEXT,
    status: DataTypes.ENUM(
      'new',
      'contacted',
      'qualified',
      'converted',
      'closed'      
    ),
    assigned_to: DataTypes.UUID,
    ip_address: DataTypes.STRING,
    user_agent: DataTypes.TEXT,
    utm_source: DataTypes.STRING,
    utm_campaign: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'Lead',
  });
  return Lead;
};