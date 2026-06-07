'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class file extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  file.init({
    file_name: DataTypes.STRING,
    file_type: DataTypes.STRING,
    size: DataTypes.INTEGER,
    uploader: DataTypes.INTEGER,
    description: DataTypes.TEXT,
    path: DataTypes.STRING,
    status: DataTypes.STRING,
    permissions: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'file',
    tableName: 'files'

  });
  return file;
};