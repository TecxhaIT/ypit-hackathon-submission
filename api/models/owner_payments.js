'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class owner_payments extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.owner_payment_invoices,{foreignKey:'invoice_id'})
    }
  }
  owner_payments.init({
    subscription_id: DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
    amount: DataTypes.DECIMAL,
    payment_date: DataTypes.DATE,
    method: DataTypes.STRING,
    status: DataTypes.STRING,
    transaction_id: DataTypes.STRING,
    transaction_reference: DataTypes.STRING,
    invoice_id: DataTypes.INTEGER,
    meta: DataTypes.JSON
  }, {
    sequelize,
    modelName: 'owner_payments',
    tableName: 'owner_payments'
  });
  return owner_payments;
};