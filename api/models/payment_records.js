'use strict';
 

const {Model} = require('sequelize')
const {ALIASES} = require('../utils/dbAliases')
module.exports = (sequelize,DataTypes)=>{
  class payment_records extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.payments_invoice,{foreignKey:'invoice_id',as:ALIASES.PAYMENTINVOICE})
      this.belongsTo(models.users,{foreignKey:'paid_by',as:ALIASES.USER})
      this.belongsTo(models.marking_periods,{foreignKey:"term_id"})
    }
  }
  payment_records.init({
    invoice_id: DataTypes.INTEGER,
    amt_paid: DataTypes.FLOAT,
    transaction_id: DataTypes.STRING,
    transaction_reference: DataTypes.STRING,
    status:DataTypes.STRING,
    payment_date: DataTypes.DATE,
    payment_method:DataTypes.STRING,
    paid_by:DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER,
    term_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'payment_records',
    tableName: "payment_records"

  });
return payment_records;
}