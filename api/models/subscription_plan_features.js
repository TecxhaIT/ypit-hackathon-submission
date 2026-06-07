'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class subscription_plan_features extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.subscription_features,{foreignKey:'feature_id'})
      this.belongsTo(models.subscription_plans,{foreignKey:'plan_id'})
    }
  }
  subscription_plan_features.init({
    plan_id: DataTypes.INTEGER,
    feature_id: DataTypes.INTEGER,
    maxAllowed:DataTypes.INTEGER,
    enabled:DataTypes.BOOLEAN,
  }, {
    sequelize,
    modelName: 'subscription_plan_features',
  });
  return subscription_plan_features;
};