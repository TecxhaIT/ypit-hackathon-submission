'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class quiz_group extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  quiz_group.init({
    quiz_id: DataTypes.STRING,
    title: DataTypes.STRING,
    instruction: DataTypes.TEXT,
    passage: DataTypes.TEXT,
    display_once: DataTypes.BOOLEAN,
    order: DataTypes.INTEGER,
    settings: DataTypes.JSON,
  }, {
    sequelize,
    modelName: 'quiz_group',
    tableName: 'quiz_groups'
  });
  return quiz_group;
};