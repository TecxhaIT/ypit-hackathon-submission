'use strict';
const {ALIASES,path} = require('../utils/dbAliases')
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class invoice_related_payments extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.payments_invoice,{foreignKey:'invoice_id',as:ALIASES.PAYMENTINVOICE})
      this.belongsTo(models.payments,{foreignKey:'payment_id'})
    }
  }
  invoice_related_payments.init({
    invoice_id: DataTypes.INTEGER,
    payment_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'invoice_related_payments',
    tableName: 'invoice_related_payments'

  });
  return invoice_related_payments;
};