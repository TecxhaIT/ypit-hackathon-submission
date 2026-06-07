'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class OwnerSettings extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  OwnerSettings.init({
    owner_id: DataTypes.INTEGER,
    notification_preferernces: DataTypes.STRING,
    language: DataTypes.STRING,
    two_factor_authentication: DataTypes.BOOLEAN,
    theme_color: DataTypes.STRING,
    theme_font: DataTypes.STRING,
    receive_alert: DataTypes.BOOLEAN,
    billing_information: DataTypes.STRING,
    invoice_preference: DataTypes.STRING,
    payment_methods: DataTypes.STRING,
    billing_cycle: DataTypes.INTEGER,
    late_payment_policy: DataTypes.STRING,
    billing_contact_information: DataTypes.STRING,
    billing_address: DataTypes.STRING,
    auto_pay_preferences: DataTypes.BOOLEAN
  }, {
    sequelize,
    modelName: 'OwnerSettings',
    tableName: "OwnerSettings"

  });
  return OwnerSettings;
};