'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class subscription_plans extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsToMany(models.subscription_features,{through:models.subscription_plan_features,foreignKey:'plan_id'})
      this.hasMany(models.Subscriptions,{foreignKey:'plan_id'})
    }
  }
  subscription_plans.init({
    name: DataTypes.STRING,
    description: DataTypes.STRING,
    price: DataTypes.INTEGER,
    number_of_users: DataTypes.INTEGER,
    storage_limit: DataTypes.INTEGER,
    features: DataTypes.TEXT,
    support_level: DataTypes.STRING,
    discounts: DataTypes.INTEGER,
    trial_period: DataTypes.INTEGER,
    image: DataTypes.STRING,
    levels:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'subscription_plans',
    tableName: "Subscription_plans"

  });
  return subscription_plans;
};