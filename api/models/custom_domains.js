'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class custom_domains extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  custom_domains.init({
    owner_id: DataTypes.INTEGER,
    domain_name: DataTypes.STRING,
    verification_token: DataTypes.STRING,
    status: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'custom_domains',
    tableName: 'custom_domains'
  });
  return custom_domains;
};