'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class discount_code_usages extends Model {
    static associate(models) {
      this.belongsTo(models.discount_codes, { foreignKey: 'discount_code_id' });
      this.belongsTo(models.Subscriptions, { foreignKey: 'subscription_id' });
      this.belongsTo(models.owner_payment_invoices, { foreignKey: 'invoice_id' });
    }
  }
  discount_code_usages.init({
    discount_code_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    owner_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    subscription_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    invoice_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    discount_amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false
    },
    used_at: {
      type: DataTypes.DATE,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'discount_code_usages',
  });
  return discount_code_usages;
};
