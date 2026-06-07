'use strict';
const {ALIASES,path} = require('../utils/dbAliases')
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class invoice_payment_proof extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.payments_invoice,{foreignKey:'invoice_id',as:ALIASES.PAYMENTINVOICE})
    }
  }
  invoice_payment_proof.init({
    invoice_id: DataTypes.INTEGER,
    attachments: DataTypes.JSON,
    comments: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'invoice_payment_proof',
    tableName: 'invoice_payment_proofs'
  });
  return invoice_payment_proof;
};