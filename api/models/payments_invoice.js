'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class payments_invoice extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.StudentRecords,{foreignKey:'student_id'})
      this.belongsTo(models.marking_periods,{foreignKey:'term_id'})
      this.hasMany(models.invoice_related_payments,{foreignKey:'invoice_id'})
      this.hasMany(models.invoice_payment_proof,{foreignKey:'invoice_id'})
    }
  }
  payments_invoice.init({
    reference: DataTypes.STRING,
    student_id: DataTypes.INTEGER,
    term_id: DataTypes.INTEGER,
    initiated_by: DataTypes.INTEGER,
    amount: DataTypes.FLOAT,
    status: DataTypes.STRING,
    due_date: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'payments_invoice',
    tableName: 'payments_invoices'

  });
  return payments_invoice;
};