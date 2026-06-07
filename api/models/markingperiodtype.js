'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class markingPeriodType extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  markingPeriodType.init({
    title: DataTypes.STRING,
    type: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'markingPeriodType',
    tableName: 'markingPeriodTypes'
  });
  return markingPeriodType;
};