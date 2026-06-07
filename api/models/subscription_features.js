'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class subscription_features extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsToMany(models.subscription_plans,{through:models.subscription_plan_features,foreignKey:'feature_id'})
    }
  }
  subscription_features.init({
    name: DataTypes.STRING,
    label: DataTypes.STRING,
    description: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'subscription_features',
  });
  return subscription_features;
};