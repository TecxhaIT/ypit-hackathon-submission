'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class billingHistory extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.subscription_plans,{foreignKey:"plan_id"})
      this.belongsTo(models.owner_payments,{foreignKey:'payment_id'})
    }
  }
  billingHistory.init({
    owner_id: DataTypes.INTEGER,
    plan_id: DataTypes.INTEGER,
    subscription_id: DataTypes.INTEGER,
    payment_id:DataTypes.INTEGER,
    invoice_number: DataTypes.INTEGER,
    payment_status: DataTypes.STRING,
    payment_method: DataTypes.STRING,
    billing_date:DataTypes.DATE,
    amount_due:DataTypes.DECIMAL,
    amount_paid:DataTypes.DECIMAL,
    status:DataTypes.STRING,
  }, {
    sequelize,
    modelName: 'billingHistory',
    tableName: 'billingHistories'
  });
  return billingHistory;
};