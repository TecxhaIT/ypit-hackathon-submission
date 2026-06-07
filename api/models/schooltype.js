'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class schoolType extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  schoolType.init({
    name: DataTypes.STRING,
    level: DataTypes.INTEGER,
    description: DataTypes.TEXT,
    country_name:DataTypes.STRING
  }, {
    sequelize,
    modelName: 'schoolType',
    tableName: 'schoolTypes'
 });
  return schoolType;
};