'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class resource_info extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.resource,{foreignKey:'resource_id'})
    }
  }
  resource_info.init({
    file_path: DataTypes.STRING,
    file_type: DataTypes.STRING,
    file_size: DataTypes.FLOAT,
    resource_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'resource_info',
    tableName: 'resource_infos'

  });
  return resource_info;
};