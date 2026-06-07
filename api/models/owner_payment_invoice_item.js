'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class owner_payment_invoice_item extends Model {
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
  owner_payment_invoice_item.init({
    invoice_id: DataTypes.INTEGER,
    type: DataTypes.STRING,
    title: DataTypes.STRING,
    description: DataTypes.TEXT,
    quantity: DataTypes.INTEGER,
    unit_price: DataTypes.DECIMAL,
    total_price: DataTypes.DECIMAL,
    meta: DataTypes.JSON
  }, {
    sequelize,
    modelName: 'owner_payment_invoice_item',
  });
  return owner_payment_invoice_item;
};