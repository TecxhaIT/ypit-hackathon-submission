'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class owner_payment_invoices extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.Subscriptions,{foreignKey:'subscription_id'})
      this.hasMany(models.owner_payments,{foreignKey:'invoice_id'})
      this.hasMany(models.owner_payment_invoice_item,{foreignKey:'invoice_id'})
      this.belongsTo(models.discount_codes,{foreignKey:'discount_code_id'})
    }
  }
  owner_payment_invoices.init({
    subscription_id: DataTypes.INTEGER,
    uuid:DataTypes.STRING,
    invoice_number:DataTypes.STRING,
    owner_id:DataTypes.INTEGER,
    type:DataTypes.STRING, // 'new_subscription','renewal','seat_upgrade','plan_upgrade','addon','manual_adjustment'
    amount_due: DataTypes.DECIMAL,
    due_date: DataTypes.DATE,
    currency:DataTypes.STRING,
    subtotal:DataTypes.DECIMAL(12,2),
    discount_amount:DataTypes.DECIMAL(12,2),
    tax_amount:DataTypes.DECIMAL(12,2),
    total_amount:DataTypes.DECIMAL(12,2),
    amount_paid:DataTypes.DECIMAL(12,2),
    balance_due:DataTypes.DECIMAL(12,2),
    status: DataTypes.STRING,
    issued_at:DataTypes.DATE,
    paid_at:DataTypes.DATE,
    notes:DataTypes.TEXT,
    meta:DataTypes.JSON,
    created_by:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'owner_payment_invoices',
    tableName: 'owner_payment_invoices'

  });
  return owner_payment_invoices;
};