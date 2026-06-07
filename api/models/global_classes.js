'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class global_classes extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  global_classes.init({
    name: DataTypes.STRING,
    description: DataTypes.STRING,
    preview_img: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'global_classes',
    tableName: 'global_classes'

  });
  return global_classes;
};