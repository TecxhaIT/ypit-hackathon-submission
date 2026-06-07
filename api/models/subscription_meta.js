'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class subscription_meta extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.Subscriptions,{foreignKey:'subscription_id'})
    }
  }
  subscription_meta.init({
    subscription_id: DataTypes.INTEGER,
    number_of_students: DataTypes.INTEGER,
    cycle_count: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'subscription_meta',
    tableName: 'subscription_meta'
  });
  return subscription_meta;
};