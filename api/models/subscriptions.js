'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Subscriptions extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.subscription_plans,{foreignKey:'plan_id'})
      this.belongsTo(models.SchoolOwner,{foreignKey:'owner_id'})
      this.hasOne(models.owner_payment_invoices,{foreignKey:'subscription_id'})
      this.hasMany(models.owner_payments,{foreignKey:'subscription_id'})
      this.hasOne(models.subscription_meta,{foreignKey:'subscription_id'})
    }
  }
  Subscriptions.init({
    owner_id: DataTypes.INTEGER,
    start_date: DataTypes.DATE,
    end_date: DataTypes.DATE,
    payment_method: DataTypes.STRING,
    billing_cycle:DataTypes.STRING,
    payment_status: DataTypes.STRING,
    auto_renew:DataTypes.BOOLEAN,
    plan_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Subscriptions',
    tableName: "Subscriptions"

  });
  return Subscriptions;
};